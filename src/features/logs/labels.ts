import type {
  ActorType,
  AuditAreaFilter,
  EmailLog,
  EmailStatus,
  EmailStatusFilter,
  JobState,
  JobStateFilter,
} from '@/features/logs/types'

type BadgeVariant = 'secondary' | 'success' | 'destructive' | 'outline'

export type FilterOption<T extends string> = { value: T; label: string }

export const JOB_FILTER_OPTIONS: FilterOption<JobStateFilter>[] = [
  { value: 'all', label: 'Todas las tareas' },
  { value: 'active', label: 'Pendientes' },
  { value: 'failed', label: 'Con fallas' },
  { value: 'completed', label: 'Listas' },
]

export const EMAIL_FILTER_OPTIONS: FilterOption<EmailStatusFilter>[] = [
  { value: 'all', label: 'Todos los estados' },
  { value: 'pending', label: 'Pendientes' },
  { value: 'sent', label: 'Enviados' },
  { value: 'failed', label: 'Fallidos' },
]

export const AUDIT_FILTER_OPTIONS: FilterOption<AuditAreaFilter>[] = [
  { value: 'all', label: 'Toda la actividad' },
  { value: 'auth', label: 'Ingresos y seguridad' },
  { value: 'settings', label: 'Configuración' },
  { value: 'client', label: 'Clientes' },
  { value: 'invoice', label: 'Facturas' },
  { value: 'rule', label: 'Recurrentes' },
  { value: 'job', label: 'Tareas' },
]

const JOB_KIND_LABELS: Record<string, string> = {
  'invoice.generate': 'Crear borrador',
  'invoice.auto_emit': 'Emisión programada',
  'invoice.emit': 'Pedir CAE',
  'invoice.render_pdf': 'Generar PDF',
  'email.send': 'Enviar mail',
  'arca.check': 'Probar conexión',
  'billing.tick': 'Revisar reglas',
  'auth.prune_tokens': 'Limpiar sesiones',
}

export const JOB_STATES: Record<JobState, { label: string; variant: BadgeVariant }> = {
  available: { label: 'En cola', variant: 'outline' },
  pending: { label: 'En cola', variant: 'outline' },
  scheduled: { label: 'En cola', variant: 'outline' },
  running: { label: 'En curso', variant: 'secondary' },
  retryable: { label: 'Reintentando', variant: 'secondary' },
  completed: { label: 'Lista', variant: 'success' },
  cancelled: { label: 'Falló', variant: 'destructive' },
  discarded: { label: 'Falló', variant: 'destructive' },
}

export const EMAIL_KIND_LABELS: Record<EmailLog['kind'], string> = {
  device_alert: 'Aviso de dispositivo',
  invoice: 'Factura',
  billing_notice: 'Aviso de facturación',
}

export const EMAIL_STATES: Record<EmailStatus, { label: string; variant: BadgeVariant }> = {
  pending: { label: 'Pendiente', variant: 'secondary' },
  sent: { label: 'Enviado', variant: 'success' },
  failed: { label: 'Falló', variant: 'destructive' },
}

export const ACTOR_LABELS: Record<ActorType, string> = {
  admin: 'Vos',
  system: 'Sistema',
  portal: 'Portal',
  cli: 'Consola',
  anonymous: 'Anónimo',
}

const ACTION_LABELS: Record<string, string> = {
  'auth.login_succeeded': 'Ingreso correcto',
  'auth.login_failed': 'Ingreso fallido',
  'auth.new_device': 'Ingreso desde un dispositivo nuevo',
  'auth.logout': 'Cierre de sesión',
  'auth.refresh_replay': 'Se reusó una sesión vencida',
  'auth.totp_enrolled': 'Se configuró el autenticador',
  'auth.recovery_code_used': 'Se usó un código de recuperación',
  'auth.user_created': 'Se creó el usuario',
  'auth.password_reset': 'Se cambió la contraseña',
  'auth.totp_reset': 'Se reinició el autenticador',
  'auth.sessions_revoked': 'Se cerraron las sesiones',
  'settings.updated': 'Se cambió la configuración',
  'settings.arca_env_changed': 'Se cambió el entorno de ARCA',
  'settings.arca_certificate_uploaded': 'Se subió el certificado de ARCA',
  'settings.arca_check_requested': 'Se pidió probar la conexión con ARCA',
  'client.created': 'Se creó un cliente',
  'client.updated': 'Se editó un cliente',
  'client.archived': 'Se archivó un cliente',
  'client.unarchived': 'Se desarchivó un cliente',
  'client.deleted': 'Se eliminó un cliente',
  'client.contact_created': 'Se agregó un contacto',
  'client.contact_updated': 'Se editó un contacto',
  'client.contact_deleted': 'Se borró un contacto',
  'invoice.created': 'Se creó un comprobante',
  'invoice.updated': 'Se editó un comprobante',
  'invoice.deleted': 'Se borró un comprobante',
  'invoice.emit_requested': 'Se pidió la emisión',
  'invoice.send_requested': 'Se pidió el envío',
  'invoice.issued': 'Se emitió un comprobante',
  'invoice.emit_failed': 'Falló la emisión',
  'invoice.voided': 'Se anuló una factura',
  'invoice.sent': 'Se envió un comprobante',
  'invoice.send_skipped': 'No se envió el comprobante',
  'invoice.approved': 'Se aprobó una factura',
  'invoice.held': 'Se frenó una factura',
  'rule.created': 'Se creó una regla',
  'rule.updated': 'Se editó una regla',
  'rule.paused': 'Se pausó una regla',
  'rule.activated': 'Se activó una regla',
  'rule.deleted': 'Se eliminó una regla',
  'job.retried': 'Se reintentó una tarea',
}

function labelFor(labels: Record<string, string>, key: string): string {
  return Object.hasOwn(labels, key) ? labels[key] : key
}

export function jobKindLabel(kind: string): string {
  return labelFor(JOB_KIND_LABELS, kind)
}

export function actionLabel(action: string): string {
  return labelFor(ACTION_LABELS, action)
}
