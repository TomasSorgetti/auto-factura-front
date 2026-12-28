import { CalendarClock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { RuleNext } from '@/features/rules/types'
import { formatDate, formatDateTime } from '@/lib/date'

export function RulePreview({ next }: { next: RuleNext | null }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="section-title">
          <CalendarClock aria-hidden="true" />
          Próxima factura
        </CardTitle>
      </CardHeader>
      <CardContent>
        {next ? (
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div className="flex flex-col gap-1 sm:col-span-2">
              <dt className="text-muted-foreground">Descripción</dt>
              <dd className="wrap-break-word">{next.description}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Período</dt>
              <dd>
                {formatDate(next.serviceFrom)} – {formatDate(next.serviceTo)}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Emisión</dt>
              <dd>{formatDateTime(next.emitAt)}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Borrador desde</dt>
              <dd>{formatDateTime(next.draftAt)}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Vencimiento</dt>
              <dd>{formatDate(next.dueDate)}</dd>
            </div>
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">La regla está pausada: no hay próxima factura.</p>
        )}
      </CardContent>
    </Card>
  )
}
