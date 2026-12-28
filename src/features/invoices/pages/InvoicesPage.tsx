import { Plus } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { EmptyState } from '@/components/app/EmptyState'
import { ErrorState } from '@/components/app/ErrorState'
import { ListSkeleton } from '@/components/app/ListSkeleton'
import { PageHeader } from '@/components/app/PageHeader'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { INVOICES_PAGE_SIZE } from '@/features/invoices/api'
import { InvoicesTable } from '@/features/invoices/components/InvoicesTable'
import { useInvoices } from '@/features/invoices/queries'
import {
  INVOICE_KINDS,
  INVOICE_STATUSES,
  INVOICE_STATUS_LABELS,
  type InvoiceKind,
  type InvoiceListParams,
} from '@/features/invoices/types'

const REVIEW_OPTION = 'review'
const KIND_FILTER_LABELS: Record<InvoiceKind, string> = { invoice: 'Facturas', credit_note: 'Notas de crédito' }

function parseStatus(value: string | null): InvoiceListParams['status'] {
  return INVOICE_STATUSES.find((status) => status === value) ?? 'all'
}

function parseKind(value: string | null): InvoiceListParams['kind'] {
  return INVOICE_KINDS.find((kind) => kind === value) ?? 'all'
}

function parsePage(value: string | null): number {
  const page = Number(value)
  return Number.isInteger(page) && page >= 1 ? page : 1
}

export function InvoicesPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const review = searchParams.get('review') === 'pending' ? 'pending' : undefined
  const status = review ? 'all' : parseStatus(searchParams.get('status'))
  const kind = parseKind(searchParams.get('kind'))
  const page = parsePage(searchParams.get('page'))
  const invoices = useInvoices({ status, kind, page, review })

  function changeKind(value: string) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (value === 'all') next.delete('kind')
      else next.set('kind', value)
      next.delete('page')
      return next
    })
  }

  function changeStatus(value: string) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.delete('status')
      next.delete('review')
      if (value === REVIEW_OPTION) next.set('review', 'pending')
      else if (value !== 'all') next.set('status', value)
      next.delete('page')
      return next
    })
  }

  function changePage(next: number) {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev)
      if (next <= 1) params.delete('page')
      else params.set('page', String(next))
      return params
    })
  }

  const newInvoiceButton = (
    <Button asChild>
      <Link to="/app/invoices/new">
        <Plus aria-hidden="true" />
        Nueva factura
      </Link>
    </Button>
  )
  const pageCount = invoices.data ? Math.max(1, Math.ceil(invoices.data.total / INVOICES_PAGE_SIZE)) : 1
  const isFiltered = review !== undefined || status !== 'all' || kind !== 'all'

  function renderList() {
    if (invoices.isPending) return <ListSkeleton />
    if (invoices.isError) return <ErrorState error={invoices.error} onRetry={() => void invoices.refetch()} />
    if (invoices.data.items.length === 0) {
      return isFiltered ? (
        <EmptyState title="No hay facturas con estos filtros" />
      ) : (
        <EmptyState title="Todavía no hay facturas" action={newInvoiceButton} />
      )
    }
    return (
      <InvoicesTable
        invoices={invoices.data.items}
        page={page}
        pageCount={pageCount}
        onPageChange={changePage}
        onOpen={(invoice) => void navigate(`/app/invoices/${encodeURIComponent(invoice.id)}`)}
      />
    )
  }

  return (
    <>
      <PageHeader title="Facturas" description="Borradores, facturas emitidas y notas de crédito" actions={newInvoiceButton} />
      <section className="flex flex-col gap-4" aria-label="Listado de facturas">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Select value={review ? REVIEW_OPTION : status} onValueChange={changeStatus}>
            <SelectTrigger className="w-full sm:w-56" aria-label="Estado">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value={REVIEW_OPTION}>Para revisar</SelectItem>
              {INVOICE_STATUSES.map((option) => (
                <SelectItem key={option} value={option}>
                  {INVOICE_STATUS_LABELS[option]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={kind} onValueChange={changeKind}>
            <SelectTrigger className="w-full sm:w-64" aria-label="Tipo de comprobante">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Facturas y notas de crédito</SelectItem>
              {INVOICE_KINDS.map((option) => (
                <SelectItem key={option} value={option}>
                  {KIND_FILTER_LABELS[option]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {renderList()}
      </section>
    </>
  )
}
