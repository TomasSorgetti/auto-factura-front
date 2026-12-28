import type {
  AuditLog,
  AuditLogParams,
  EmailLog,
  EmailLogParams,
  JobLog,
  JobLogParams,
  LogPage,
} from '@/features/logs/types'
import { api } from '@/lib/api'

export const LOGS_PAGE_SIZE = 50
export const LOGS_MAX_PAGE = 201

function pageQuery(page: number) {
  return new URLSearchParams({
    limit: String(LOGS_PAGE_SIZE),
    offset: String((page - 1) * LOGS_PAGE_SIZE),
  })
}

export function listJobLogs(params: JobLogParams, cursor: string, signal?: AbortSignal) {
  const query = new URLSearchParams({ limit: String(LOGS_PAGE_SIZE) })
  if (params.state !== 'all') query.set('state', params.state)
  if (cursor) query.set('cursor', cursor)
  return api.list<JobLog>(`/admin/logs/jobs?${query.toString()}`, { signal })
}

export function retryJob(id: string) {
  return api.post<JobLog>(`/admin/logs/jobs/${encodeURIComponent(id)}/retry`)
}

export function listEmailLogs(params: EmailLogParams, signal?: AbortSignal) {
  const query = pageQuery(params.page)
  if (params.status !== 'all') query.set('status', params.status)
  return api.get<LogPage<EmailLog>>(`/admin/logs/emails?${query.toString()}`, { signal })
}

export function listAuditLogs(params: AuditLogParams, signal?: AbortSignal) {
  const query = pageQuery(params.page)
  if (params.area !== 'all') query.set('area', params.area)
  return api.get<LogPage<AuditLog>>(`/admin/logs/audit?${query.toString()}`, { signal })
}
