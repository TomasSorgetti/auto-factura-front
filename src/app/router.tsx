import { createBrowserRouter, redirect, type LoaderFunctionArgs, type RouteObject } from 'react-router'
import { EntryError, EntryLayout } from '@/app/layouts/EntryLayout'
import { AdminLayout } from '@/app/layouts/AdminLayout'
import { AuthLayout } from '@/app/layouts/AuthLayout'
import { hasSessionHint, isSessionKnownExpired } from '@/lib/session'

function requireSession({ request }: LoaderFunctionArgs) {
  if (hasSessionHint() && !isSessionKnownExpired()) return null
  const url = new URL(request.url)
  return redirect('/login?next=' + encodeURIComponent(url.pathname + url.search))
}

function redirectIfSession() {
  return hasSessionHint() && !isSessionKnownExpired() ? redirect('/app') : null
}

const pages: RouteObject[] = [
  { path: '/', loader: () => redirect('/app') },
  {
    path: '/login',
    Component: AuthLayout,
    loader: redirectIfSession,
    children: [
      {
        index: true,
        lazy: () => import('@/features/auth/pages/LoginPage').then((m) => ({ Component: m.LoginPage })),
      },
    ],
  },
  {
    path: '/app',
    Component: AdminLayout,
    loader: requireSession,
    children: [
      {
        index: true,
        lazy: () => import('@/features/dashboard/pages/DashboardPage').then((m) => ({ Component: m.DashboardPage })),
      },
      {
        path: 'clients',
        lazy: () => import('@/features/clients/pages/ClientsPage').then((m) => ({ Component: m.ClientsPage })),
      },
      {
        path: 'clients/:id',
        lazy: () =>
          import('@/features/clients/pages/ClientDetailPage').then((m) => ({ Component: m.ClientDetailPage })),
      },
      {
        path: 'invoices',
        lazy: () => import('@/features/invoices/pages/InvoicesPage').then((m) => ({ Component: m.InvoicesPage })),
      },
      {
        path: 'invoices/new',
        lazy: () =>
          import('@/features/invoices/pages/InvoiceEditorPage').then((m) => ({ Component: m.InvoiceEditorPage })),
      },
      {
        path: 'invoices/:id',
        lazy: () =>
          import('@/features/invoices/pages/InvoiceDetailPage').then((m) => ({ Component: m.InvoiceDetailPage })),
      },
      {
        path: 'invoices/:id/edit',
        lazy: () =>
          import('@/features/invoices/pages/InvoiceEditorPage').then((m) => ({ Component: m.InvoiceEditorPage })),
      },
      {
        path: 'rules',
        lazy: () => import('@/features/rules/pages/RulesPage').then((m) => ({ Component: m.RulesPage })),
      },
      {
        path: 'rules/new',
        lazy: () => import('@/features/rules/pages/RuleEditorPage').then((m) => ({ Component: m.RuleEditorPage })),
      },
      {
        path: 'rules/:id',
        lazy: () => import('@/features/rules/pages/RuleDetailPage').then((m) => ({ Component: m.RuleDetailPage })),
      },
      {
        path: 'rules/:id/edit',
        lazy: () => import('@/features/rules/pages/RuleEditorPage').then((m) => ({ Component: m.RuleEditorPage })),
      },
      {
        path: 'logs',
        lazy: () => import('@/features/logs/pages/LogsPage').then((m) => ({ Component: m.LogsPage })),
      },
      {
        path: 'settings',
        lazy: () => import('@/features/settings/pages/SettingsPage').then((m) => ({ Component: m.SettingsPage })),
      },
    ],
  },
  {
    path: '*',
    lazy: () => import('@/features/errors/pages/NotFoundPage').then((m) => ({ Component: m.NotFoundPage })),
  },
]

export const router = createBrowserRouter([{
  Component: EntryLayout,
  ErrorBoundary: EntryError,
  HydrateFallback: () => null,
  children: pages,
}])
