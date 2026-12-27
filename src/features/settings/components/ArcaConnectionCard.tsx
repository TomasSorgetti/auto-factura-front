import { Loader2, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { FormDialog } from '@/components/app/FormDialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { CertificateForm } from '@/features/settings/components/CertificateForm'
import { useRequestArcaCheck, useUploadCertificate } from '@/features/settings/queries'
import type {
  ArcaCertificate,
  ArcaCheck,
  ArcaCheckError,
  ArcaSettings,
  CertificateInput,
  PointOfSaleState,
} from '@/features/settings/types'
import { formatCUIT } from '@/lib/cuit'
import { formatDateTime, formatInstantDate } from '@/lib/date'
import { getErrorMessage } from '@/lib/errors'

const EXPIRY_WARNING_MS = 30 * 24 * 60 * 60 * 1000

const POINT_OF_SALE_LABELS: Record<PointOfSaleState, string> = {
  enabled: 'Punto de venta habilitado para CAE.',
  blocked: 'El punto de venta está bloqueado o dado de baja en ARCA.',
  not_listed: 'El punto de venta no figura en ARCA. Revisá el número en tus datos fiscales.',
  unverified: 'ARCA no informa puntos de venta en homologación; se usa el de tus datos fiscales.',
}

const CHECK_ERROR_MESSAGES: Record<ArcaCheckError, string> = {
  SETTINGS_NOT_CONFIGURED: 'Primero cargá tus datos fiscales.',
  CERTIFICATE_MISSING: 'Falta subir el certificado.',
  CERTIFICATE_EXPIRED: 'El certificado venció.',
  ARCA_AUTH_FAILED: 'ARCA rechazó el certificado. Revisá que esté asociado al servicio de facturación (wsfe).',
  ARCA_TICKET_PENDING: 'ARCA tiene una sesión abierta con este certificado. Probá de nuevo en un rato.',
  ARCA_UNAVAILABLE: 'ARCA no respondió. Probá de nuevo en unos minutos.',
  ARCA_ERROR: 'Algo falló al hablar con ARCA.',
}

function CertificateSummary({ certificate }: { certificate: ArcaCertificate }) {
  const [now] = useState(() => Date.now())
  const expiresSoon = new Date(certificate.notAfter).getTime() - now < EXPIRY_WARNING_MS

  return (
    <div className="flex flex-col gap-1">
      <p className="tabular-nums">CUIT {formatCUIT(certificate.cuit)}</p>
      <p className="flex flex-wrap items-center gap-2">
        Vence el {formatInstantDate(certificate.notAfter)}
        {expiresSoon && <Badge variant="destructive">Vence pronto</Badge>}
      </p>
    </div>
  )
}

function LastCheck({ check }: { check: ArcaCheck }) {
  switch (check.status) {
    case 'pending':
      return <p className="text-muted-foreground">Probando la conexión…</p>
    case 'ok': {
      const { result, finishedAt } = check
      return (
        <div className="flex flex-col gap-1">
          <p className="font-medium">Conexión correcta</p>
          {result?.servers && (
            <p className="break-words">
              Servidores de ARCA: {result.servers.app} / {result.servers.db} / {result.servers.auth}
            </p>
          )}
          {result && <p>{POINT_OF_SALE_LABELS[result.pointOfSale]}</p>}
          {result?.lastInvoiceNumber !== undefined && result.lastCreditNoteNumber !== undefined && (
            <p className="tabular-nums">
              Última factura C: {result.lastInvoiceNumber} · Última nota de crédito C: {result.lastCreditNoteNumber}
            </p>
          )}
          {finishedAt && <p className="text-muted-foreground">Probado el {formatDateTime(finishedAt)}</p>}
        </div>
      )
    }
    case 'failed': {
      const code = check.errorCode ?? 'ARCA_ERROR'
      const showDetail = code === 'ARCA_AUTH_FAILED' || code === 'ARCA_ERROR'
      return (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-col gap-1">
            {CHECK_ERROR_MESSAGES[code]}
            {showDetail && check.errorMessage && (
              <span className="break-words text-muted-foreground">{check.errorMessage}</span>
            )}
          </AlertDescription>
        </Alert>
      )
    }
  }
}

function ArcaConnection({ data }: { data: ArcaSettings }) {
  const [uploadOpen, setUploadOpen] = useState(false)
  const upload = useUploadCertificate()
  const check = useRequestArcaCheck()
  const testing = check.isPending || data.lastCheck?.status === 'pending'

  const submit = async (input: CertificateInput) => {
    await upload.mutateAsync(input)
    setUploadOpen(false)
  }

  return (
    <>
      {data.certificate ? (
        <>
          <CertificateSummary certificate={data.certificate} />
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => check.mutate()} disabled={testing}>
              {testing && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              {testing ? 'Probando…' : 'Probar conexión'}
            </Button>
            <Button variant="outline" onClick={() => setUploadOpen(true)}>
              Reemplazar certificado
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-muted-foreground">Todavía no subiste el certificado de homologación.</p>
          <div>
            <Button onClick={() => setUploadOpen(true)}>Subir certificado</Button>
          </div>
        </>
      )}
      {check.error && (
        <Alert variant="destructive">
          <AlertDescription>{getErrorMessage(check.error)}</AlertDescription>
        </Alert>
      )}
      {data.lastCheck && <LastCheck check={data.lastCheck} />}
      <FormDialog open={uploadOpen} onOpenChange={setUploadOpen} title="Subir certificado de homologación">
        <CertificateForm onSubmit={submit} pending={upload.isPending} />
      </FormDialog>
    </>
  )
}

type ArcaConnectionCardProps = {
  data: ArcaSettings | undefined
  isPending: boolean
  error: unknown
  onRetry: () => void
}

export function ArcaConnectionCard({ data, isPending, error, onRetry }: ArcaConnectionCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="section-title">
          <ShieldCheck aria-hidden="true" />
          Conexión con ARCA
        </CardTitle>
      </CardHeader>
      <CardContent className="gap-4">
        {isPending && (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-9 w-40" />
          </div>
        )}
        {Boolean(error) && (
          <Alert variant="destructive">
            <AlertDescription className="flex flex-col items-start gap-3">
              {getErrorMessage(error)}
              <Button variant="outline" size="sm" onClick={onRetry}>
                Reintentar
              </Button>
            </AlertDescription>
          </Alert>
        )}
        {data && <ArcaConnection data={data} />}
      </CardContent>
    </Card>
  )
}
