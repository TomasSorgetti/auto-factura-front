const QUANTITY_PATTERN = /^\d{1,9}(?:,\d{1,3})?$/

const formatter = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 3 })
const inputFormatter = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 3, useGrouping: false })

export function parseQuantityToMilli(input: string): number | null {
  const clean = input.trim()
  if (!QUANTITY_PATTERN.test(clean)) return null
  const [integerPart = '', decimalPart = ''] = clean.split(',')
  const milli = Number(integerPart + decimalPart.padEnd(3, '0'))
  return milli === 0 ? null : milli
}

export function formatMilli(milli: number): string {
  return formatter.format(milli / 1000)
}

export function formatMilliInput(milli: number): string {
  return inputFormatter.format(milli / 1000)
}

export function lineTotalCents(milli: number, unitCents: number): number | null {
  const product = BigInt(milli) * BigInt(unitCents)
  const quotient = product / 1000n
  const rounded = 2n * (product % 1000n) >= 1000n ? quotient + 1n : quotient
  return rounded > BigInt(Number.MAX_SAFE_INTEGER) ? null : Number(rounded)
}
