import { Mail } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { InvoiceDetail } from '@/features/invoices/types'
import { formatDateTime } from '@/lib/date'

function EmailStatus({ email }: { email: InvoiceDetail['lastEmail'] }) {
  if (!email) return <p>Todavía no se envió.</p>
  switch (email.status) {
    case 'pending':
      return <p>En cola para enviar.</p>
    case 'sent':
      return <p>Enviado el {formatDateTime(email.sentAt ?? email.createdAt)}</p>
    case 'failed':
      return <p className="text-destructive">No se pudo enviar. Probá reenviar.</p>
  }
}

export function InvoiceEmailCard({ detail }: { detail: InvoiceDetail }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="section-title">
          <Mail aria-hidden="true" />
          Último envío
        </CardTitle>
      </CardHeader>
      <CardContent className="text-sm">
        <EmailStatus email={detail.lastEmail} />
      </CardContent>
    </Card>
  )
}
