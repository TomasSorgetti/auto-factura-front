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

type InvoiceStatusBadgeProps = { status: InvoiceStatus; fromRule?: boolean; autoEmit?: boolean }

export function InvoiceStatusBadge({ status, fromRule = false, autoEmit = false }: InvoiceStatusBadgeProps) {
  if (status === 'draft' && fromRule) {
    return <Badge variant={autoEmit ? 'outline' : 'default'}>{autoEmit ? 'Programada' : 'Para revisar'}</Badge>
  }
  return (
    <Badge variant={VARIANTS[status]}>
      {status === 'emitting' && <Loader2 className="animate-spin" aria-hidden="true" />}
      {INVOICE_STATUS_LABELS[status]}
    </Badge>
  )
}
