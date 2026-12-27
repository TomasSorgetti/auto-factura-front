import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import type { CertificateInput } from '@/features/settings/types'
import { ApiError } from '@/lib/api'
import { API_ERROR_CODES, getErrorMessage } from '@/lib/errors'

const MAX_FILE_BYTES = 16 * 1024

type CertificateFormValues = {
  certificate: FileList
  privateKey: FileList
}

const CERTIFICATE_MESSAGES: Record<string, string> = {
  'invalid certificate': 'No es un certificado válido (PEM).',
  expired: 'El certificado está vencido.',
  'not yet valid': 'El certificado todavía no es válido. Revisá su fecha de inicio y probá más tarde.',
  'cuit does not match fiscal settings': 'El certificado es de otro CUIT que el de tus datos fiscales.',
}

const PRIVATE_KEY_MESSAGES: Record<string, string> = {
  'encrypted keys are not supported': 'La clave tiene contraseña. Exportala sin contraseña.',
  'does not match the certificate': 'La clave no corresponde a este certificado.',
}

function fileError(file: File | undefined): string | null {
  if (!file) return 'Elegí el archivo.'
  if (file.size > MAX_FILE_BYTES) return 'El archivo es demasiado grande.'
  return null
}

type CertificateFormProps = {
  onSubmit: (input: CertificateInput) => Promise<void>
  pending: boolean
}

export function CertificateForm({ onSubmit, pending }: CertificateFormProps) {
  const [alertMessage, setAlertMessage] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CertificateFormValues>()

  const submit = handleSubmit(async (values) => {
    setAlertMessage(null)
    const certificate = values.certificate[0]
    const privateKey = values.privateKey[0]
    const certificateError = fileError(certificate)
    const privateKeyError = fileError(privateKey)
    if (certificateError) setError('certificate', { message: certificateError })
    if (privateKeyError) setError('privateKey', { message: privateKeyError })
    if (!certificate || !privateKey || certificateError || privateKeyError) return
    try {
      await onSubmit({ certificatePem: await certificate.text(), privateKeyPem: await privateKey.text() })
    } catch (error) {
      if (error instanceof ApiError && error.code === API_ERROR_CODES.VALIDATION_FAILED) {
        const { certificatePem, privateKeyPem } = error.fields
        if (certificatePem) {
          setError('certificate', { message: CERTIFICATE_MESSAGES[certificatePem] ?? 'Revisá el certificado.' })
        }
        if (privateKeyPem) {
          setError('privateKey', {
            message: PRIVATE_KEY_MESSAGES[privateKeyPem] ?? 'No es una clave privada válida (PEM).',
          })
        }
      } else {
        setAlertMessage(getErrorMessage(error))
      }
    }
  })

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="flex min-w-0 flex-col gap-6">
      {alertMessage && (
        <Alert variant="destructive">
          <AlertDescription>{alertMessage}</AlertDescription>
        </Alert>
      )}
      <FieldGroup>
        <Field data-invalid={errors.certificate ? true : undefined}>
          <FieldLabel htmlFor="certificate">Certificado (.crt o .pem)</FieldLabel>
          <Input
            id="certificate"
            type="file"
            accept=".crt,.pem,.cer"
            aria-invalid={errors.certificate ? true : undefined}
            {...register('certificate')}
          />
          <FieldError errors={[errors.certificate]} />
        </Field>
        <Field data-invalid={errors.privateKey ? true : undefined}>
          <FieldLabel htmlFor="privateKey">Clave privada (.key)</FieldLabel>
          <Input
            id="privateKey"
            type="file"
            accept=".key,.pem"
            aria-invalid={errors.privateKey ? true : undefined}
            {...register('privateKey')}
          />
          <FieldError errors={[errors.privateKey]} />
        </Field>
        <FieldDescription>
          Los generás en ARCA con el servicio WSASS (homologación). La clave no puede tener contraseña. Se guardan
          cifrados.
        </FieldDescription>
      </FieldGroup>
      <div>
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          Guardar certificado
        </Button>
      </div>
    </form>
  )
}
