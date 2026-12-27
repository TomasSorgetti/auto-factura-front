import { Link2 } from 'lucide-react'
import { Link } from 'react-router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { InvoiceStatusBadge } from '@/features/invoices/components/InvoiceStatusBadge'
import type { InvoiceDetail } from '@/features/invoices/types'
import { formatDate } from '@/lib/date'
import { formatARS } from '@/lib/money'

export function InvoiceRelationsCard({ detail }: { detail: InvoiceDetail }) {
  const { related, creditNotes } = detail
  return (
    <Card>
      <CardHeader>
        <CardTitle className="section-title">
          <Link2 aria-hidden="true" />
          {related ? 'Factura asociada' : 'Notas de crédito'}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm">
        {related && (
          <div className="flex flex-col gap-1">
            <Link className="font-medium underline underline-offset-3" to={`/app/invoices/${encodeURIComponent(related.id)}`}>
              Factura C {related.formattedNumber}
            </Link>
            <span className="text-muted-foreground">{formatDate(related.issueDate)}</span>
            <span className="tabular-nums">{formatARS(related.totalCents)}</span>
          </div>
        )}
        {creditNotes.length > 0 && (
          <>
            <ul className="flex flex-col gap-3">
              {creditNotes.map((note) => (
                <li key={note.id} className="flex flex-wrap items-center justify-between gap-2">
                  <Link className="font-medium underline underline-offset-3" to={`/app/invoices/${encodeURIComponent(note.id)}`}>
                    {note.formattedNumber ?? 'Borrador'}
                  </Link>
                  <InvoiceStatusBadge status={note.status} />
                  <span className="tabular-nums">{formatARS(note.totalCents)}</span>
                </li>
              ))}
            </ul>
            <p>Saldo sin acreditar: {formatARS(detail.remainingCents)}</p>
          </>
        )}
      </CardContent>
    </Card>
  )
}
