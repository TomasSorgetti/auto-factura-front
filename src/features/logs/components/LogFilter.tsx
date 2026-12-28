import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { FilterOption } from '@/features/logs/labels'

type LogFilterProps<T extends string> = {
  label: string
  value: T
  options: FilterOption<T>[]
  onChange: (value: T) => void
}

export function LogFilter<T extends string>({ label, value, options, onChange }: LogFilterProps<T>) {
  function select(next: string) {
    const option = options.find((o) => o.value === next)
    if (option) onChange(option.value)
  }

  return (
    <Select value={value} onValueChange={select}>
      <SelectTrigger className="w-full sm:w-56" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
