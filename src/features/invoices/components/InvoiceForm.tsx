import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { MoneyInput } from '@/components/app/MoneyInput'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { ClientCombobox } from '@/features/invoices/components/ClientCombobox'
import { INVOICE_MESSAGES, MAX_ITEMS, invoiceSchema, type InvoiceFormValues } from '@/features/invoices/schemas'
import type { InvoiceInput, InvoiceItemInput } from '@/features/invoices/types'
import { ApiError, type ApiFieldErrors } from '@/lib/api'
import { API_ERROR_CODES, getErrorMessage } from '@/lib/errors'
import { formatARS } from '@/lib/money'
import { lineTotalCents, parseQuantityToMilli } from '@/lib/quantity'

const ITEM_KEY_PATTERN = /^items\.(\d+)\.(description|quantityMilli|unitPriceCents)$/
const TOTAL_TOO_LARGE_MESSAGE = 'El total es demasiado grande.'

type ServerFieldError = {
  name:
    | 'clientId'
    | 'serviceFrom'
    | 'serviceTo'
    | 'dueDate'
    | `items.${number}.description`
    | `items.${number}.quantity`
    | `items.${number}.unitPrice`
  message: string
}

function toFieldError(key: string, reason: string): ServerFieldError | null {
  const beforeFrom = reason === 'before serviceFrom'
  switch (key) {
    case 'clientId':
      return {
        name: key,
        message: reason === 'cannot change' ? 'En una nota de crédito no se cambia el cliente.' : INVOICE_MESSAGES.client,
      }
    case 'serviceFrom':
      return { name: key, message: INVOICE_MESSAGES.date }
    case 'serviceTo':
      return { name: key, message: beforeFrom ? INVOICE_MESSAGES.serviceToBeforeFrom : INVOICE_MESSAGES.date }
    case 'dueDate':
      if (reason === 'in the past') return { name: key, message: 'El vencimiento ya pasó. Elegí una fecha desde hoy.' }
      return { name: key, message: beforeFrom ? INVOICE_MESSAGES.dueDateBeforeFrom : INVOICE_MESSAGES.date }
  }
  const match = ITEM_KEY_PATTERN.exec(key)
  if (!match) return null
  const index = Number(match[1])
  switch (match[2]) {
    case 'description':
      return {
        name: `items.${index}.description`,
        message: reason === 'too long' ? INVOICE_MESSAGES.descriptionTooLong : INVOICE_MESSAGES.description,
      }
    case 'quantityMilli':
      return {
        name: `items.${index}.quantity`,
        message:
          reason === 'subtotal is zero' ? 'El subtotal da $ 0. Revisá cantidad y precio.' : INVOICE_MESSAGES.quantity,
      }
    default:
      return { name: `items.${index}.unitPrice`, message: INVOICE_MESSAGES.unitPrice }
  }
}

function itemsMessage(fields: ApiFieldErrors): string | null {
  switch (fields.items) {
    case undefined:
      return null
    case 'total too large':
      return TOTAL_TOO_LARGE_MESSAGE
    case 'too many':
      return INVOICE_MESSAGES.tooManyItems
    default:
      return INVOICE_MESSAGES.noItems
  }
}

function toInput(values: InvoiceFormValues): InvoiceInput | null {
  const parsed = invoiceSchema.safeParse(values)
  if (!parsed.success) return null
  const items: InvoiceItemInput[] = []
  for (const item of parsed.data.items) {
    const quantityMilli = parseQuantityToMilli(item.quantity)
    if (quantityMilli === null || item.unitPrice === null) return null
    items.push({ description: item.description, quantityMilli, unitPriceCents: item.unitPrice })
  }
  return { ...parsed.data, items }
}

function subtotalOf(item: InvoiceFormValues['items'][number]): number | null {
  const quantityMilli = parseQuantityToMilli(item.quantity)
  if (quantityMilli === null || item.unitPrice === null) return null
  return lineTotalCents(quantityMilli, item.unitPrice)
}

type InvoiceFormProps = {
  defaultValues: InvoiceFormValues
  clientLabel?: string
  lockClient: boolean
  onSubmit: (input: InvoiceInput) => Promise<void>
  submitLabel: string
  pending: boolean
}

export function InvoiceForm({ defaultValues, clientLabel, lockClient, onSubmit, submitLabel, pending }: InvoiceFormProps) {
  const [alertMessage, setAlertMessage] = useState<string | null>(null)
  const [selectedLabel, setSelectedLabel] = useState(clientLabel)
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues,
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  const items = useWatch({ control, name: 'items' })
  const total = items.reduce((sum, item) => sum + (subtotalOf(item) ?? 0), 0)

  function showServerFields(serverFields: ApiFieldErrors, fallback: string) {
    let marked = false
    for (const [key, reason] of Object.entries(serverFields)) {
      const fieldError = toFieldError(key, reason)
      if (!fieldError) continue
      setError(fieldError.name, { message: fieldError.message })
      marked = true
    }
    setAlertMessage(itemsMessage(serverFields) ?? (marked ? null : fallback))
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
    <form onSubmit={(event) => void submit(event)} noValidate className="flex flex-col gap-6">
      {alertMessage && (
        <Alert variant="destructive">
          <AlertDescription>{alertMessage}</AlertDescription>
        </Alert>
      )}
      <section className="flex flex-col gap-4 rounded-xl border bg-card p-4" aria-label="Datos de la factura">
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
        <div className="grid gap-4 sm:grid-cols-3">
          <Field data-invalid={errors.serviceFrom ? true : undefined}>
            <FieldLabel htmlFor="serviceFrom">Período desde</FieldLabel>
            <Input
              id="serviceFrom"
              type="date"
              aria-invalid={errors.serviceFrom ? true : undefined}
              {...register('serviceFrom')}
            />
            <FieldError errors={[errors.serviceFrom]} />
          </Field>
          <Field data-invalid={errors.serviceTo ? true : undefined}>
            <FieldLabel htmlFor="serviceTo">Período hasta</FieldLabel>
            <Input
              id="serviceTo"
              type="date"
              aria-invalid={errors.serviceTo ? true : undefined}
              {...register('serviceTo')}
            />
            <FieldError errors={[errors.serviceTo]} />
          </Field>
          <Field data-invalid={errors.dueDate ? true : undefined}>
            <FieldLabel htmlFor="dueDate">Vencimiento del pago</FieldLabel>
            <Input id="dueDate" type="date" aria-invalid={errors.dueDate ? true : undefined} {...register('dueDate')} />
            <FieldError errors={[errors.dueDate]} />
          </Field>
        </div>
      </section>
      <section className="@container flex flex-col gap-4 rounded-xl border bg-card p-4" aria-label="Ítems">
        <ul className="flex flex-col gap-4">
          {fields.map((row, index) => {
            const itemErrors = errors.items?.[index]
            const item = items[index]
            const subtotal = item ? subtotalOf(item) : null
            return (
              <li
                key={row.id}
                className="grid grid-cols-1 items-start gap-3 border-b pb-4 @2xl:grid-cols-[minmax(0,1fr)_6rem_10rem_9rem_auto]"
              >
                <Field data-invalid={itemErrors?.description ? true : undefined}>
                  <FieldLabel htmlFor={`items.${index}.description`}>Descripción</FieldLabel>
                  <Input
                    id={`items.${index}.description`}
                    aria-invalid={itemErrors?.description ? true : undefined}
                    {...register(`items.${index}.description`)}
                  />
                  <FieldError errors={[itemErrors?.description]} />
                </Field>
                <Field data-invalid={itemErrors?.quantity ? true : undefined}>
                  <FieldLabel htmlFor={`items.${index}.quantity`}>Cantidad</FieldLabel>
                  <Input
                    id={`items.${index}.quantity`}
                    inputMode="decimal"
                    className="tabular-nums"
                    aria-invalid={itemErrors?.quantity ? true : undefined}
                    {...register(`items.${index}.quantity`)}
                  />
                  <FieldError errors={[itemErrors?.quantity]} />
                </Field>
                <Field data-invalid={itemErrors?.unitPrice ? true : undefined}>
                  <FieldLabel htmlFor={`items.${index}.unitPrice`}>Precio unitario</FieldLabel>
                  <Controller
                    control={control}
                    name={`items.${index}.unitPrice`}
                    render={({ field }) => (
                      <MoneyInput
                        id={`items.${index}.unitPrice`}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        invalid={itemErrors?.unitPrice ? true : undefined}
                      />
                    )}
                  />
                  <FieldError errors={[itemErrors?.unitPrice]} />
                </Field>
                <div className="flex flex-col gap-3 text-sm">
                  <span className="font-medium">Subtotal</span>
                  <span className="flex h-9 items-center tabular-nums">
                    {subtotal === null ? '-' : formatARS(subtotal)}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="justify-self-end @2xl:mt-7"
                  aria-label={`Quitar ítem ${index + 1}`}
                  disabled={fields.length === 1}
                  onClick={() => remove(index)}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </li>
            )
          })}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={fields.length >= MAX_ITEMS}
            onClick={() => append({ description: '', quantity: '1', unitPrice: null })}
          >
            <Plus aria-hidden="true" />
            Agregar ítem
          </Button>
          <p className="ml-auto text-lg font-semibold tabular-nums">
            Total {Number.isSafeInteger(total) ? formatARS(total) : '-'}
          </p>
        </div>
      </section>
      <div>
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
