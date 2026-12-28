import { z } from 'zod'
import { BILLED_MONTHS, REVIEW_MODES, type Rule } from '@/features/rules/types'

export const MAX_EMIT_HOUR = 20
const DEFAULT_REVIEW_HOURS = '24'

export const RULE_MESSAGES = {
  client: 'Elegí un cliente.',
  description: 'Completá la descripción.',
  descriptionTooLong: 'Máximo 200 caracteres.',
  variables: 'Revisá las variables: solo valen {{periodo}}, {{mes}} y {{anio}}.',
  characters: 'La descripción tiene caracteres que no se pueden usar.',
  amount: 'Completá el importe.',
  billedMonth: 'Elegí el mes que factura.',
  emitDay: 'Poné un día entre 1 y 31.',
  emitHour: 'Elegí la hora.',
  dueDays: 'Poné entre 0 y 90 días.',
  reviewMode: 'Elegí cómo se revisa.',
  reviewHours: 'Poné entre 1 y 240 horas.',
} as const

function hasOnlyKnownVariables(template: string): boolean {
  if (template.includes('{{{') || template.includes('}}}')) return false
  const rest = template.replace(/\{\{(periodo|mes|anio)\}\}/g, '')
  return !rest.includes('{{') && !rest.includes('}}')
}

function isIntegerBetween(value: string, lowest: number, highest: number): boolean {
  if (!/^\d+$/.test(value.trim())) return false
  const number = Number(value)
  return number >= lowest && number <= highest
}

export const ruleSchema = z
  .object({
    clientId: z.string().min(1, RULE_MESSAGES.client),
    descriptionTemplate: z
      .string()
      .trim()
      .min(1, RULE_MESSAGES.description)
      .max(200, RULE_MESSAGES.descriptionTooLong)
      .refine(hasOnlyKnownVariables, RULE_MESSAGES.variables),
    amountCents: z
      .number()
      .int()
      .min(1, RULE_MESSAGES.amount)
      .nullable()
      .refine((v) => v !== null, RULE_MESSAGES.amount),
    billedMonth: z.enum(BILLED_MONTHS, RULE_MESSAGES.billedMonth),
    emitDay: z.string().refine((v) => isIntegerBetween(v, 1, 31), RULE_MESSAGES.emitDay),
    emitHour: z.string().refine((v) => isIntegerBetween(v, 0, MAX_EMIT_HOUR), RULE_MESSAGES.emitHour),
    dueDays: z.string().refine((v) => isIntegerBetween(v, 0, 90), RULE_MESSAGES.dueDays),
    reviewMode: z.enum(REVIEW_MODES, RULE_MESSAGES.reviewMode),
    reviewHours: z.string(),
  })
  .refine((v) => v.reviewMode === 'auto' || isIntegerBetween(v.reviewHours, 1, 240), {
    path: ['reviewHours'],
    message: RULE_MESSAGES.reviewHours,
  })

export type RuleFormValues = z.input<typeof ruleSchema>
export type RuleFormField = keyof RuleFormValues

export function newRuleValues(clientId: string): RuleFormValues {
  return {
    clientId,
    descriptionTemplate: 'Servicios {{periodo}}',
    amountCents: null,
    billedMonth: 'current',
    emitDay: '1',
    emitHour: '9',
    dueDays: '10',
    reviewMode: 'review',
    reviewHours: DEFAULT_REVIEW_HOURS,
  }
}

export function ruleFormValues(rule: Rule): RuleFormValues {
  return {
    clientId: rule.clientId,
    descriptionTemplate: rule.descriptionTemplate,
    amountCents: rule.amountCents,
    billedMonth: rule.billedMonth,
    emitDay: String(rule.emitDay),
    emitHour: String(rule.emitHour),
    dueDays: String(rule.dueDays),
    reviewMode: rule.reviewMode,
    reviewHours: rule.reviewMode === 'auto' ? DEFAULT_REVIEW_HOURS : String(rule.reviewHours),
  }
}
