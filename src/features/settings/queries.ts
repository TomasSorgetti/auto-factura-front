import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { getArcaSettings, getSettings, requestArcaCheck, updateSettings, uploadCertificate } from '@/features/settings/api'
import type { ArcaSettings } from '@/features/settings/types'
import { queryKeys } from '@/lib/queryKeys'

export function useSettings() {
  return useQuery({
    queryKey: queryKeys.settings.all,
    queryFn: ({ signal }) => getSettings(signal),
  })
}

export function useUpdateSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateSettings,
    onSuccess: (settings) => {
      queryClient.setQueryData(queryKeys.settings.all, settings)
      toast.success('Guardamos tus datos fiscales.')
    },
  })
}

export function useArcaSettings(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.settings.arca,
    queryFn: ({ signal }) => getArcaSettings(signal),
    enabled,
    refetchInterval: (query) => (query.state.data?.lastCheck?.status === 'pending' ? 2000 : false),
  })
}

export function useUploadCertificate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: uploadCertificate,
    onSuccess: (arca) => {
      queryClient.setQueryData(queryKeys.settings.arca, arca)
      toast.success('Guardamos el certificado.')
    },
  })
}

export function useRequestArcaCheck() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: requestArcaCheck,
    onSuccess: (check) => {
      queryClient.setQueryData<ArcaSettings>(queryKeys.settings.arca, (prev) => prev && { ...prev, lastCheck: check })
      void queryClient.invalidateQueries({ queryKey: queryKeys.settings.arca })
      toast.success('Estamos probando la conexión con ARCA.')
    },
  })
}
