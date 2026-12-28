import { Plus } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { EmptyState } from '@/components/app/EmptyState'
import { ErrorState } from '@/components/app/ErrorState'
import { ListSkeleton } from '@/components/app/ListSkeleton'
import { PageHeader } from '@/components/app/PageHeader'
import { Button } from '@/components/ui/button'
import { RULES_PAGE_SIZE } from '@/features/rules/api'
import { RulesTable } from '@/features/rules/components/RulesTable'
import { useRules } from '@/features/rules/queries'
import { rulePath, type RuleStatusFilter } from '@/features/rules/types'

const STATUS_OPTIONS: { value: RuleStatusFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'active', label: 'Activas' },
  { value: 'paused', label: 'Pausadas' },
]

function parseStatus(value: string | null): RuleStatusFilter {
  return STATUS_OPTIONS.find((option) => option.value === value)?.value ?? 'all'
}

function parsePage(value: string | null): number {
  const page = Number(value)
  return Number.isInteger(page) && page >= 1 ? page : 1
}

export function RulesPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const status = parseStatus(searchParams.get('status'))
  const page = parsePage(searchParams.get('page'))
  const rules = useRules({ status, page })

  function changeStatus(next: RuleStatusFilter) {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev)
      if (next === 'all') params.delete('status')
      else params.set('status', next)
      params.delete('page')
      return params
    })
  }

  function changePage(next: number) {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev)
      if (next <= 1) params.delete('page')
      else params.set('page', String(next))
      return params
    })
  }

  const newRuleButton = (
    <Button asChild>
      <Link to="/app/rules/new">
        <Plus aria-hidden="true" />
        Nueva regla
      </Link>
    </Button>
  )
  const pageCount = rules.data ? Math.max(1, Math.ceil(rules.data.total / RULES_PAGE_SIZE)) : 1

  function renderList() {
    if (rules.isPending) return <ListSkeleton />
    if (rules.isError) return <ErrorState error={rules.error} onRetry={() => void rules.refetch()} />
    if (rules.data.items.length === 0) {
      return status === 'all' ? (
        <EmptyState title="Todavía no tenés facturas recurrentes." action={newRuleButton} />
      ) : (
        <EmptyState title="No hay reglas con este filtro." />
      )
    }
    return (
      <RulesTable
        rules={rules.data.items}
        page={page}
        pageCount={pageCount}
        onPageChange={changePage}
        onOpen={(rule) => void navigate(rulePath(rule.id))}
      />
    )
  }

  return (
    <>
      <PageHeader title="Recurrentes" description="Facturas que se repiten todos los meses" actions={newRuleButton} />
      <section className="flex flex-col gap-4" aria-label="Listado de reglas">
        <div className="status-options self-start" role="group" aria-label="Estado de la regla">
          {STATUS_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={status === option.value}
              onClick={() => changeStatus(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
        {renderList()}
      </section>
    </>
  )
}
