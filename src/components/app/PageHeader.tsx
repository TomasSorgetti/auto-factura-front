import type { ReactNode } from 'react'

type PageHeaderProps = { title: string; description?: string; badge?: ReactNode; actions?: ReactNode }

export function PageHeader({ title, description, badge, actions }: PageHeaderProps) {
  return (
    <header className="page-heading">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h1>{title}</h1>
          {badge}
        </div>
        {description && <p>{description}</p>}
      </div>
      {actions}
    </header>
  )
}
