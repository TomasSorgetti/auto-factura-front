export const MONOTRIBUTO_CATEGORIES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'] as const
export type MonotributoCategory = (typeof MONOTRIBUTO_CATEGORIES)[number]
export type ArcaEnv = 'homologation' | 'production'

export type FiscalSettingsInput = {
  cuit: string
  legalName: string
  address: string
  grossIncomeNumber: string
  activityStartDate: string
  pointOfSale: number
  monotributoCategory: MonotributoCategory
  annualCapCents: number
}

export type FiscalSettings = FiscalSettingsInput & { arcaEnv: ArcaEnv; updatedAt: string }

export type ArcaCertificate = {
  cuit: string
  subject: string
  serialNumber: string
  notBefore: string
  notAfter: string
  updatedAt: string
}

export const ARCA_CHECK_STATUSES = ['pending', 'ok', 'failed'] as const
export type ArcaCheckStatus = (typeof ARCA_CHECK_STATUSES)[number]
export const POINT_OF_SALE_STATES = ['enabled', 'blocked', 'not_listed', 'unverified'] as const
export type PointOfSaleState = (typeof POINT_OF_SALE_STATES)[number]
export const ARCA_CHECK_ERRORS = [
  'SETTINGS_NOT_CONFIGURED',
  'CERTIFICATE_MISSING',
  'CERTIFICATE_EXPIRED',
  'ARCA_AUTH_FAILED',
  'ARCA_TICKET_PENDING',
  'ARCA_UNAVAILABLE',
  'ARCA_ERROR',
] as const
export type ArcaCheckError = (typeof ARCA_CHECK_ERRORS)[number]

export type ArcaCheckResult = {
  servers?: { app: string; db: string; auth: string }
  pointOfSale: PointOfSaleState
  lastInvoiceNumber?: number
  lastCreditNoteNumber?: number
}

export type ArcaCheck = {
  id: string
  env: ArcaEnv
  status: ArcaCheckStatus
  result: ArcaCheckResult | null
  errorCode: ArcaCheckError | null
  errorMessage: string | null
  requestedAt: string
  finishedAt: string | null
}

export type ArcaSettings = { env: ArcaEnv; certificate: ArcaCertificate | null; lastCheck: ArcaCheck | null }

export type CertificateInput = { certificatePem: string; privateKeyPem: string }
