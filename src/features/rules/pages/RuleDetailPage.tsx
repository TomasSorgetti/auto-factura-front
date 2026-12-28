import { Settings2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { EmptyState } from '@/components/app/EmptyState'
import { ErrorState } from '@/components/app/ErrorState'
import { ListSkeleton } from '@/components/app/ListSkeleton'
import { PageHeader } from '@/components/app/PageHeader'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { InvoicesTable } from '@/features/invoices/components/InvoicesTable'
import { useInvoices } from '@/features/invoices/queries'
import { RuleActions } from '@/features/rules/components/RuleActions'
import { RulePreview } from '@/features/rules/components/RulePreview'
import { RuleStatusBadge } from '@/features/rules/components/RuleStatusBadge'
import { useRule } from '@/features/rules/queries'
import { BILLED_MONTH_LABELS, REVIEW_MODE_LABELS, formatHour, type Rule } from '@/features/rules/types'
import { ApiError } from '@/lib/api'
import { API_ERROR_CODES } from '@/lib/errors'
import { formatARS } from '@/lib/money'

function Setting({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="wrap-break-word">{children}</dd>
    </div>
  )
}

function RuleSettingsCard({ rule }: { rule: Rule }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="section-title">
          <Settings2 aria-hidden="true" />
          Configuración
        </CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <Setting label="Descripción">{rule.descriptionTemplate}</Setting>
          <Setting label="Mes que factura">{BILLED_MONTH_LABELS[rule.billedMonth]}</Setting>
          <Setting label="Día de emisión">{rule.emitDay}</Setting>
          <Setting label="Hora">{formatHour(rule.emitHour)}</Setting>
          <Setting label="Vence a los">{rule.dueDays} días</Setting>
          <Setting label="Revisión">{REVIEW_MODE_LABELS[rule.reviewMode]}</Setting>
          {rule.reviewMode !== 'auto' && <Setting label="Aviso previo">{rule.reviewHours} horas antes</Setting>}
        </dl>
      </CardContent>
    </Card>
  )
}

function RuleInvoices({ ruleId }: { ruleId: string }) {
  const navigate = useNavigate()
  const invoices = useInvoices({ status: 'all', kind: 'all', page: 1, ruleId })

  function renderList() {
    if (invoices.isPending) return <ListSkeleton rows={3} />
    if (invoices.isError) return <ErrorState error={invoices.error} onRetry={() => void invoices.refetch()} />
    if (invoices.data.items.length === 0) return <EmptyState title="Esta regla todavía no generó facturas." />
    return (
      <InvoicesTable
        invoices={invoices.data.items}
        page={1}
        pageCount={1}
        onPageChange={() => undefined}
        onOpen={(invoice) => void navigate(`/app/invoices/${encodeURIComponent(invoice.id)}`)}
      />
    )
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="section-title font-semibold">Facturas de esta regla</h2>
      {renderList()}
    </section>
  )
}

function RuleView({ id }: { id: string }) {
  const rule = useRule(id)

  if (rule.isPending) return <ListSkeleton />
  if (!rule.data) {
    if (rule.error instanceof ApiError && rule.error.code === API_ERROR_CODES.NOT_FOUND) {
      return (
        <Alert>
          <AlertDescription className="flex flex-col items-start gap-3">
            No encontramos esta regla.
            <Button variant="outline" size="sm" asChild>
              <Link to="/app/rules">Volver a recurrentes</Link>
            </Button>
          </AlertDescription>
        </Alert>
      )
    }
    return <ErrorState error={rule.error} onRetry={() => void rule.refetch()} />
  }

  const data = rule.data

  return (
    <>
      <PageHeader
        title={data.clientName}
        description={formatARS(data.amountCents)}
        badge={<RuleStatusBadge active={data.active} />}
        actions={<RuleActions rule={data} />}
      />
      {data.clientArchived && (
        <Alert>
          <AlertDescription>El cliente está archivado: la regla se va a pausar en la próxima emisión.</AlertDescription>
        </Alert>
      )}
      <div className="grid items-start gap-5 md:grid-cols-2">
        <RulePreview next={data.next} />
        <RuleSettingsCard rule={data} />
      </div>
      <RuleInvoices ruleId={data.id} />
    </>
  )
}

export function RuleDetailPage() {
  const { id = '' } = useParams()
  return <RuleView key={id} id={id} />
}
