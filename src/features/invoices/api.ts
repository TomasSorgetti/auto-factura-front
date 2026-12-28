import type { InvoiceDetail, InvoiceInput, InvoiceList, InvoiceListParams } from '@/features/invoices/types'
import { api } from '@/lib/api'

export const INVOICES_PAGE_SIZE = 50

function invoicePath(id: string): string {
  return `/admin/invoices/${encodeURIComponent(id)}`
}

export function listInvoices(params: InvoiceListParams, signal?: AbortSignal) {
  const query = new URLSearchParams({
    limit: String(INVOICES_PAGE_SIZE),
    offset: String((params.page - 1) * INVOICES_PAGE_SIZE),
  })
  if (params.status !== 'all') query.set('status', params.status)
  if (params.kind !== 'all') query.set('kind', params.kind)
  if (params.ruleId) query.set('ruleId', params.ruleId)
  if (params.review) query.set('review', params.review)
  return api.get<InvoiceList>(`/admin/invoices?${query.toString()}`, { signal })
}

export function getInvoice(id: string, signal?: AbortSignal) {
  return api.get<InvoiceDetail>(invoicePath(id), { signal })
}

export function createInvoice(input: InvoiceInput) {
  return api.post<InvoiceDetail>('/admin/invoices', { body: input })
}

export function updateInvoice(id: string, input: InvoiceInput) {
  return api.put<InvoiceDetail>(invoicePath(id), { body: input })
}

export function emitInvoice(id: string) {
  return api.post<InvoiceDetail>(`${invoicePath(id)}/emit`)
}

export function approveInvoice(id: string) {
  return api.post<InvoiceDetail>(`${invoicePath(id)}/approve`)
}

export function holdInvoice(id: string) {
  return api.post<InvoiceDetail>(`${invoicePath(id)}/hold`)
}

export function sendInvoice(id: string) {
  return api.post<InvoiceDetail>(`${invoicePath(id)}/send`)
}

export function createCreditNote(id: string) {
  return api.post<InvoiceDetail>(`${invoicePath(id)}/credit-note`)
}

export function deleteInvoice(id: string) {
  return api.delete(invoicePath(id))
}

export function getInvoicePdf(id: string, signal?: AbortSignal) {
  return api.blob(`${invoicePath(id)}/pdf`, { signal })
}
