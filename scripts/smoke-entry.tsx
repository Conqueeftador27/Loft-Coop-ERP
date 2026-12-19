// Runtime smoke test: renders representative screens with react-dom/server through
// Vite's SSR pipeline, catching runtime errors that TypeScript cannot.
import { renderToString } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ModulePage } from '../src/components/ModulePage'
import { AppShell } from '../src/components/AppShell'
import { PortalShell } from '../src/components/PortalShell'
import { ToastProvider } from '../src/components/ui'
import { RoleProvider } from '../src/lib/role'
import { MODULE_PAGES } from '../src/pages/registry'
import { MemberProfile } from '../src/pages/MemberProfile'
import { ApprovalQueue, LoanDetail } from '../src/pages/LoanDetail'
import { PosTerminal } from '../src/pages/PosTerminal'
import { RolesPermissions } from '../src/pages/RolesPermissions'
import { DemoConfiguration } from '../src/pages/DemoConfiguration'
import { BranchDashboard, ExecutiveDashboard, FinancialDashboard, LoanPortfolioDashboard, MembershipDashboard } from '../src/pages/Dashboards'
import { PortalDashboard, PortalProfile, PortalSavings, PortalShareCapital } from '../src/pages/portal/PortalHome'
import { PortalAmortization, PortalAnnouncements, PortalLoanApplication, PortalLoans, PortalPayments, PortalServiceRequests, PortalStatements, PortalTransactions } from '../src/pages/portal/PortalServices'

const wrap = (path: string, element: React.ReactNode) => (
  <MemoryRouter initialEntries={[path]}>
    <RoleProvider>
      <ToastProvider>{element}</ToastProvider>
    </RoleProvider>
  </MemoryRouter>
)

const portalWrap = (path: string, element: React.ReactNode) => (
  <MemoryRouter initialEntries={[path]}>
    <RoleProvider>
      <ToastProvider>
        <Routes>
          <Route path="/portal" element={<PortalShell />}>
            <Route path="*" element={element} />
          </Route>
        </Routes>
      </ToastProvider>
    </RoleProvider>
  </MemoryRouter>
)

const shellWrap = (
  <MemoryRouter initialEntries={['/dashboard/executive']}>
    <RoleProvider>
      <ToastProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/dashboard/executive" element={<div>shell child</div>} />
          </Route>
        </Routes>
      </ToastProvider>
    </RoleProvider>
  </MemoryRouter>
)

export async function run() {
  const results: { name: string; ok: boolean; error?: string }[] = []
  const test = (name: string, element: React.ReactNode) => {
    try {
      const html = renderToString(element)
      results.push({ name, ok: html.length > 0 })
    } catch (e) {
      results.push({ name, ok: false, error: e instanceof Error ? `${e.message}` : String(e) })
    }
  }

  test('AppShell + Executive route', shellWrap)
  for (const d of [['ExecutiveDashboard', <ExecutiveDashboard />, '/dashboard/executive'], ['FinancialDashboard', <FinancialDashboard />, '/dashboard/financial'], ['MembershipDashboard', <MembershipDashboard />, '/dashboard/membership'], ['LoanPortfolioDashboard', <LoanPortfolioDashboard />, '/dashboard/loans'], ['BranchDashboard', <BranchDashboard />, '/dashboard/branches']] as const) {
    test(d[0], wrap(d[2], d[1]))
  }
  test('MemberProfile', wrap('/membership/members/M-2016-0001', <Routes><Route path="/membership/members/:id" element={<MemberProfile />} /></Routes>))
  test('LoanDetail', wrap('/loans/applications/LN-2025-0418', <Routes><Route path="/loans/applications/:id" element={<LoanDetail />} /></Routes>))
  test('ApprovalQueue', wrap('/loans/approvals', <ApprovalQueue />))
  test('PosTerminal', wrap('/pos/terminal', <PosTerminal />))
  test('RolesPermissions', wrap('/admin/roles', <RolesPermissions />))
  test('DemoConfiguration', wrap('/admin/demo', <DemoConfiguration />))

  for (const [name, el, path] of [
    ['PortalDashboard', <PortalDashboard />, '/portal'],
    ['PortalProfile', <PortalProfile />, '/portal/profile'],
    ['PortalShareCapital', <PortalShareCapital />, '/portal/share-capital'],
    ['PortalSavings', <PortalSavings />, '/portal/savings'],
    ['PortalLoans', <PortalLoans />, '/portal/loans'],
    ['PortalAmortization', <PortalAmortization />, '/portal/amortization'],
    ['PortalTransactions', <PortalTransactions />, '/portal/transactions'],
    ['PortalLoanApplication', <PortalLoanApplication />, '/portal/loan-application'],
    ['PortalPayments', <PortalPayments />, '/portal/payments'],
    ['PortalStatements', <PortalStatements />, '/portal/statements'],
    ['PortalAnnouncements', <PortalAnnouncements />, '/portal/announcements'],
    ['PortalServiceRequests', <PortalServiceRequests />, '/portal/service-requests'],
  ] as const) {
    test(name, portalWrap(path, el))
  }

  // Every config-driven module page
  for (const p of MODULE_PAGES) {
    test(`ModulePage · ${p.group} · ${p.title}`, wrap(p.path, <ModulePage config={p} />))
  }

  // Filter integration: the rendered report page must reflect the URL filter
  try {
    const tb = MODULE_PAGES.find((p) => p.path === '/accounting/trial-balance')!
    const html = renderToString(wrap('/accounting/trial-balance?period=2025-11&branch=BR2', <ModulePage config={tb} />))
    const expected = ['Branch 2 – Bauang', 'November 2025', 'demo allocation']
    const missing = expected.filter((s) => !html.includes(s))
    results.push({ name: 'Filter UI · trial balance (BR2 · Nov 2025)', ok: missing.length === 0, error: missing.length ? `missing from rendered output: ${missing.join(', ')}` : undefined })
  } catch (e) {
    results.push({ name: 'Filter UI · trial balance (BR2 · Nov 2025)', ok: false, error: e instanceof Error ? e.message : String(e) })
  }

  return results
}
