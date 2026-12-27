import { List } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { InvoiceDetail } from '@/features/invoices/types'
import { formatARS } from '@/lib/money'
import { formatMilli } from '@/lib/quantity'

export function InvoiceItemsCard({ detail }: { detail: InvoiceDetail }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="section-title">
          <List aria-hidden="true" />
          Ítems
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-sm">
        <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Descripción</TableHead>
                <TableHead className="text-right">Cantidad</TableHead>
                <TableHead className="text-right">Precio unitario</TableHead>
                <TableHead className="text-right">Subtotal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {detail.items.map((item) => (
                <TableRow key={item.position}>
                  <TableCell className="whitespace-pre-wrap">{item.description}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatMilli(item.quantityMilli)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatARS(item.unitPriceCents)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatARS(item.subtotalCents)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <ul className="flex flex-col gap-3 md:hidden">
          {detail.items.map((item) => (
            <li key={item.position} className="flex flex-col gap-1 border-b pb-3">
              <span className="break-words whitespace-pre-wrap">{item.description}</span>
              <span className="flex flex-wrap justify-between gap-2 tabular-nums">
                <span className="text-muted-foreground">
                  {formatMilli(item.quantityMilli)} × {formatARS(item.unitPriceCents)}
                </span>
                <span>{formatARS(item.subtotalCents)}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between gap-3 font-semibold">
          <span>Total</span>
          <span className="tabular-nums">{formatARS(detail.totalCents)}</span>
        </div>
      </CardContent>
    </Card>
  )
}
