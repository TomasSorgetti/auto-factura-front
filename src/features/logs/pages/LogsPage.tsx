import { useSearchParams } from 'react-router'
import { PageHeader } from '@/components/app/PageHeader'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { LOGS_MAX_PAGE } from '@/features/logs/api'
import { AuditLogList } from '@/features/logs/components/AuditLogList'
import { EmailsLog } from '@/features/logs/components/EmailsLog'
import { JobsLog } from '@/features/logs/components/JobsLog'
import { LogFilter } from '@/features/logs/components/LogFilter'
import {
  AUDIT_FILTER_OPTIONS,
  EMAIL_FILTER_OPTIONS,
  JOB_FILTER_OPTIONS,
  type FilterOption,
} from '@/features/logs/labels'

const TABS = [
  { value: 'jobs', label: 'Tareas' },
  { value: 'emails', label: 'Mails' },
  { value: 'audit', label: 'Actividad' },
] as const

function parseTab(value: string | null) {
  return TABS.find((tab) => tab.value === value)?.value ?? 'jobs'
}

function parseFilter<T extends string>(options: FilterOption<T>[], value: string | null): T {
  return (options.find((option) => option.value === value) ?? options[0]).value
}

function parsePage(value: string | null): number {
  const page = Number(value)
  return Number.isInteger(page) && page >= 1 ? Math.min(page, LOGS_MAX_PAGE) : 1
}

export function LogsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = parseTab(searchParams.get('tab'))
  const state = parseFilter(JOB_FILTER_OPTIONS, searchParams.get('state'))
  const status = parseFilter(EMAIL_FILTER_OPTIONS, searchParams.get('status'))
  const area = parseFilter(AUDIT_FILTER_OPTIONS, searchParams.get('area'))
  const page = parsePage(searchParams.get('page'))

  function changeTab(next: string) {
    const value = parseTab(next)
    setSearchParams(value === 'jobs' ? {} : { tab: value })
  }

  function changeFilter(key: 'state' | 'status' | 'area', value: string) {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev)
      if (value === 'all') params.delete(key)
      else params.set(key, value)
      params.delete('page')
      return params
    })
  }

  function changePage(next: number) {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev)
      if (next <= 1) params.delete('page')
      else params.set('page', String(next))
      return params
    })
  }

  return (
    <>
      <PageHeader title="Logs" description="Qué hizo el sistema" />
      <Tabs value={tab} onValueChange={changeTab} className="gap-4">
        <TabsList className="w-full sm:w-fit">
          {TABS.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="jobs" className="flex flex-col gap-4">
          <LogFilter
            label="Estado de la tarea"
            value={state}
            options={JOB_FILTER_OPTIONS}
            onChange={(value) => changeFilter('state', value)}
          />
          <JobsLog state={state} />
        </TabsContent>
        <TabsContent value="emails" className="flex flex-col gap-4">
          <LogFilter
            label="Estado del mail"
            value={status}
            options={EMAIL_FILTER_OPTIONS}
            onChange={(value) => changeFilter('status', value)}
          />
          <EmailsLog status={status} page={page} onPageChange={changePage} />
        </TabsContent>
        <TabsContent value="audit" className="flex flex-col gap-4">
          <LogFilter
            label="Área"
            value={area}
            options={AUDIT_FILTER_OPTIONS}
            onChange={(value) => changeFilter('area', value)}
          />
          <AuditLogList area={area} page={page} onPageChange={changePage} />
        </TabsContent>
      </Tabs>
    </>
  )
}
