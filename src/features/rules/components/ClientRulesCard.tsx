import { Plus, Repeat } from 'lucide-react'
import { Link } from 'react-router'
import { ErrorState } from '@/components/app/ErrorState'
import { ListSkeleton } from '@/components/app/ListSkeleton'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { RuleStatusBadge } from '@/features/rules/components/RuleStatusBadge'
import { useRules } from '@/features/rules/queries'
import { rulePath } from '@/features/rules/types'
import { formatDateTime } from '@/lib/date'
import { formatARS } from '@/lib/money'

const VISIBLE_RULES = 5

export function ClientRulesCard({ clientId, archived }: { clientId: string; archived: boolean }) {
  const rules = useRules({ clientId, status: 'all', page: 1 })

  function renderRules() {
    if (rules.isPending) return <ListSkeleton rows={2} />
    if (rules.isError) return <ErrorState error={rules.error} onRetry={() => void rules.refetch()} />
    if (rules.data.items.length === 0) {
      return <p className="text-sm text-muted-foreground">Este cliente no tiene facturas recurrentes.</p>
    }
    return (
      <ul className="flex flex-col divide-y">
        {rules.data.items.slice(0, VISIBLE_RULES).map((rule) => (
          <li key={rule.id}>
            <Link
              to={rulePath(rule.id)}
              className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm hover:underline"
            >
              <span className="font-medium tabular-nums">{formatARS(rule.amountCents)}</span>
              {rule.next ? (
                <span>Próxima emisión: {formatDateTime(rule.next.emitAt)}</span>
              ) : (
                <RuleStatusBadge active={rule.active} />
              )}
            </Link>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="section-title">
          <Repeat aria-hidden="true" />
          Facturas recurrentes
        </CardTitle>
        {!archived && (
          <CardAction>
            <Button variant="outline" size="sm" asChild>
              <Link to={`/app/rules/new?${new URLSearchParams({ clientId }).toString()}`}>
                <Plus aria-hidden="true" />
                Nueva regla
              </Link>
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>{renderRules()}</CardContent>
    </Card>
  )
}
