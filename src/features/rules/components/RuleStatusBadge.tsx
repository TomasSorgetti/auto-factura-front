import { Badge } from '@/components/ui/badge'

export function RuleStatusBadge({ active }: { active: boolean }) {
  return <Badge variant={active ? 'default' : 'secondary'}>{active ? 'Activa' : 'Pausada'}</Badge>
}
