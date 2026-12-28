import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { MoneyInput } from '@/components/app/MoneyInput'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ClientCombobox } from '@/features/invoices/components/ClientCombobox'
import {
  MAX_EMIT_HOUR,
  RULE_MESSAGES,
  ruleSchema,
  type RuleFormField,
  type RuleFormValues,
} from '@/features/rules/schemas'
import {
  BILLED_MONTHS,
  BILLED_MONTH_LABELS,
  REVIEW_MODES,
  REVIEW_MODE_LABELS,
  formatHour,
  type ReviewMode,
  type RuleInput,
} from '@/features/rules/types'
import { ApiError, type ApiFieldErrors } from '@/lib/api'
import { API_ERROR_CODES, getErrorMessage } from '@/lib/errors'

const HOURS = Array.from({ length: MAX_EMIT_HOUR + 1 }, (_, hour) => hour)

const REVIEW_MODE_HELP: Record<ReviewMode, string> = {
  review: 'Creamos el borrador antes y te avisamos. No sale hasta que lo apruebes.',
  review_then_auto: 'Te avisamos antes. Si no la frenás, sale sola en la fecha.',
  auto: 'Sale en la fecha, sin aviso previo.',
}

const FIELD_MESSAGES: Record<RuleFormField, string> = {
  clientId: RULE_MESSAGES.client,
  descriptionTemplate: RULE_MESSAGES.description,
  amountCents: RULE_MESSAGES.amount,
  billedMonth: RULE_MESSAGES.billedMonth,
  emitDay: RULE_MESSAGES.emitDay,
  emitHour: RULE_MESSAGES.emitHour,
  dueDays: RULE_MESSAGES.dueDays,
  reviewMode: RULE_MESSAGES.reviewMode,
  reviewHours: RULE_MESSAGES.reviewHours,
}

const DESCRIPTION_REASONS: Record<string, string> = {
  'unknown variable': RULE_MESSAGES.variables,
  'too long': RULE_MESSAGES.descriptionTooLong,
  'invalid characters': RULE_MESSAGES.characters,
}

function isFormField(key: string): key is RuleFormField {
  return Object.hasOwn(FIELD_MESSAGES, key)
}

function fieldMessage(field: RuleFormField, reason: string): string {
  if (field === 'descriptionTemplate') return DESCRIPTION_REASONS[reason] ?? FIELD_MESSAGES[field]
  return FIELD_MESSAGES[field]
}

function toInput(values: RuleFormValues): RuleInput | null {
  const parsed = ruleSchema.safeParse(values)
  if (!parsed.success) return null
  const { data } = parsed
  if (data.amountCents === null) return null
  return {
    clientId: data.clientId,
    descriptionTemplate: data.descriptionTemplate,
    amountCents: data.amountCents,
    billedMonth: data.billedMonth,
    emitDay: Number(data.emitDay),
    emitHour: Number(data.emitHour),
    dueDays: Number(data.dueDays),
    reviewMode: data.reviewMode,
    reviewHours: data.reviewMode === 'auto' ? 0 : Number(data.reviewHours),
  }
}

type RuleFormProps = {
  defaultValues: RuleFormValues
  clientLabel?: string
  lockClient: boolean
  onSubmit: (input: RuleInput) => Promise<void>
  submitLabel: string
  pending: boolean
}

export function RuleForm({ defaultValues, clientLabel, lockClient, onSubmit, submitLabel, pending }: RuleFormProps) {
  const [alertMessage, setAlertMessage] = useState<string | null>(null)
  const [selectedLabel, setSelectedLabel] = useState(clientLabel)
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RuleFormValues>({
    resolver: zodResolver(ruleSchema),
    defaultValues,
  })
  const billedMonth = useWatch({ control, name: 'billedMonth' })
  const reviewMode = useWatch({ control, name: 'reviewMode' })
  const emitDay = useWatch({ control, name: 'emitDay' })

  function showServerFields(serverFields: ApiFieldErrors, fallback: string) {
    let marked = false
    for (const [key, reason] of Object.entries(serverFields)) {
      if (!isFormField(key)) continue
      setError(key, { message: fieldMessage(key, reason) })
      marked = true
    }
    setAlertMessage(marked ? null : fallback)
  }

  const submit = handleSubmit(async (values) => {
    const input = toInput(values)
    if (!input) return
    setAlertMessage(null)
    try {
      await onSubmit(input)
    } catch (error) {
      if (error instanceof ApiError && error.code === API_ERROR_CODES.VALIDATION_FAILED) {
        showServerFields(error.fields, getErrorMessage(error))
      } else {
        setAlertMessage(getErrorMessage(error))
      }
    }
  })

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="flex max-w-2xl flex-col gap-6">
      {alertMessage && (
        <Alert variant="destructive">
          <AlertDescription>{alertMessage}</AlertDescription>
        </Alert>
      )}
      <FieldGroup className="rounded-xl border bg-card p-4">
        <Field data-invalid={errors.clientId ? true : undefined}>
          <FieldLabel htmlFor="clientId">Cliente</FieldLabel>
          <Controller
            control={control}
            name="clientId"
            render={({ field }) => (
              <ClientCombobox
                id="clientId"
                value={field.value}
                label={selectedLabel}
                disabled={lockClient}
                invalid={errors.clientId ? true : undefined}
                onChange={(id, label) => {
                  field.onChange(id)
                  setSelectedLabel(label)
                }}
              />
            )}
          />
          <FieldError errors={[errors.clientId]} />
        </Field>
        <Field data-invalid={errors.descriptionTemplate ? true : undefined}>
          <FieldLabel htmlFor="descriptionTemplate">Descripción</FieldLabel>
          <Input
            id="descriptionTemplate"
            aria-invalid={errors.descriptionTemplate ? true : undefined}
            {...register('descriptionTemplate')}
          />
          <FieldDescription>{'Podés usar {{periodo}}, {{mes}} y {{anio}}.'}</FieldDescription>
          <FieldError errors={[errors.descriptionTemplate]} />
        </Field>
        <Field data-invalid={errors.amountCents ? true : undefined}>
          <FieldLabel htmlFor="amountCents">Importe mensual</FieldLabel>
          <Controller
            control={control}
            name="amountCents"
            render={({ field }) => (
              <MoneyInput
                id="amountCents"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                invalid={errors.amountCents ? true : undefined}
              />
            )}
          />
          <FieldError errors={[errors.amountCents]} />
        </Field>
        <Field data-invalid={errors.billedMonth ? true : undefined}>
          <FieldLabel htmlFor="billedMonth">Mes que factura</FieldLabel>
          <Controller
            control={control}
            name="billedMonth"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="billedMonth" className="w-full" onBlur={field.onBlur}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BILLED_MONTHS.map((month) => (
                    <SelectItem key={month} value={month}>
                      {BILLED_MONTH_LABELS[month]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {billedMonth === 'previous' && (
            <Alert>
              <AlertDescription>
                ARCA pide facturar los servicios continuos a más tardar el último día del mes. Consultalo con tu contador.
              </AlertDescription>
            </Alert>
          )}
          <FieldError errors={[errors.billedMonth]} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field data-invalid={errors.emitDay ? true : undefined}>
            <FieldLabel htmlFor="emitDay">Día de emisión</FieldLabel>
            <Input
              id="emitDay"
              type="number"
              min={1}
              max={31}
              inputMode="numeric"
              className="tabular-nums"
              aria-invalid={errors.emitDay ? true : undefined}
              {...register('emitDay')}
            />
            {Number(emitDay) >= 29 && <FieldDescription>En los meses más cortos se emite el último día.</FieldDescription>}
            <FieldError errors={[errors.emitDay]} />
          </Field>
          <Field data-invalid={errors.emitHour ? true : undefined}>
            <FieldLabel htmlFor="emitHour">Hora</FieldLabel>
            <Controller
              control={control}
              name="emitHour"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="emitHour" className="w-full" onBlur={field.onBlur}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {HOURS.map((hour) => (
                      <SelectItem key={hour} value={String(hour)}>
                        {formatHour(hour)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError errors={[errors.emitHour]} />
          </Field>
          <Field data-invalid={errors.dueDays ? true : undefined}>
            <FieldLabel htmlFor="dueDays">Vence a los (días)</FieldLabel>
            <Input
              id="dueDays"
              type="number"
              min={0}
              max={90}
              inputMode="numeric"
              className="tabular-nums"
              aria-invalid={errors.dueDays ? true : undefined}
              {...register('dueDays')}
            />
            <FieldError errors={[errors.dueDays]} />
          </Field>
        </div>
        <Field data-invalid={errors.reviewMode ? true : undefined}>
          <FieldLabel htmlFor="reviewMode">Revisión</FieldLabel>
          <Controller
            control={control}
            name="reviewMode"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="reviewMode" className="w-full" onBlur={field.onBlur}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REVIEW_MODES.map((mode) => (
                    <SelectItem key={mode} value={mode}>
                      {REVIEW_MODE_LABELS[mode]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldDescription>{REVIEW_MODE_HELP[reviewMode]}</FieldDescription>
          <FieldError errors={[errors.reviewMode]} />
        </Field>
        {reviewMode !== 'auto' && (
          <Field data-invalid={errors.reviewHours ? true : undefined}>
            <FieldLabel htmlFor="reviewHours">Aviso previo (horas antes)</FieldLabel>
            <Input
              id="reviewHours"
              type="number"
              min={1}
              max={240}
              inputMode="numeric"
              className="tabular-nums"
              aria-invalid={errors.reviewHours ? true : undefined}
              {...register('reviewHours')}
            />
            <FieldError errors={[errors.reviewHours]} />
          </Field>
        )}
      </FieldGroup>
      <div>
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
