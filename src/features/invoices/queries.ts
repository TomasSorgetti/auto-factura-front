import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import {
  approveInvoice,
  createCreditNote,
  createInvoice,
  deleteInvoice,
  emitInvoice,
  getInvoice,
  getInvoicePdf,
  holdInvoice,
  listInvoices,
  sendInvoice,
  updateInvoice,
} from '@/features/invoices/api'
import type { InvoiceDetail, InvoiceInput, InvoiceListParams } from '@/features/invoices/types'
import { queryKeys } from '@/lib/queryKeys'

const SAVED_MESSAGE = 'Guardamos el borrador.'
const POLL_INTERVAL_MS = 3000
const SCHEDULED_POLL_INTERVAL_MS = 15000

export function useInvoices(params: InvoiceListParams) {
  return useQuery({
    queryKey: queryKeys.invoices.list(params),
    queryFn: ({ signal }) => listInvoices(params, signal),
    placeholderData: keepPreviousData,
  })
}

export function useInvoice(id: string) {
  return useQuery({
    queryKey: queryKeys.invoices.detail(id),
    queryFn: ({ signal }) => getInvoice(id, signal),
    refetchInterval: (query) => {
      const data = query.state.data
      if (data?.status === 'emitting' || data?.lastEmail?.status === 'pending') return POLL_INTERVAL_MS
      if (data?.autoEmit && data.emitAt && Date.parse(data.emitAt) <= Date.now()) return SCHEDULED_POLL_INTERVAL_MS
      return false
    },
  })
}

export function useCreateInvoice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createInvoice,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all })
      toast.success(SAVED_MESSAGE)
    },
  })
}

export function useUpdateInvoice(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: InvoiceInput) => updateInvoice(id, input),
    onSuccess: async (detail) => {
      queryClient.setQueryData(queryKeys.invoices.detail(id), detail)
      await queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all })
      toast.success(SAVED_MESSAGE)
    },
  })
}

function useInvoiceAction(id: string, mutationFn: (id: string) => Promise<InvoiceDetail>, message: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => mutationFn(id),
    onSuccess: async (detail) => {
      queryClient.setQueryData(queryKeys.invoices.detail(id), detail)
      await queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all })
      toast.success(message)
    },
  })
}

export function useEmitInvoice(id: string) {
  return useInvoiceAction(id, emitInvoice, 'Mandamos la factura a ARCA.')
}

export function useApproveInvoice(id: string) {
  return useInvoiceAction(id, approveInvoice, 'Aprobamos la factura.')
}

export function useHoldInvoice(id: string) {
  return useInvoiceAction(id, holdInvoice, 'Frenamos la emisión.')
}

export function useSendInvoice(id: string) {
  return useInvoiceAction(id, sendInvoice, 'Encolamos el envío por mail.')
}

export function useCreateCreditNote(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => createCreditNote(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all })
      toast.success('Creamos el borrador de la nota de crédito.')
    },
  })
}

export function useDeleteInvoice(id: string) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: () => deleteInvoice(id),
    onSuccess: async () => {
      await navigate('/app/invoices', { replace: true })
      queryClient.removeQueries({ queryKey: queryKeys.invoices.detail(id) })
      await queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all })
      toast.success('Eliminamos el borrador.')
    },
  })
}

export function useInvoicePdf(id: string, version: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.invoices.pdf(id, version),
    queryFn: ({ signal }) => getInvoicePdf(id, signal),
    enabled,
    staleTime: Infinity,
    gcTime: 0,
  })
}
