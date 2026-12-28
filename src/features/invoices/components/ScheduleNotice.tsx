import { CalendarClock } from 'lucide-react'
import { Link } from 'react-router'
import { Alert, AlertDescription } from '@/components/ui/alert'
import type { InvoiceDetail } from '@/features/invoices/types'
import { formatDateTime } from '@/lib/date'

function scheduleMessage(detail: InvoiceDetail, emitAt: string): string {
  const when = formatDateTime(emitAt)
  if (detail.autoEmit) return `Sale sola el ${when}. Si la editás, sale con los cambios.`
  if (detail.capabilities.canApprove) return `Espera tu aprobación. Si la aprobás, sale el ${when}.`
  return `La fecha de emisión ya pasó (${when}). Revisala y emitila vos.`
}

export function ScheduleNotice({ detail }: { detail: InvoiceDetail }) {
  if (detail.status !== 'draft' || !detail.ruleId || !detail.emitAt) return null

  return (
    <Alert>
      <CalendarClock aria-hidden="true" />
      <AlertDescription>
        <p>{scheduleMessage(detail, detail.emitAt)}</p>
        <Link to={`/app/rules/${encodeURIComponent(detail.ruleId)}`}>Ver la regla</Link>
      </AlertDescription>
    </Alert>
  )
}
