import type { TaxCondition } from '@/features/clients/types'
import type { ArcaEnv } from '@/features/settings/types'

export const INVOICE_STATUSES = ['draft', 'emitting', 'issued', 'sent', 'error', 'voided'] as const
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number]
export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  draft: 'Borrador',
  emitting: 'Emitiendo',
  issued: 'Emitida',
  sent: 'Enviada',
  error: 'Con error',
  voided: 'Anulada',
}
export const INVOICE_KINDS = ['invoice', 'credit_note'] as const
export type InvoiceKind = (typeof INVOICE_KINDS)[number]
export const INVOICE_KIND_LABELS: Record<InvoiceKind, string> = {
  invoice: 'Factura C',
  credit_note: 'Nota de crédito C',
}
export const INVOICE_ERROR_CODES = [
  'ARCA_REJECTED',
  'ARCA_UNCONFIRMED',
  'ARCA_AUTH_FAILED',
  'ARCA_TICKET_PENDING',
  'CERTIFICATE_MISSING',
  'NUMBER_TAKEN',
  'DUE_DATE_PAST',
  'SERIES_BLOCKED',
  'ARCA_UNAVAILABLE',
] as const
export type InvoiceErrorCode = (typeof INVOICE_ERROR_CODES)[number]
export const INVOICE_ERROR_MESSAGES: Record<InvoiceErrorCode, string> = {
  ARCA_REJECTED: 'ARCA rechazó el comprobante. Revisá el detalle, corregí el borrador y volvé a emitir.',
  ARCA_UNCONFIRMED:
    'No pudimos confirmar si ARCA autorizó el comprobante. Reintentá: primero se consulta a ARCA y nunca se duplica.',
  ARCA_AUTH_FAILED: 'ARCA rechazó el certificado. Revisalo en Configuración.',
  ARCA_TICKET_PENDING: 'ARCA tiene una sesión abierta con este certificado. Reintentá en un rato.',
  CERTIFICATE_MISSING: 'Falta el certificado de ARCA. Subilo en Configuración.',
  NUMBER_TAKEN: 'Ese número ya lo usó otro comprobante en ARCA. Volvé a emitir para tomar el siguiente.',
  DUE_DATE_PAST: 'El vencimiento quedó en el pasado. Editá el borrador y elegí otra fecha.',
  SERIES_BLOCKED: 'Hay otro comprobante del mismo punto de venta sin confirmar. Resolvé ese primero.',
  ARCA_UNAVAILABLE: 'ARCA no respondió. Reintentá la emisión en unos minutos.',
}

export type InvoiceItem = {
  position: number
  description: string
  quantityMilli: number
  unitPriceCents: number
  subtotalCents: number
}
export type InvoiceSummary = {
  id: string
  kind: InvoiceKind
  status: InvoiceStatus
  clientId: string
  clientName: string
  env: ArcaEnv | null
  formattedNumber: string | null
  issueDate: string | null
  dueDate: string
  totalCents: number
  errorCode: InvoiceErrorCode | null
  createdAt: string
  ruleId: string | null
  emitAt: string | null
  autoEmit: boolean
}
export type InvoiceList = { items: InvoiceSummary[]; total: number; limit: number; offset: number }
export type InvoiceCapabilities = {
  canEdit: boolean
  canEmit: boolean
  canDelete: boolean
  canSend: boolean
  canCreditNote: boolean
  canApprove: boolean
  canHold: boolean
}
export type InvoiceDetail = {
  id: string
  kind: InvoiceKind
  status: InvoiceStatus
  clientId: string
  clientName: string
  relatedInvoiceId: string | null
  serviceFrom: string
  serviceTo: string
  dueDate: string
  totalCents: number
  items: InvoiceItem[]
  env: ArcaEnv | null
  pointOfSale: number | null
  number: number | null
  formattedNumber: string | null
  issueDate: string | null
  cae: string | null
  caeDueDate: string | null
  issuer: { cuit: string; legalName: string; address: string; grossIncome: string; activityStart: string } | null
  receiver: { legalName: string; cuit: string; address: string; taxCondition: TaxCondition } | null
  errorCode: InvoiceErrorCode | null
  errorDetail: string | null
  emitRequestedAt: string | null
  issuedAt: string | null
  createdAt: string
  updatedAt: string
  related: { id: string; formattedNumber: string; issueDate: string; totalCents: number } | null
  creditNotes: {
    id: string
    status: InvoiceStatus
    formattedNumber: string | null
    issueDate: string | null
    totalCents: number
  }[]
  remainingCents: number
  lastEmail: { status: 'pending' | 'sent' | 'failed'; sentAt: string | null; createdAt: string } | null
  capabilities: InvoiceCapabilities
  ruleId: string | null
  emitAt: string | null
  autoEmit: boolean
}
export type InvoiceItemInput = { description: string; quantityMilli: number; unitPriceCents: number }
export type InvoiceInput = {
  clientId: string
  serviceFrom: string
  serviceTo: string
  dueDate: string
  items: InvoiceItemInput[]
}
export type InvoiceListParams = {
  status: InvoiceStatus | 'all'
  kind: InvoiceKind | 'all'
  page: number
  ruleId?: string
  review?: 'pending'
}

const PDF_PREFIXES: Record<InvoiceKind, string> = { invoice: 'factura-c', credit_note: 'nota-de-credito-c' }

export function invoicePdfFilename(detail: InvoiceDetail): string {
  return detail.formattedNumber
    ? `${PDF_PREFIXES[detail.kind]}-${detail.formattedNumber}.pdf`
    : `borrador-${detail.id.slice(0, 8)}.pdf`
}
