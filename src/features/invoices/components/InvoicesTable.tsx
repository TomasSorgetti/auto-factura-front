import { DataTable, type DataTableColumn } from '@/components/app/DataTable'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { InvoiceStatusBadge } from '@/features/invoices/components/InvoiceStatusBadge'
import { INVOICE_KIND_LABELS, type InvoiceSummary } from '@/features/invoices/types'
import { formatDate } from '@/lib/date'
import { formatARS } from '@/lib/money'

function InvoiceNumber({ invoice }: { invoice: InvoiceSummary }) {
  return (
    <span className="flex flex-wrap items-center gap-2 tabular-nums">
      {invoice.formattedNumber ?? 'Sin número'}
      {invoice.env === 'homologation' && <Badge variant="outline">Prueba</Badge>}
    </span>
  )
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
  { accessorKey: 'dueDate', header: 'Vencimiento', cell: ({ row }) => formatDate(row.original.dueDate) },
  {
    accessorKey: 'totalCents',
    header: () => <span className="block text-right">Total</span>,
    cell: ({ row }) => <span className="block text-right tabular-nums">{formatARS(row.original.totalCents)}</span>,
  },
  { accessorKey: 'status', header: 'Estado', cell: ({ row }) => <InvoiceStatusBadge status={row.original.status} /> },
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
          <InvoiceStatusBadge status={invoice.status} />
        </div>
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
