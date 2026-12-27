import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { formatCentsPlain, parseARSToCents } from '@/lib/money'

type MoneyInputProps = {
  id?: string
  value: number | null
  onChange: (cents: number | null) => void
  onBlur?: () => void
  invalid?: boolean
  disabled?: boolean
  'aria-describedby'?: string
}

export function MoneyInput({
  id,
  value,
  onChange,
  onBlur,
  invalid,
  disabled,
  'aria-describedby': describedBy,
}: MoneyInputProps) {
  const [text, setText] = useState(() => (value === null ? '' : formatCentsPlain(value)))

  function change(next: string) {
    setText(next)
    onChange(parseARSToCents(next))
  }

  function blur() {
    const cents = parseARSToCents(text)
    if (cents !== null) setText(formatCentsPlain(cents))
    onBlur?.()
  }

  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground"
      >
        $
      </span>
      <Input
        id={id}
        inputMode="decimal"
        className="pl-7 tabular-nums"
        value={text}
        disabled={disabled}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onChange={(event) => change(event.target.value)}
        onBlur={blur}
      />
    </div>
  )
}
