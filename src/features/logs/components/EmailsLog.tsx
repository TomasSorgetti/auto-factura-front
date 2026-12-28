import { Link } from 'react-router'
import { DataTable, type DataTableColumn } from '@/components/app/DataTable'
import { EmptyState } from '@/components/app/EmptyState'
import { ErrorState } from '@/components/app/ErrorState'
import { ListSkeleton } from '@/components/app/ListSkeleton'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { LOGS_MAX_PAGE, LOGS_PAGE_SIZE } from '@/features/logs/api'
import { EMAIL_KIND_LABELS, EMAIL_STATES } from '@/features/logs/labels'
import { useEmailLogs } from '@/features/logs/queries'
import type { EmailLog, EmailLogParams } from '@/features/logs/types'
import { formatDateTime } from '@/lib/date'

function EmailStatusBadge({ email }: { email: EmailLog }) {
  const { label, variant } = EMAIL_STATES[email.status]
  return <Badge variant={variant}>{label}</Badge>
}

function InvoiceLink({ id }: { id: string }) {
  return (
    <Link className="text-primary underline underline-offset-4" to={`/app/invoices/${encodeURIComponent(id)}`}>
      Ver factura
    </Link>
  )
}

const COLUMNS: DataTableColumn<EmailLog>[] = [
  {
    accessorKey: 'subject',
    header: 'Asunto',
    cell: ({ row }) => (
      <span className="block max-w-sm font-medium wrap-anywhere whitespace-normal">{row.original.subject}</span>
    ),
  },
  { accessorKey: 'kind', header: 'Tipo', cell: ({ row }) => EMAIL_KIND_LABELS[row.original.kind] },
  { accessorKey: 'status', header: 'Estado', cell: ({ row }) => <EmailStatusBadge email={row.original} /> },
  {
    accessorKey: 'attempts',
    header: 'Intentos',
    cell: ({ row }) => <span className="tabular-nums">{row.original.attempts}</span>,
  },
  { accessorKey: 'createdAt', header: 'Fecha', cell: ({ row }) => formatDateTime(row.original.createdAt) },
  {
    accessorKey: 'invoiceId',
    header: 'Factura',
    cell: ({ row }) => (row.original.invoiceId ? <InvoiceLink id={row.original.invoiceId} /> : '-'),
  },
]

function EmailCard({ email }: { email: EmailLog }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-2">
        <p className="font-medium wrap-anywhere">{email.subject}</p>
        <p className="text-sm text-muted-foreground tabular-nums">
          {EMAIL_KIND_LABELS[email.kind]} · {formatDateTime(email.createdAt)} · Intentos: {email.attempts}
        </p>
        <div className="flex items-center justify-between gap-2">
          <EmailStatusBadge email={email} />
          {email.invoiceId && <InvoiceLink id={email.invoiceId} />}
        </div>
      </CardContent>
    </Card>
  )
}

type EmailsLogProps = EmailLogParams & { onPageChange: (page: number) => void }

export function EmailsLog({ status, page, onPageChange }: EmailsLogProps) {
  const emails = useEmailLogs({ status, page })

  if (emails.isPending) return <ListSkeleton />
  if (emails.isError) return <ErrorState error={emails.error} onRetry={() => void emails.refetch()} />
  if (emails.data.items.length === 0) {
    return (
      <EmptyState title={status === 'all' ? 'Todavía no se envió ningún mail.' : 'No hay mails con este filtro.'} />
    )
  }

  const pageCount = Math.min(LOGS_MAX_PAGE, Math.ceil(emails.data.total / LOGS_PAGE_SIZE))
  return (
    <DataTable
      columns={COLUMNS}
      data={emails.data.items}
      pagination={{ page, pageCount, onPageChange }}
      mobileCard={(email) => <EmailCard email={email} />}
    />
  )
}
