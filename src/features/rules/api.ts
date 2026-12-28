import type { Rule, RuleInput, RuleList, RuleListParams } from '@/features/rules/types'
import { api } from '@/lib/api'

export const RULES_PAGE_SIZE = 50

function rulePath(id: string): string {
  return `/admin/rules/${encodeURIComponent(id)}`
}

export function listRules(params: RuleListParams, signal?: AbortSignal) {
  const query = new URLSearchParams({
    limit: String(RULES_PAGE_SIZE),
    offset: String((params.page - 1) * RULES_PAGE_SIZE),
  })
  if (params.clientId) query.set('clientId', params.clientId)
  if (params.status !== 'all') query.set('active', String(params.status === 'active'))
  return api.get<RuleList>(`/admin/rules?${query.toString()}`, { signal })
}

export function getRule(id: string, signal?: AbortSignal) {
  return api.get<Rule>(rulePath(id), { signal })
}

export function createRule(input: RuleInput) {
  return api.post<Rule>('/admin/rules', { body: input })
}

export function updateRule(id: string, input: RuleInput) {
  return api.put<Rule>(rulePath(id), { body: input })
}

export function pauseRule(id: string) {
  return api.post<Rule>(`${rulePath(id)}/pause`)
}

export function activateRule(id: string) {
  return api.post<Rule>(`${rulePath(id)}/activate`)
}

export function runRule(id: string) {
  return api.post<{ invoiceId: string }>(`${rulePath(id)}/run`)
}

export function deleteRule(id: string) {
  return api.delete(rulePath(id))
}
