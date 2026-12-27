import { z } from 'zod'
import { parseQuantityToMilli } from '@/lib/quantity'

export const MAX_ITEMS = 15

export const INVOICE_MESSAGES = {
  client: 'Elegí un cliente.',
  date: 'Elegí la fecha.',
  serviceToBeforeFrom: 'Tiene que ser igual o posterior al inicio.',
  dueDateBeforeFrom: 'Tiene que ser igual o posterior al inicio del período.',
  description: 'Completá la descripción.',
  descriptionTooLong: 'Máximo 200 caracteres.',
  quantity: 'Revisá la cantidad (hasta 3 decimales).',
  unitPrice: 'Completá el precio.',
  noItems: 'Agregá al menos un ítem.',
  tooManyItems: `Máximo ${MAX_ITEMS} ítems.`,
} as const

const itemSchema = z.object({
  description: z.string().trim().min(1, INVOICE_MESSAGES.description).max(200, INVOICE_MESSAGES.descriptionTooLong),
  quantity: z.string().refine((v) => parseQuantityToMilli(v) !== null, INVOICE_MESSAGES.quantity),
  unitPrice: z
    .number()
    .int()
    .min(1, INVOICE_MESSAGES.unitPrice)
    .nullable()
    .refine((v) => v !== null, INVOICE_MESSAGES.unitPrice),
})

export const invoiceSchema = z
  .object({
    clientId: z.string().min(1, INVOICE_MESSAGES.client),
    serviceFrom: z.iso.date(INVOICE_MESSAGES.date),
    serviceTo: z.iso.date(INVOICE_MESSAGES.date),
    dueDate: z.iso.date(INVOICE_MESSAGES.date),
    items: z.array(itemSchema).min(1, INVOICE_MESSAGES.noItems).max(MAX_ITEMS, INVOICE_MESSAGES.tooManyItems),
  })
  .refine((v) => v.serviceTo >= v.serviceFrom, { path: ['serviceTo'], message: INVOICE_MESSAGES.serviceToBeforeFrom })
  .refine((v) => v.dueDate >= v.serviceFrom, { path: ['dueDate'], message: INVOICE_MESSAGES.dueDateBeforeFrom })

export type InvoiceFormValues = z.input<typeof invoiceSchema>
