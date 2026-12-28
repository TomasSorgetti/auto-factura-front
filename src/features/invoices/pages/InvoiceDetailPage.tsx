import { Loader2 } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { ErrorState } from '@/components/app/ErrorState'
import { PageHeader } from '@/components/app/PageHeader'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { InvoiceActions } from '@/features/invoices/components/InvoiceActions'
import { InvoiceEmailCard } from '@/features/invoices/components/InvoiceEmailCard'
import { InvoiceItemsCard } from '@/features/invoices/components/InvoiceItemsCard'
import { InvoiceRelationsCard } from '@/features/invoices/components/InvoiceRelationsCard'
import { InvoiceStatusBadge } from '@/features/invoices/components/InvoiceStatusBadge'
import { InvoiceSummaryCard } from '@/features/invoices/components/InvoiceSummaryCard'
import { ScheduleNotice } from '@/features/invoices/components/ScheduleNotice'
import { useInvoice } from '@/features/invoices/queries'
import { INVOICE_ERROR_MESSAGES, INVOICE_KIND_LABELS, type InvoiceDetail } from '@/features/invoices/types'
import { ApiError } from '@/lib/api'
import { API_ERROR_CODES } from '@/lib/errors'

function InvoiceAlerts({ detail }: { detail: InvoiceDetail }) {
  return (
    <>
      {detail.env === 'homologation' && (
        <Alert>
          <AlertDescription>Comprobante de prueba (homologación de ARCA). No tiene validez fiscal.</AlertDescription>
        </Alert>
      )}
      {detail.status === 'emitting' && (
        <Alert>
          <Loader2 className="animate-spin" aria-hidden="true" />
          <AlertDescription>Pidiendo el CAE a ARCA. Esto suele tardar menos de un minuto.</AlertDescription>
        </Alert>
      )}
      {detail.status === 'error' && (
        <Alert variant="destructive">
          <AlertDescription>
            {detail.errorCode && <p>{INVOICE_ERROR_MESSAGES[detail.errorCode]}</p>}
            {detail.errorDetail && <p className="text-sm break-words text-muted-foreground">{detail.errorDetail}</p>}
          </AlertDescription>
        </Alert>
      )}
    </>
  )
}

function InvoiceView({ id }: { id: string }) {
  const invoice = useInvoice(id)

  if (invoice.isPending) {
    return (
      <>
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-64 w-full" />
      </>
    )
  }
  if (!invoice.data) {
    if (invoice.error instanceof ApiError && invoice.error.code === API_ERROR_CODES.NOT_FOUND) {
      return (
        <Alert>
          <AlertDescription className="flex flex-col items-start gap-3">
            No encontramos esta factura.
            <Button variant="outline" size="sm" asChild>
              <Link to="/app/invoices">Volver a facturas</Link>
            </Button>
          </AlertDescription>
        </Alert>
      )
    }
    return <ErrorState error={invoice.error} onRetry={() => void invoice.refetch()} />
  }

  const data = invoice.data
  const showEmail = data.status === 'issued' || data.status === 'sent' || data.status === 'voided'

  return (
    <>
      <PageHeader
        title={`${INVOICE_KIND_LABELS[data.kind]} ${data.formattedNumber ?? '(borrador)'}`}
        description={data.clientName}
        badge={
          <InvoiceStatusBadge status={data.status} fromRule={data.ruleId !== null} autoEmit={data.autoEmit} />
        }
        actions={<InvoiceActions detail={data} />}
      />
      <InvoiceAlerts detail={data} />
      <ScheduleNotice detail={data} />
      <div className="grid items-start gap-5 md:grid-cols-3">
        <div className="min-w-0 md:col-span-2">
          <InvoiceItemsCard detail={data} />
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <InvoiceSummaryCard detail={data} />
          {(data.related || data.creditNotes.length > 0) && <InvoiceRelationsCard detail={data} />}
          {showEmail && <InvoiceEmailCard detail={data} />}
        </div>
      </div>
    </>
  )
}

export function InvoiceDetailPage() {
  const { id = '' } = useParams()
  return <InvoiceView key={id} id={id} />
}
