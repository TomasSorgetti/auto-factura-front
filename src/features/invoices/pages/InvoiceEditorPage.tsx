import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { ErrorState } from '@/components/app/ErrorState'
import { ListSkeleton } from '@/components/app/ListSkeleton'
import { PageHeader } from '@/components/app/PageHeader'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { InvoiceForm } from '@/features/invoices/components/InvoiceForm'
import { useCreateInvoice, useInvoice, useUpdateInvoice } from '@/features/invoices/queries'
import type { InvoiceFormValues } from '@/features/invoices/schemas'
import type { InvoiceDetail, InvoiceInput } from '@/features/invoices/types'
import { toISODate } from '@/lib/date'
import { formatMilliInput } from '@/lib/quantity'

const DUE_IN_DAYS = 10

function newInvoiceValues(): InvoiceFormValues {
  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth()
  return {
    clientId: '',
    serviceFrom: toISODate(new Date(year, month, 1)),
    serviceTo: toISODate(new Date(year, month + 1, 0)),
    dueDate: toISODate(new Date(year, month, today.getDate() + DUE_IN_DAYS)),
    items: [{ description: '', quantity: '1', unitPrice: null }],
  }
}

function toFormValues(invoice: InvoiceDetail): InvoiceFormValues {
  return {
    clientId: invoice.clientId,
    serviceFrom: invoice.serviceFrom,
    serviceTo: invoice.serviceTo,
    dueDate: invoice.dueDate,
    items: invoice.items.map((item) => ({
      description: item.description,
      quantity: formatMilliInput(item.quantityMilli),
      unitPrice: item.unitPriceCents,
    })),
  }
}

function detailPath(id: string): string {
  return `/app/invoices/${encodeURIComponent(id)}`
}

function BackButton({ to }: { to: string }) {
  return (
    <Button variant="outline" asChild>
      <Link to={to}>
        <ArrowLeft aria-hidden="true" />
        Volver
      </Link>
    </Button>
  )
}

function NewInvoiceEditor() {
  const navigate = useNavigate()
  const create = useCreateInvoice()

  async function save(input: InvoiceInput) {
    const invoice = await create.mutateAsync(input)
    await navigate(detailPath(invoice.id), { replace: true })
  }

  return (
    <>
      <PageHeader title="Nueva factura" actions={<BackButton to="/app/invoices" />} />
      <InvoiceForm
        defaultValues={newInvoiceValues()}
        lockClient={false}
        onSubmit={save}
        submitLabel="Guardar borrador"
        pending={create.isPending}
      />
    </>
  )
}

function ExistingInvoiceEditor({ id }: { id: string }) {
  const invoice = useInvoice(id)
  const update = useUpdateInvoice(id)
  const navigate = useNavigate()

  if (invoice.isPending) return <ListSkeleton />
  if (!invoice.data) return <ErrorState error={invoice.error} onRetry={() => void invoice.refetch()} />

  const data = invoice.data
  if (!data.capabilities.canEdit) {
    return (
      <Alert>
        <AlertDescription className="flex flex-col items-start gap-3">
          Esta factura ya no se puede editar.
          <Button variant="outline" size="sm" asChild>
            <Link to="/app/invoices">Volver a facturas</Link>
          </Button>
        </AlertDescription>
      </Alert>
    )
  }

  const isCreditNote = data.kind === 'credit_note'

  async function save(input: InvoiceInput) {
    await update.mutateAsync(input)
    await navigate(detailPath(id))
  }

  return (
    <>
      <PageHeader
        title={isCreditNote ? 'Nota de crédito' : 'Editar borrador'}
        description={data.related ? `De la factura C ${data.related.formattedNumber}` : undefined}
        actions={<BackButton to={detailPath(id)} />}
      />
      <InvoiceForm
        defaultValues={toFormValues(data)}
        clientLabel={data.clientName}
        lockClient={isCreditNote || data.ruleId !== null}
        onSubmit={save}
        submitLabel="Guardar cambios"
        pending={update.isPending}
      />
    </>
  )
}

export function InvoiceEditorPage() {
  const { id } = useParams()
  return id ? <ExistingInvoiceEditor key={id} id={id} /> : <NewInvoiceEditor />
}
