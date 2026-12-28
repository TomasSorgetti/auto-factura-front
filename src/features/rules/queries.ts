import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import {
  activateRule,
  createRule,
  deleteRule,
  getRule,
  listRules,
  pauseRule,
  runRule,
  updateRule,
} from '@/features/rules/api'
import type { Rule, RuleInput, RuleListParams } from '@/features/rules/types'
import { queryKeys } from '@/lib/queryKeys'

const SAVED_MESSAGE = 'Guardamos la regla.'

export function useRules(params: RuleListParams) {
  return useQuery({
    queryKey: queryKeys.rules.list(params),
    queryFn: ({ signal }) => listRules(params, signal),
    placeholderData: keepPreviousData,
  })
}

export function useRule(id: string) {
  return useQuery({
    queryKey: queryKeys.rules.detail(id),
    queryFn: ({ signal }) => getRule(id, signal),
  })
}

export function useCreateRule() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createRule,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.rules.all })
      toast.success(SAVED_MESSAGE)
    },
  })
}

function useRuleMutationHandlers(id: string, message: string) {
  const queryClient = useQueryClient()
  return {
    onSuccess: async (rule: Rule) => {
      queryClient.setQueryData(queryKeys.rules.detail(id), rule)
      await queryClient.invalidateQueries({ queryKey: queryKeys.rules.all })
      toast.success(message)
    },
  }
}

export function useUpdateRule(id: string) {
  const handlers = useRuleMutationHandlers(id, SAVED_MESSAGE)
  return useMutation({ mutationFn: (input: RuleInput) => updateRule(id, input), ...handlers })
}

export function usePauseRule(id: string) {
  const handlers = useRuleMutationHandlers(id, 'Pausamos la regla.')
  return useMutation({ mutationFn: () => pauseRule(id), ...handlers })
}

export function useActivateRule(id: string) {
  const handlers = useRuleMutationHandlers(id, 'Activamos la regla.')
  return useMutation({ mutationFn: () => activateRule(id), ...handlers })
}

export function useRunRule(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => runRule(id),
    onSuccess: () => toast.success('Creamos el borrador.'),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.rules.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all }),
      ]),
  })
}

export function useDeleteRule(id: string) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: () => deleteRule(id),
    onSuccess: async () => {
      await navigate('/app/rules', { replace: true })
      queryClient.removeQueries({ queryKey: queryKeys.rules.detail(id) })
      await queryClient.invalidateQueries({ queryKey: queryKeys.rules.all })
      toast.success('Eliminamos la regla.')
    },
  })
}
