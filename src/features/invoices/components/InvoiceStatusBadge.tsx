import { Loader2 } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Badge } from '@/components/ui/badge'
import { INVOICE_STATUS_LABELS, type InvoiceStatus } from '@/features/invoices/types'

const VARIANTS: Record<InvoiceStatus, ComponentProps<typeof Badge>['variant']> = {
  draft: 'secondary',
  emitting: 'outline',
  issued: 'default',
  sent: 'default',
  error: 'destructive',
  voided: 'outline',
}

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  return (
    <Badge variant={VARIANTS[status]}>
      {status === 'emitting' && <Loader2 className="animate-spin" aria-hidden="true" />}
      {INVOICE_STATUS_LABELS[status]}
    </Badge>
  )
}
