import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { ErrorState } from '@/components/app/ErrorState'
import { ListSkeleton } from '@/components/app/ListSkeleton'
import { PageHeader } from '@/components/app/PageHeader'
import { Button } from '@/components/ui/button'
import { useClient } from '@/features/clients/queries'
import { RuleForm } from '@/features/rules/components/RuleForm'
import { useCreateRule, useRule, useUpdateRule } from '@/features/rules/queries'
import { newRuleValues, ruleFormValues } from '@/features/rules/schemas'
import { rulePath, type RuleInput } from '@/features/rules/types'

function BackButton({ to }: { to: string }) {
  return (
    <Button variant="outline" asChild>
      <Link to={to}>
        <ArrowLeft aria-hidden="true" />
        Volver
      </Link>
    </Button>
  )
}

function NewRuleForm({ clientId, clientLabel }: { clientId: string; clientLabel?: string }) {
  const navigate = useNavigate()
  const create = useCreateRule()

  async function save(input: RuleInput) {
    const rule = await create.mutateAsync(input)
    await navigate(rulePath(rule.id), { replace: true })
  }

  return (
    <RuleForm
      defaultValues={newRuleValues(clientId)}
      clientLabel={clientLabel}
      lockClient={clientId !== ''}
      onSubmit={save}
      submitLabel="Crear regla"
      pending={create.isPending}
    />
  )
}

function ClientRuleForm({ clientId }: { clientId: string }) {
  const client = useClient(clientId)

  if (client.isPending) return <ListSkeleton />
  if (!client.data) return <ErrorState error={client.error} onRetry={() => void client.refetch()} />
  return <NewRuleForm clientId={clientId} clientLabel={client.data.legalName} />
}

function NewRuleEditor() {
  const [searchParams] = useSearchParams()
  const clientId = searchParams.get('clientId') ?? ''

  return (
    <>
      <PageHeader title="Nueva regla" actions={<BackButton to="/app/rules" />} />
      {clientId ? <ClientRuleForm key={clientId} clientId={clientId} /> : <NewRuleForm clientId="" />}
    </>
  )
}

function ExistingRuleEditor({ id }: { id: string }) {
  const rule = useRule(id)
  const update = useUpdateRule(id)
  const navigate = useNavigate()

  if (rule.isPending) return <ListSkeleton />
  if (!rule.data) return <ErrorState error={rule.error} onRetry={() => void rule.refetch()} />

  async function save(input: RuleInput) {
    await update.mutateAsync(input)
    await navigate(rulePath(id))
  }

  return (
    <>
      <PageHeader title="Editar regla" actions={<BackButton to={rulePath(id)} />} />
      <RuleForm
        defaultValues={ruleFormValues(rule.data)}
        clientLabel={rule.data.clientName}
        lockClient
        onSubmit={save}
        submitLabel="Guardar cambios"
        pending={update.isPending}
      />
    </>
  )
}

export function RuleEditorPage() {
  const { id } = useParams()
  return id ? <ExistingRuleEditor key={id} id={id} /> : <NewRuleEditor />
}
