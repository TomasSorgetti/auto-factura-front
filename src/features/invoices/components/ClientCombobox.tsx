import { ChevronsUpDown } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useClients } from '@/features/clients/queries'
import { formatCUIT } from '@/lib/cuit'
import { getErrorMessage } from '@/lib/errors'

const SEARCH_DEBOUNCE_MS = 300

type ClientOptionsProps = { value: string; onSelect: (id: string, label: string) => void }

function ClientOptions({ value, onSelect }: ClientOptionsProps) {
  const [search, setSearch] = useState('')
  const [q, setQ] = useState('')
  const clients = useClients({ q, status: 'active', page: 1 })

  useEffect(() => {
    const timer = setTimeout(() => setQ(search.trim()), SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [search])

  function renderResults() {
    if (clients.isPending) return <p className="py-6 text-center text-sm" role="status">Buscando…</p>
    if (clients.isError) {
      return <p className="px-2 py-6 text-center text-sm text-destructive" role="alert">{getErrorMessage(clients.error)}</p>
    }
    return (
      <>
        <CommandEmpty>No hay clientes activos con esa búsqueda</CommandEmpty>
        {clients.data.items.map((client) => (
          <CommandItem
            key={client.id}
            value={client.id}
            data-checked={client.id === value}
            onSelect={() => onSelect(client.id, client.legalName)}
          >
            <span className="min-w-0 wrap-break-word">
              {client.legalName} · {formatCUIT(client.cuit)}
            </span>
          </CommandItem>
        ))}
      </>
    )
  }

  const data = clients.data

  return (
    <Command shouldFilter={false}>
      <CommandInput
        aria-label="Buscar por razón social o CUIT"
        placeholder="Buscar por razón social o CUIT"
        value={search}
        onValueChange={setSearch}
      />
      <CommandList>{renderResults()}</CommandList>
      {data && data.total > data.items.length && (
        <p className="border-t px-2 py-1.5 text-xs text-muted-foreground">
          Mostrando {data.items.length} de {data.total}. Buscá para afinar.
        </p>
      )}
    </Command>
  )
}

type ClientComboboxProps = {
  id?: string
  value: string
  label?: string
  onChange: (id: string, label: string) => void
  disabled?: boolean
  invalid?: boolean
}

export function ClientCombobox({ id, value, label, onChange, disabled, invalid }: ClientComboboxProps) {
  const [open, setOpen] = useState(false)

  function select(clientId: string, clientLabel: string) {
    onChange(clientId, clientLabel)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-invalid={invalid}
          disabled={disabled}
          className="w-full min-w-0 justify-between font-normal"
        >
          <span className="truncate">{label ?? 'Elegí un cliente'}</span>
          <ChevronsUpDown className="opacity-50" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) p-0">
        <ClientOptions value={value} onSelect={select} />
      </PopoverContent>
    </Popover>
  )
}
