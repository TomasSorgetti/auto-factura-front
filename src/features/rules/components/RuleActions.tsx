import { FilePlus, Pause, Pencil, Play, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/app/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { useActivateRule, useDeleteRule, usePauseRule, useRunRule } from '@/features/rules/queries'
import { rulePath, type Rule } from '@/features/rules/types'
import { ApiError } from '@/lib/api'
import { formatDateTime, formatMonth } from '@/lib/date'
import { API_ERROR_CODES, getErrorMessage } from '@/lib/errors'

type Confirmation = 'run' | 'pause' | 'delete'

function ruleErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === API_ERROR_CODES.CLIENT_ARCHIVED) {
      return 'El cliente está archivado. Desarchivalo para usar la regla.'
    }
    if (error.code === API_ERROR_CODES.INVOICE_STALE_STATE) {
      return 'La regla cambió mientras creábamos el borrador. Recargá y probá de nuevo.'
    }
  }
  return getErrorMessage(error)
}

export function RuleActions({ rule }: { rule: Rule }) {
  const navigate = useNavigate()
  const run = useRunRule(rule.id)
  const pause = usePauseRule(rule.id)
  const activate = useActivateRule(rule.id)
  const remove = useDeleteRule(rule.id)
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)

  function close() {
    setConfirmation(null)
  }

  function onOpenChange(open: boolean) {
    if (!open) close()
  }

  function fail(error: unknown) {
    close()
    toast.error(ruleErrorMessage(error))
  }

  return (
    <div className="flex flex-wrap items-center gap-2 md:justify-end">
      <Button variant="outline" asChild>
        <Link to={`${rulePath(rule.id)}/edit`}>
          <Pencil aria-hidden="true" />
          Editar
        </Link>
      </Button>
      {rule.active && rule.next && (
        <Button onClick={() => setConfirmation('run')}>
          <FilePlus aria-hidden="true" />
          Crear borrador ahora
        </Button>
      )}
      {rule.active ? (
        <Button variant="outline" onClick={() => setConfirmation('pause')}>
          <Pause aria-hidden="true" />
          Pausar
        </Button>
      ) : (
        <Button variant="outline" disabled={activate.isPending} onClick={() => activate.mutate(undefined, { onError: fail })}>
          <Play aria-hidden="true" />
          Activar
        </Button>
      )}
      <Button
        variant="ghost"
        className="text-destructive hover:text-destructive"
        onClick={() => setConfirmation('delete')}
      >
        <Trash2 aria-hidden="true" />
        Eliminar
      </Button>
      {rule.next && (
        <ConfirmDialog
          open={confirmation === 'run'}
          onOpenChange={onOpenChange}
          title="¿Crear el borrador ahora?"
          description={`Adelanta el borrador de ${formatMonth(rule.next.serviceFrom)}. Se emite igual el ${formatDateTime(rule.next.emitAt)}.`}
          confirmLabel="Crear borrador"
          pending={run.isPending}
          onConfirm={() =>
            run.mutate(undefined, {
              onSuccess: ({ invoiceId }) => void navigate(`/app/invoices/${encodeURIComponent(invoiceId)}`),
              onError: fail,
            })
          }
        />
      )}
      <ConfirmDialog
        open={confirmation === 'pause'}
        onOpenChange={onOpenChange}
        title="¿Pausar la regla?"
        description="No se crean más borradores. Los que ya están no cambian."
        confirmLabel="Pausar"
        pending={pause.isPending}
        onConfirm={() => pause.mutate(undefined, { onSuccess: close, onError: fail })}
      />
      <ConfirmDialog
        open={confirmation === 'delete'}
        onOpenChange={onOpenChange}
        title="¿Eliminar la regla?"
        description="Se borra la regla. No se puede deshacer."
        confirmLabel="Eliminar"
        destructive
        pending={remove.isPending}
        onConfirm={() => remove.mutate(undefined, { onError: fail })}
      />
    </div>
  )
}
