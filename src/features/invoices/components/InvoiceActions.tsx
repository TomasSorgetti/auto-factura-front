import { Check, FileMinus, FileText, Mail, Pause, Pencil, Send, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/app/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { InvoicePdfSheet } from '@/features/invoices/components/InvoicePdfSheet'
import {
  useApproveInvoice,
  useCreateCreditNote,
  useDeleteInvoice,
  useEmitInvoice,
  useHoldInvoice,
  useSendInvoice,
} from '@/features/invoices/queries'
import { INVOICE_KIND_LABELS, type InvoiceDetail } from '@/features/invoices/types'
import { useSettings } from '@/features/settings/queries'
import { ApiError } from '@/lib/api'
import { formatDateTime } from '@/lib/date'
import { API_ERROR_CODES, getErrorMessage } from '@/lib/errors'
import { formatARS } from '@/lib/money'

type Confirmation = 'approve' | 'hold' | 'emit' | 'send' | 'creditNote' | 'delete'

function emitErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.code === API_ERROR_CODES.VALIDATION_FAILED && error.fields.dueDate) {
    return 'El vencimiento ya pasó. Editá el borrador y elegí una fecha desde hoy.'
  }
  return getErrorMessage(error)
}

export function InvoiceActions({ detail }: { detail: InvoiceDetail }) {
  const navigate = useNavigate()
  const settings = useSettings()
  const emit = useEmitInvoice(detail.id)
  const approve = useApproveInvoice(detail.id)
  const hold = useHoldInvoice(detail.id)
  const send = useSendInvoice(detail.id)
  const creditNote = useCreateCreditNote(detail.id)
  const remove = useDeleteInvoice(detail.id)
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)
  const [pdfOpen, setPdfOpen] = useState(false)

  const { capabilities } = detail
  const emitEnv = settings.data?.arcaEnv ?? detail.env
  const isRetry = detail.status === 'error' && detail.number !== null
  const isRuleDraft = detail.status === 'draft' && detail.ruleId !== null
  const emitLabel = isRuleDraft ? 'Emitir ahora' : 'Emitir'

  function close() {
    setConfirmation(null)
  }

  function onOpenChange(open: boolean) {
    if (!open) close()
  }

  function showError(error: unknown) {
    toast.error(getErrorMessage(error))
  }

  return (
    <div className="flex flex-wrap items-center gap-2 md:justify-end">
      {capabilities.canEdit && (
        <Button variant="outline" asChild>
          <Link to={`/app/invoices/${encodeURIComponent(detail.id)}/edit`}>
            <Pencil aria-hidden="true" />
            Editar
          </Link>
        </Button>
      )}
      {capabilities.canApprove && (
        <Button onClick={() => setConfirmation('approve')}>
          <Check aria-hidden="true" />
          Aprobar
        </Button>
      )}
      {capabilities.canHold && (
        <Button variant="outline" onClick={() => setConfirmation('hold')}>
          <Pause aria-hidden="true" />
          Frenar
        </Button>
      )}
      {capabilities.canEmit && (
        <Button variant={capabilities.canApprove ? 'outline' : 'default'} onClick={() => setConfirmation('emit')}>
          <Send aria-hidden="true" />
          {isRetry ? 'Reintentar emisión' : emitLabel}
        </Button>
      )}
      <Button variant="outline" onClick={() => setPdfOpen(true)}>
        <FileText aria-hidden="true" />
        {detail.cae ? 'Ver PDF' : 'Vista previa'}
      </Button>
      {capabilities.canSend && (
        <Button variant="outline" onClick={() => setConfirmation('send')}>
          <Mail aria-hidden="true" />
          {detail.status === 'sent' ? 'Reenviar' : 'Enviar por mail'}
        </Button>
      )}
      {capabilities.canCreditNote && (
        <Button variant="outline" onClick={() => setConfirmation('creditNote')}>
          <FileMinus aria-hidden="true" />
          Nota de crédito
        </Button>
      )}
      {capabilities.canDelete && (
        <Button
          variant="ghost"
          className="text-destructive hover:text-destructive"
          onClick={() => setConfirmation('delete')}
        >
          <Trash2 aria-hidden="true" />
          Eliminar
        </Button>
      )}
      <InvoicePdfSheet detail={detail} open={pdfOpen} onOpenChange={setPdfOpen} />
      {detail.emitAt && (
        <ConfirmDialog
          open={confirmation === 'approve'}
          onOpenChange={onOpenChange}
          title="¿Aprobar la factura?"
          description={`Se emite sola el ${formatDateTime(detail.emitAt)} por ${formatARS(detail.totalCents)}. Podés frenarla hasta ese momento.`}
          confirmLabel="Aprobar"
          pending={approve.isPending}
          onConfirm={() => approve.mutate(undefined, { onSuccess: close, onError: showError })}
        />
      )}
      <ConfirmDialog
        open={confirmation === 'hold'}
        onOpenChange={onOpenChange}
        title="¿Frenar la emisión?"
        description="Queda en borrador hasta que la apruebes o la emitas."
        confirmLabel="Frenar"
        pending={hold.isPending}
        onConfirm={() => hold.mutate(undefined, { onSuccess: close, onError: showError })}
      />
      <ConfirmDialog
        open={confirmation === 'emit'}
        onOpenChange={onOpenChange}
        title={`¿Emitir ${INVOICE_KIND_LABELS[detail.kind]}?`}
        description={
          emitEnv === 'homologation'
            ? 'Se pide el CAE a ARCA en homologación. Es una prueba sin validez fiscal.'
            : 'Se pide el CAE a ARCA. Una vez emitida no se puede editar ni borrar: solo se anula con una nota de crédito.'
        }
        confirmLabel="Emitir"
        pending={emit.isPending}
        onConfirm={() =>
          emit.mutate(undefined, { onSuccess: close, onError: (error) => toast.error(emitErrorMessage(error)) })
        }
      />
      <ConfirmDialog
        open={confirmation === 'send'}
        onOpenChange={onOpenChange}
        title="¿Enviar por mail?"
        description={
          detail.env === 'homologation'
            ? 'Se envía a tu email de administrador, marcado como prueba.'
            : 'Se envía a los contactos destinatarios del cliente, con el PDF adjunto.'
        }
        confirmLabel="Enviar"
        pending={send.isPending}
        onConfirm={() => send.mutate(undefined, { onSuccess: close, onError: showError })}
      />
      <ConfirmDialog
        open={confirmation === 'creditNote'}
        onOpenChange={onOpenChange}
        title="¿Crear una nota de crédito?"
        description={`Se crea un borrador por el saldo de ${formatARS(detail.remainingCents)}. Lo podés editar antes de emitir.`}
        confirmLabel="Crear borrador"
        pending={creditNote.isPending}
        onConfirm={() =>
          creditNote.mutate(undefined, {
            onSuccess: (note) => {
              close()
              void navigate(`/app/invoices/${encodeURIComponent(note.id)}/edit`)
            },
            onError: showError,
          })
        }
      />
      <ConfirmDialog
        open={confirmation === 'delete'}
        onOpenChange={onOpenChange}
        title="¿Eliminar el borrador?"
        description="Se borra el borrador. No se puede deshacer."
        confirmLabel="Eliminar"
        destructive
        pending={remove.isPending}
        onConfirm={() => remove.mutate(undefined, { onError: showError })}
      />
    </div>
  )
}
