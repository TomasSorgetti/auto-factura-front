import { DataTable, type DataTableColumn } from '@/components/app/DataTable'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { InvoiceStatusBadge } from '@/features/invoices/components/InvoiceStatusBadge'
import { INVOICE_KIND_LABELS, type InvoiceSummary } from '@/features/invoices/types'
import { formatDate, formatDateTime } from '@/lib/date'
import { formatARS } from '@/lib/money'

function InvoiceNumber({ invoice }: { invoice: InvoiceSummary }) {
  return (
    <span className="flex flex-wrap items-center gap-2 tabular-nums">
      {invoice.formattedNumber ?? 'Sin número'}
      {invoice.env === 'homologation' && <Badge variant="outline">Prueba</Badge>}
    </span>
  )
}

function ScheduledAt({ invoice }: { invoice: InvoiceSummary }) {
  if (invoice.status !== 'draft' || !invoice.autoEmit || !invoice.emitAt) return null
  return <span className="block text-sm text-muted-foreground">Sale el {formatDateTime(invoice.emitAt)}</span>
}

function StatusBadge({ invoice }: { invoice: InvoiceSummary }) {
  return <InvoiceStatusBadge status={invoice.status} fromRule={invoice.ruleId !== null} autoEmit={invoice.autoEmit} />
}

const COLUMNS: DataTableColumn<InvoiceSummary>[] = [
  {
    accessorKey: 'formattedNumber',
    header: 'Número',
    cell: ({ row }) => <InvoiceNumber invoice={row.original} />,
  },
  { accessorKey: 'kind', header: 'Tipo', cell: ({ row }) => INVOICE_KIND_LABELS[row.original.kind] },
  {
    accessorKey: 'clientName',
    header: 'Cliente',
    cell: ({ row }) => <span className="font-medium">{row.original.clientName}</span>,
  },
  {
    accessorKey: 'issueDate',
    header: 'Emisión',
    cell: ({ row }) => (row.original.issueDate ? formatDate(row.original.issueDate) : '-'),
  },
  {
    accessorKey: 'dueDate',
    header: 'Vencimiento',
    cell: ({ row }) => (
      <>
        {formatDate(row.original.dueDate)}
        <ScheduledAt invoice={row.original} />
      </>
    ),
  },
  {
    accessorKey: 'totalCents',
    header: () => <span className="block text-right">Total</span>,
    cell: ({ row }) => <span className="block text-right tabular-nums">{formatARS(row.original.totalCents)}</span>,
  },
  { accessorKey: 'status', header: 'Estado', cell: ({ row }) => <StatusBadge invoice={row.original} /> },
]

function InvoiceCard({ invoice }: { invoice: InvoiceSummary }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-2">
        <p className="font-medium">{invoice.clientName}</p>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <InvoiceNumber invoice={invoice} />
          <span>{INVOICE_KIND_LABELS[invoice.kind]}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium tabular-nums">{formatARS(invoice.totalCents)}</span>
          <StatusBadge invoice={invoice} />
        </div>
        <ScheduledAt invoice={invoice} />
      </CardContent>
    </Card>
  )
}

type InvoicesTableProps = {
  invoices: InvoiceSummary[]
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  onOpen: (invoice: InvoiceSummary) => void
}

export function InvoicesTable({ invoices, page, pageCount, onPageChange, onOpen }: InvoicesTableProps) {
  return (
    <DataTable
      columns={COLUMNS}
      data={invoices}
      onRowClick={onOpen}
      pagination={{ page, pageCount, onPageChange }}
      mobileCard={(invoice) => <InvoiceCard invoice={invoice} />}
    />
  )
}
