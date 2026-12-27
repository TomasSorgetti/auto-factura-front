import { Download, ExternalLink, XIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { useInvoicePdf } from '@/features/invoices/queries'
import { invoicePdfFilename, type InvoiceDetail } from '@/features/invoices/types'
import { useIsMobile } from '@/hooks/use-mobile'
import { getErrorMessage } from '@/lib/errors'

type InvoicePdfSheetProps = {
  detail: InvoiceDetail
  open: boolean
  onOpenChange: (open: boolean) => void
}

function useObjectURL(blob: Blob | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    if (!blob) return
    const next = URL.createObjectURL(blob)
    setUrl(next)
    return () => {
      URL.revokeObjectURL(next)
      setUrl(null)
    }
  }, [blob])
  return url
}

export function InvoicePdfSheet({ detail, open, onOpenChange }: InvoicePdfSheetProps) {
  const pdf = useInvoicePdf(detail.id, detail.updatedAt, open)
  const url = useObjectURL(pdf.data)
  const isMobile = useIsMobile()
  const filename = invoicePdfFilename(detail)

  function renderContent() {
    if (pdf.isError) {
      return (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-col items-start gap-3">
            {getErrorMessage(pdf.error)}
            <Button variant="outline" size="sm" onClick={() => void pdf.refetch()}>
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      )
    }
    if (!url) return <Skeleton className="h-[80vh] w-full" />
    return (
      <>
        <div className="flex flex-wrap gap-2">
          {isMobile && (
            <Button asChild>
              <a href={url} target="_blank" rel="noopener">
                <ExternalLink aria-hidden="true" />
                Abrir PDF
              </a>
            </Button>
          )}
          <Button variant="outline" asChild>
            <a href={url} download={filename}>
              <Download aria-hidden="true" />
              Descargar
            </a>
          </Button>
        </div>
        {!isMobile && <iframe title="Vista previa del PDF" src={url} className="h-[80vh] w-full rounded-md border" />}
      </>
    )
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-3xl"
      >
        <SheetHeader className="flex-row items-center justify-between gap-3">
          <SheetTitle className="min-w-0 break-all">{filename}</SheetTitle>
          <SheetDescription className="sr-only">Vista previa y descarga del comprobante</SheetDescription>
          <SheetClose asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Cerrar">
              <XIcon aria-hidden="true" />
            </Button>
          </SheetClose>
        </SheetHeader>
        <div className="flex flex-col gap-4 px-4 pb-4">{renderContent()}</div>
      </SheetContent>
    </Sheet>
  )
}
