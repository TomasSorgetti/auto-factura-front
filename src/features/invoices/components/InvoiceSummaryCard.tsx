import { ReceiptText } from 'lucide-react'
import type { ReactNode } from 'react'
import { CopyButton } from '@/components/app/CopyButton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TAX_CONDITION_LABELS } from '@/features/clients/types'
import type { InvoiceDetail } from '@/features/invoices/types'
import { formatCUIT } from '@/lib/cuit'
import { formatDate } from '@/lib/date'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="break-words">{children}</dd>
    </div>
  )
}

export function InvoiceSummaryCard({ detail }: { detail: InvoiceDetail }) {
  const { receiver, cae } = detail
  return (
    <Card>
      <CardHeader>
        <CardTitle className="section-title">
          <ReceiptText aria-hidden="true" />
          Datos fiscales
        </CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col gap-3 text-sm">
          <Field label="Cliente">{receiver?.legalName ?? detail.clientName}</Field>
          {receiver && (
            <>
              <Field label="CUIT">
                <span className="font-mono">{formatCUIT(receiver.cuit)}</span>
              </Field>
              <Field label="Condición frente al IVA">{TAX_CONDITION_LABELS[receiver.taxCondition]}</Field>
            </>
          )}
          <Field label="Período">
            {formatDate(detail.serviceFrom)} – {formatDate(detail.serviceTo)}
          </Field>
          <Field label="Vencimiento del pago">{formatDate(detail.dueDate)}</Field>
          <Field label="Fecha de emisión">{detail.issueDate ? formatDate(detail.issueDate) : '-'}</Field>
          {cae && (
            <>
              <Field label="CAE">
                <span className="flex items-center gap-2">
                  <span className="font-mono break-all">{cae}</span>
                  <CopyButton text={cae} label="Copiar CAE" />
                </span>
              </Field>
              <Field label="Vencimiento del CAE">{detail.caeDueDate ? formatDate(detail.caeDueDate) : '-'}</Field>
            </>
          )}
        </dl>
      </CardContent>
    </Card>
  )
}
