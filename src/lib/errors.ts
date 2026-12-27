import { ApiError } from '@/lib/api'

export const API_ERROR_CODES = {
  INVALID_JSON: 'INVALID_JSON',
  UNAUTHENTICATED: 'UNAUTHENTICATED',
  FORBIDDEN: 'FORBIDDEN',
  CROSS_ORIGIN_REQUEST: 'CROSS_ORIGIN_REQUEST',
  NOT_FOUND: 'NOT_FOUND',
  METHOD_NOT_ALLOWED: 'METHOD_NOT_ALLOWED',
  PAYLOAD_TOO_LARGE: 'PAYLOAD_TOO_LARGE',
  UNSUPPORTED_MEDIA_TYPE: 'UNSUPPORTED_MEDIA_TYPE',
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  INTERNAL: 'INTERNAL',
  REQUEST_TIMEOUT: 'REQUEST_TIMEOUT',
  SERVICE_NOT_READY: 'SERVICE_NOT_READY',
  NETWORK_ERROR: 'NETWORK_ERROR',
  INVALID_RESPONSE: 'INVALID_RESPONSE',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  SESSION_INVALID: 'SESSION_INVALID',
  LOGIN_CHALLENGE_INVALID: 'LOGIN_CHALLENGE_INVALID',
  INVALID_TOTP_CODE: 'INVALID_TOTP_CODE',
  INVALID_RECOVERY_CODE: 'INVALID_RECOVERY_CODE',
  TOO_MANY_ATTEMPTS: 'TOO_MANY_ATTEMPTS',
  TOTP_ALREADY_ENABLED: 'TOTP_ALREADY_ENABLED',
  TOTP_NOT_ENABLED: 'TOTP_NOT_ENABLED',
  CLIENT_CUIT_TAKEN: 'CLIENT_CUIT_TAKEN',
  CLIENT_ARCHIVED: 'CLIENT_ARCHIVED',
  CONTACT_EMAIL_TAKEN: 'CONTACT_EMAIL_TAKEN',
  CONTACT_LIMIT_REACHED: 'CONTACT_LIMIT_REACHED',
  SETTINGS_NOT_CONFIGURED: 'SETTINGS_NOT_CONFIGURED',
  ARCA_CERTIFICATE_MISSING: 'ARCA_CERTIFICATE_MISSING',
  ARCA_CERTIFICATE_EXPIRED: 'ARCA_CERTIFICATE_EXPIRED',
  ARCA_ENV_NOT_SUPPORTED: 'ARCA_ENV_NOT_SUPPORTED',
  INVOICE_NOT_EDITABLE: 'INVOICE_NOT_EDITABLE',
  INVOICE_NOT_EMITTABLE: 'INVOICE_NOT_EMITTABLE',
  INVOICE_NOT_ISSUED: 'INVOICE_NOT_ISSUED',
  INVOICE_FULLY_CREDITED: 'INVOICE_FULLY_CREDITED',
  CREDIT_NOTE_EXCEEDS_BALANCE: 'CREDIT_NOTE_EXCEEDS_BALANCE',
  CREDIT_NOTE_ENV_MISMATCH: 'CREDIT_NOTE_ENV_MISMATCH',
  CREDIT_NOTE_ISSUER_MISMATCH: 'CREDIT_NOTE_ISSUER_MISMATCH',
  INVOICE_NO_RECIPIENTS: 'INVOICE_NO_RECIPIENTS',
  INVOICE_STALE_STATE: 'INVOICE_STALE_STATE',
  CLIENT_IN_USE: 'CLIENT_IN_USE',
} as const

export type ApiErrorCode = (typeof API_ERROR_CODES)[keyof typeof API_ERROR_CODES]

export const ERROR_MESSAGES: Record<ApiErrorCode, string> = {
  INVALID_JSON: 'La solicitud no es válida.',
  UNAUTHENTICATED: 'Tu sesión venció. Volvé a ingresar.',
  FORBIDDEN: 'No tenés permiso para hacer esto.',
  CROSS_ORIGIN_REQUEST: 'La solicitud se bloqueó por seguridad. Recargá la página.',
  NOT_FOUND: 'No encontramos lo que buscás.',
  METHOD_NOT_ALLOWED: 'Esta operación no está permitida.',
  PAYLOAD_TOO_LARGE: 'El contenido es demasiado grande.',
  UNSUPPORTED_MEDIA_TYPE: 'El formato de la solicitud no es válido.',
  VALIDATION_FAILED: 'Revisá los datos marcados.',
  INTERNAL: 'Algo salió mal. Probá de nuevo en un rato.',
  REQUEST_TIMEOUT: 'El servidor tardó demasiado. Probá de nuevo.',
  SERVICE_NOT_READY: 'El servicio no está disponible en este momento.',
  NETWORK_ERROR: 'No pudimos conectarnos con el servidor. Revisá tu conexión.',
  INVALID_RESPONSE: 'El servidor respondió algo inesperado.',
  INVALID_CREDENTIALS: 'El email o la contraseña no son correctos.',
  SESSION_INVALID: 'Tu sesión venció. Volvé a ingresar.',
  LOGIN_CHALLENGE_INVALID: 'El ingreso venció. Volvé a poner tu email y contraseña.',
  INVALID_TOTP_CODE: 'El código no es válido. Probá con el siguiente que muestre la app.',
  INVALID_RECOVERY_CODE: 'El código de recuperación no es válido o ya se usó.',
  TOO_MANY_ATTEMPTS: 'Demasiados intentos. Esperá unos minutos y probá de nuevo.',
  TOTP_ALREADY_ENABLED: 'El autenticador ya está configurado. Ingresá con tu código.',
  TOTP_NOT_ENABLED: 'Todavía no configuraste el autenticador.',
  CLIENT_CUIT_TAKEN: 'Ya hay un cliente con ese CUIT. Si está archivado, desarchivalo.',
  CLIENT_ARCHIVED: 'El cliente está archivado. Desarchivalo para editarlo.',
  CONTACT_EMAIL_TAKEN: 'Ese email ya está cargado en este cliente.',
  CONTACT_LIMIT_REACHED: 'Llegaste al máximo de 20 contactos para este cliente.',
  SETTINGS_NOT_CONFIGURED: 'Primero cargá tus datos fiscales.',
  ARCA_CERTIFICATE_MISSING: 'Falta subir el certificado de ARCA.',
  ARCA_CERTIFICATE_EXPIRED: 'El certificado de ARCA venció. Generá uno nuevo y subilo.',
  ARCA_ENV_NOT_SUPPORTED: 'Por ahora solo se puede usar un certificado de homologación.',
  INVOICE_NOT_EDITABLE: 'Esta factura ya no se puede editar.',
  INVOICE_NOT_EMITTABLE: 'Esta factura no se puede emitir en su estado actual.',
  INVOICE_NOT_ISSUED: 'La factura todavía no está emitida.',
  INVOICE_FULLY_CREDITED: 'La factura ya está cancelada por completo con notas de crédito.',
  CREDIT_NOTE_EXCEEDS_BALANCE: 'La nota de crédito supera el saldo de la factura. Bajá el importe.',
  CREDIT_NOTE_ENV_MISMATCH: 'La factura es de otro entorno de ARCA.',
  CREDIT_NOTE_ISSUER_MISMATCH: 'La factura es de otro CUIT emisor.',
  INVOICE_NO_RECIPIENTS: 'El cliente no tiene un contacto destinatario. Agregalo en su ficha.',
  INVOICE_STALE_STATE: 'La factura cambió mientras la editabas. Recargá y probá de nuevo.',
  CLIENT_IN_USE: 'El cliente tiene facturas: no se puede eliminar. Podés archivarlo.',
}

function isApiErrorCode(code: string): code is ApiErrorCode {
  return Object.hasOwn(ERROR_MESSAGES, code)
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError && isApiErrorCode(error.code)) {
    return ERROR_MESSAGES[error.code]
  }
  return ERROR_MESSAGES.INTERNAL
}
