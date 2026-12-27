import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { createInvoice, getInvoice, listInvoices, updateInvoice } from '@/features/invoices/api'
import type { InvoiceInput, InvoiceListParams } from '@/features/invoices/types'
import { queryKeys } from '@/lib/queryKeys'

const SAVED_MESSAGE = 'Guardamos el borrador.'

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
