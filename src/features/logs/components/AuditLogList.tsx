import { DataTable, type DataTableColumn } from '@/components/app/DataTable'
import { EmptyState } from '@/components/app/EmptyState'
import { ErrorState } from '@/components/app/ErrorState'
import { ListSkeleton } from '@/components/app/ListSkeleton'
import { Card, CardContent } from '@/components/ui/card'
import { LOGS_MAX_PAGE, LOGS_PAGE_SIZE } from '@/features/logs/api'
import { ACTOR_LABELS, actionLabel } from '@/features/logs/labels'
import { useAuditLogs } from '@/features/logs/queries'
import type { AuditLog, AuditLogParams } from '@/features/logs/types'
import { formatDateTime } from '@/lib/date'

function AuditData({ data }: { data: AuditLog['data'] }) {
  const entries = Object.entries(data)
  if (entries.length === 0) return null
  return (
    <details className="text-sm">
      <summary className="cursor-pointer text-muted-foreground">Ver detalle</summary>
      <ul className="mt-1 flex flex-col gap-1">
        {entries.map(([key, value]) => (
          <li key={key} className="wrap-anywhere whitespace-normal">
            {key}: {value}
          </li>
        ))}
      </ul>
    </details>
  )
}

const COLUMNS: DataTableColumn<AuditLog>[] = [
  { accessorKey: 'occurredAt', header: 'Fecha', cell: ({ row }) => formatDateTime(row.original.occurredAt) },
  { accessorKey: 'actorType', header: 'Quién', cell: ({ row }) => ACTOR_LABELS[row.original.actorType] },
  {
    accessorKey: 'action',
    header: 'Acción',
    cell: ({ row }) => <span className="font-medium whitespace-normal">{actionLabel(row.original.action)}</span>,
  },
  {
    accessorKey: 'data',
    header: 'Detalle',
    cell: ({ row }) => (
      <div className="max-w-sm">
        <AuditData data={row.original.data} />
      </div>
    ),
  },
]

function AuditCard({ entry }: { entry: AuditLog }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-2">
        <p className="font-medium">{actionLabel(entry.action)}</p>
        <p className="text-sm text-muted-foreground tabular-nums">
          {ACTOR_LABELS[entry.actorType]} · {formatDateTime(entry.occurredAt)}
        </p>
        <AuditData data={entry.data} />
      </CardContent>
    </Card>
  )
}

type AuditLogListProps = AuditLogParams & { onPageChange: (page: number) => void }

export function AuditLogList({ area, page, onPageChange }: AuditLogListProps) {
  const audit = useAuditLogs({ area, page })

  if (audit.isPending) return <ListSkeleton />
  if (audit.isError) return <ErrorState error={audit.error} onRetry={() => void audit.refetch()} />
  if (audit.data.items.length === 0) {
    return <EmptyState title={area === 'all' ? 'Todavía no hay actividad.' : 'No hay actividad con este filtro.'} />
  }

  const pageCount = Math.min(LOGS_MAX_PAGE, Math.ceil(audit.data.total / LOGS_PAGE_SIZE))
  return (
    <DataTable
      columns={COLUMNS}
      data={audit.data.items}
      pagination={{ page, pageCount, onPageChange }}
      mobileCard={(entry) => <AuditCard entry={entry} />}
    />
  )
}
