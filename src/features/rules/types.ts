export const BILLED_MONTHS = ['current', 'previous'] as const
export type BilledMonth = (typeof BILLED_MONTHS)[number]
export const BILLED_MONTH_LABELS: Record<BilledMonth, string> = {
  current: 'El mes en curso',
  previous: 'El mes anterior',
}
export const REVIEW_MODES = ['review', 'review_then_auto', 'auto'] as const
export type ReviewMode = (typeof REVIEW_MODES)[number]
export const REVIEW_MODE_LABELS: Record<ReviewMode, string> = {
  review: 'Espera tu aprobación',
  review_then_auto: 'Te avisa y sale sola',
  auto: 'Automática',
}
export type RuleInput = {
  clientId: string
  descriptionTemplate: string
  amountCents: number
  billedMonth: BilledMonth
  emitDay: number
  emitHour: number
  dueDays: number
  reviewMode: ReviewMode
  reviewHours: number
}
export type RuleNext = {
  emitAt: string
  draftAt: string
  serviceFrom: string
  serviceTo: string
  dueDate: string
  description: string
}
export type Rule = RuleInput & {
  id: string
  clientName: string
  clientArchived: boolean
  active: boolean
  lastBilledMonth: string | null
  next: RuleNext | null
  createdAt: string
  updatedAt: string
}
export type RuleList = { items: Rule[]; total: number; limit: number; offset: number }
export type RuleStatusFilter = 'all' | 'active' | 'paused'
export type RuleListParams = { clientId?: string; status: RuleStatusFilter; page: number }

export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`
}

export function rulePath(id: string): string {
  return `/app/rules/${encodeURIComponent(id)}`
}
