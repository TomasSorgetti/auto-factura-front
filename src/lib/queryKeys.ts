import type { ClientListParams } from '@/features/clients/types'
import type { InvoiceListParams } from '@/features/invoices/types'
import type { AuditLogParams, EmailLogParams, JobLogParams } from '@/features/logs/types'
import type { RuleListParams } from '@/features/rules/types'

export const queryKeys = {
  clients: {
    all: ['clients'] as const,
    list: (params: ClientListParams) => ['clients', 'list', params] as const,
    detail: (id: string) => ['clients', 'detail', id] as const,
  },
  invoices: {
    all: ['invoices'] as const,
    list: (params: InvoiceListParams) => ['invoices', 'list', params] as const,
    detail: (id: string) => ['invoices', 'detail', id] as const,
    pdf: (id: string, version: string) => ['invoices', 'pdf', id, version] as const,
  },
  rules: {
    all: ['rules'] as const,
    list: (params: RuleListParams) => ['rules', 'list', params] as const,
    detail: (id: string) => ['rules', 'detail', id] as const,
  },
  logs: {
    all: ['logs'] as const,
    jobs: (params: JobLogParams) => ['logs', 'jobs', params] as const,
    emails: (params: EmailLogParams) => ['logs', 'emails', params] as const,
    audit: (params: AuditLogParams) => ['logs', 'audit', params] as const,
  },
  health: {
    all: ['health'] as const,
  },
  settings: {
    all: ['settings'] as const,
    arca: ['settings', 'arca'] as const,
  },
  auth: {
    all: ['auth'] as const,
    me: ['auth', 'me'] as const,
  },
}
