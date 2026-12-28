import { RotateCcw } from 'lucide-react'
import { Link } from 'react-router'
import { DataTable, type DataTableColumn } from '@/components/app/DataTable'
import { EmptyState } from '@/components/app/EmptyState'
import { ErrorState } from '@/components/app/ErrorState'
import { ListSkeleton } from '@/components/app/ListSkeleton'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { JOB_STATES, jobKindLabel } from '@/features/logs/labels'
import { useJobLogs, useRetryJob } from '@/features/logs/queries'
import type { JobLog, JobStateFilter } from '@/features/logs/types'
import { rulePath } from '@/features/rules/types'
import { formatDateTime } from '@/lib/date'

function JobStateBadge({ job }: { job: JobLog }) {
  const { label, variant } = JOB_STATES[job.state]
  return <Badge variant={variant}>{label}</Badge>
}

function JobLinks({ job }: { job: JobLog }) {
  if (!job.invoiceId && !job.ruleId) return null
  return (
    <div className="flex flex-wrap gap-3">
      {job.invoiceId && (
        <Link className="text-primary underline underline-offset-4" to={`/app/invoices/${encodeURIComponent(job.invoiceId)}`}>
          Ver factura
        </Link>
      )}
      {job.ruleId && (
        <Link className="text-primary underline underline-offset-4" to={rulePath(job.ruleId)}>
          Ver regla
        </Link>
      )}
    </div>
  )
}

function RetryButton({ job }: { job: JobLog }) {
  const retry = useRetryJob()
  if (!job.canRetry) return null
  return (
    <Button variant="outline" size="sm" disabled={retry.isPending} onClick={() => retry.mutate(job.id)}>
      <RotateCcw aria-hidden="true" />
      Reintentar
    </Button>
  )
}

function attempts(job: JobLog): string {
  return `${job.attempt} de ${job.maxAttempts}`
}

const COLUMNS: DataTableColumn<JobLog>[] = [
  {
    accessorKey: 'kind',
    header: 'Tarea',
    cell: ({ row }) => (
      <div className="flex flex-col gap-1">
        <span className="font-medium">{jobKindLabel(row.original.kind)}</span>
        <JobLinks job={row.original} />
      </div>
    ),
  },
  { accessorKey: 'state', header: 'Estado', cell: ({ row }) => <JobStateBadge job={row.original} /> },
  { id: 'attempts', header: 'Intentos', cell: ({ row }) => <span className="tabular-nums">{attempts(row.original)}</span> },
  { accessorKey: 'createdAt', header: 'Fecha', cell: ({ row }) => formatDateTime(row.original.createdAt) },
  {
    accessorKey: 'error',
    header: 'Error',
    cell: ({ row }) => (
      <span className="block max-w-xs wrap-anywhere whitespace-normal text-muted-foreground">
        {row.original.error ?? '-'}
      </span>
    ),
  },
  {
    id: 'actions',
    header: () => <span className="sr-only">Acciones</span>,
    cell: ({ row }) => <RetryButton job={row.original} />,
  },
]

function JobCard({ job }: { job: JobLog }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <p className="font-medium">{jobKindLabel(job.kind)}</p>
          <JobStateBadge job={job} />
        </div>
        <p className="text-sm text-muted-foreground tabular-nums">
          {formatDateTime(job.createdAt)} · Intentos: {attempts(job)}
        </p>
        {job.error && <p className="text-sm wrap-anywhere text-muted-foreground">{job.error}</p>}
        <JobLinks job={job} />
        <div className="empty:hidden">
          <RetryButton job={job} />
        </div>
      </CardContent>
    </Card>
  )
}

export function JobsLog({ state }: { state: JobStateFilter }) {
  const jobs = useJobLogs({ state })

  if (jobs.isPending) return <ListSkeleton />
  if (!jobs.data) return <ErrorState error={jobs.error} onRetry={() => void jobs.refetch()} />

  const rows = jobs.data.pages.flatMap((page) => page.data)
  if (rows.length === 0) return <EmptyState title="No hay tareas con este filtro." />

  return (
    <div className="flex flex-col gap-4">
      <DataTable columns={COLUMNS} data={rows} mobileCard={(job) => <JobCard job={job} />} />
      {jobs.isFetchNextPageError && <ErrorState error={jobs.error} onRetry={() => void jobs.fetchNextPage()} />}
      {jobs.hasNextPage && (
        <Button
          variant="outline"
          className="self-center"
          disabled={jobs.isFetchingNextPage}
          onClick={() => void jobs.fetchNextPage()}
        >
          Ver más
        </Button>
      )}
    </div>
  )
}
