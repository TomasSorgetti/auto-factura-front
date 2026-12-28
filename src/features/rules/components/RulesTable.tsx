import { DataTable, type DataTableColumn } from '@/components/app/DataTable'
import { Card, CardContent } from '@/components/ui/card'
import { RuleStatusBadge } from '@/features/rules/components/RuleStatusBadge'
import { REVIEW_MODE_LABELS, type Rule } from '@/features/rules/types'
import { formatDateTime } from '@/lib/date'
import { formatARS } from '@/lib/money'

function nextEmission(rule: Rule): string {
  return rule.next ? formatDateTime(rule.next.emitAt) : '-'
}

const COLUMNS: DataTableColumn<Rule>[] = [
  {
    accessorKey: 'clientName',
    header: 'Cliente',
    cell: ({ row }) => <span className="font-medium">{row.original.clientName}</span>,
  },
  {
    id: 'description',
    header: 'Descripción',
    cell: ({ row }) => (
      <span className="wrap-break-word whitespace-normal">
        {row.original.next?.description ?? row.original.descriptionTemplate}
      </span>
    ),
  },
  {
    accessorKey: 'amountCents',
    header: () => <span className="block text-right">Importe</span>,
    cell: ({ row }) => <span className="block text-right tabular-nums">{formatARS(row.original.amountCents)}</span>,
  },
  { id: 'next', header: 'Próxima emisión', cell: ({ row }) => nextEmission(row.original) },
  { accessorKey: 'reviewMode', header: 'Revisión', cell: ({ row }) => REVIEW_MODE_LABELS[row.original.reviewMode] },
  { accessorKey: 'active', header: 'Estado', cell: ({ row }) => <RuleStatusBadge active={row.original.active} /> },
]

function RuleCard({ rule }: { rule: Rule }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-2">
        <p className="font-medium">{rule.clientName}</p>
        <p className="text-sm text-muted-foreground">Próxima emisión: {nextEmission(rule)}</p>
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium tabular-nums">{formatARS(rule.amountCents)}</span>
          <RuleStatusBadge active={rule.active} />
        </div>
      </CardContent>
    </Card>
  )
}

type RulesTableProps = {
  rules: Rule[]
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  onOpen: (rule: Rule) => void
}

export function RulesTable({ rules, page, pageCount, onPageChange, onOpen }: RulesTableProps) {
  return (
    <DataTable
      columns={COLUMNS}
      data={rules}
      onRowClick={onOpen}
      pagination={{ page, pageCount, onPageChange }}
      mobileCard={(rule) => <RuleCard rule={rule} />}
    />
  )
}
