import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { listAuditLogs, listEmailLogs, listJobLogs, retryJob } from '@/features/logs/api'
import type { AuditLogParams, EmailLogParams, JobLogParams, JobState } from '@/features/logs/types'
import { getErrorMessage } from '@/lib/errors'
import { queryKeys } from '@/lib/queryKeys'

const POLL_INTERVAL_MS = 5_000
const IN_PROGRESS_STATES: ReadonlySet<JobState> = new Set(['available', 'pending', 'running', 'retryable'])

export function useJobLogs(params: JobLogParams) {
  return useInfiniteQuery({
    queryKey: queryKeys.logs.jobs(params),
    queryFn: ({ pageParam, signal }) => listJobLogs(params, pageParam, signal),
    initialPageParam: '',
    getNextPageParam: (last) => last.nextCursor,
    refetchInterval: (query) =>
      query.state.data?.pages.some((page) => page.data.some((job) => IN_PROGRESS_STATES.has(job.state)))
        ? POLL_INTERVAL_MS
        : false,
  })
}

export function useRetryJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: retryJob,
    onSuccess: () => toast.success('Volvimos a encolar la tarea.'),
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.logs.all }),
  })
}

export function useEmailLogs(params: EmailLogParams) {
  return useQuery({
    queryKey: queryKeys.logs.emails(params),
    queryFn: ({ signal }) => listEmailLogs(params, signal),
    placeholderData: keepPreviousData,
  })
}

export function useAuditLogs(params: AuditLogParams) {
  return useQuery({
    queryKey: queryKeys.logs.audit(params),
    queryFn: ({ signal }) => listAuditLogs(params, signal),
    placeholderData: keepPreviousData,
  })
}
