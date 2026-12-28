export type JobState =
  | 'available' | 'pending' | 'running' | 'scheduled' | 'retryable' | 'completed' | 'cancelled' | 'discarded'

export type JobLog = {
  id: string
  kind: string
  state: JobState
  attempt: number
  maxAttempts: number
  createdAt: string
  scheduledAt: string
  finalizedAt: string | null
  error: string | null
  invoiceId: string | null
  ruleId: string | null
  canRetry: boolean
}

export type EmailStatus = 'pending' | 'sent' | 'failed'

export type EmailLog = {
  id: string
  kind: 'device_alert' | 'invoice' | 'billing_notice'
  subject: string
  status: EmailStatus
  attempts: number
  invoiceId: string | null
  sentAt: string | null
  createdAt: string
}

export type ActorType = 'admin' | 'system' | 'portal' | 'cli' | 'anonymous'

export type AuditLog = {
  id: string
  occurredAt: string
  actorType: ActorType
  action: string
  entityType: string | null
  entityId: string | null
  ip: string | null
  data: Record<string, string>
}

export type LogPage<T> = { items: T[]; total: number; limit: number; offset: number }

export type JobStateFilter = 'all' | 'failed' | 'active' | 'completed'
export type EmailStatusFilter = 'all' | EmailStatus
export type AuditAreaFilter = 'all' | 'auth' | 'settings' | 'client' | 'invoice' | 'rule' | 'job'

export type JobLogParams = { state: JobStateFilter }
export type EmailLogParams = { status: EmailStatusFilter; page: number }
export type AuditLogParams = { area: AuditAreaFilter; page: number }
