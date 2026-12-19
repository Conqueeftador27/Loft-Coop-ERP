import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { ModulePage } from './components/ModulePage'
import { PortalShell } from './components/PortalShell'
import { ToastProvider } from './components/ui'
import { RoleProvider } from './lib/role'
import { ApprovalQueue, LoanDetail } from './pages/LoanDetail'
import { MemberProfile } from './pages/MemberProfile'
import { RolesPermissions } from './pages/RolesPermissions'
import { DemoConfiguration } from './pages/DemoConfiguration'
import { PosTerminal } from './pages/PosTerminal'
import { BranchDashboard, ExecutiveDashboard, FinancialDashboard, LoanPortfolioDashboard, MembershipDashboard } from './pages/Dashboards'
import { MODULE_PAGES } from './pages/registry'
import { PortalDashboard, PortalProfile, PortalSavings, PortalShareCapital } from './pages/portal/PortalHome'
import { PortalAmortization, PortalAnnouncements, PortalLoanApplication, PortalLoans, PortalPayments, PortalServiceRequests, PortalStatements, PortalTransactions } from './pages/portal/PortalServices'
import { Button } from './components/ui'
import { useNavigate } from 'react-router-dom'

function NotFound() {
  const navigate = useNavigate()
  return (
    <div className="card mx-auto mt-16 max-w-md p-8 text-center">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-600">404</p>
      <h1 className="mt-2 text-lg font-semibold text-slate-900">Screen not found</h1>
      <p className="mt-1 text-[12.5px] leading-relaxed text-slate-500">This demo route does not exist. Use the sidebar to explore the 160+ screens of LOFT COOP ERP.</p>
      <Button variant="primary" className="mt-4" onClick={() => navigate('/dashboard/executive')}>Go to Executive Overview</Button>
    </div>
  )
}

export default function App() {
  // A static file opened via file:// needs hash routing; the dev/preview server uses clean URLs.
  const Router = typeof window !== 'undefined' && window.location.protocol === 'file:' ? HashRouter : BrowserRouter
  return (
    <Router>
      <RoleProvider>
        <ToastProvider>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<Navigate to="/dashboard/executive" replace />} />

              {/* Dashboards */}
              <Route path="/dashboard/executive" element={<ExecutiveDashboard />} />
              <Route path="/dashboard/financial" element={<FinancialDashboard />} />
              <Route path="/dashboard/membership" element={<MembershipDashboard />} />
              <Route path="/dashboard/loans" element={<LoanPortfolioDashboard />} />
              <Route path="/dashboard/branches" element={<BranchDashboard />} />

              {/* Config-driven module screens */}
              {MODULE_PAGES.map((p) => (
                <Route key={p.path} path={p.path} element={<ModulePage config={p} />} />
              ))}

              {/* Custom experiences */}
              <Route path="/membership/members/:id" element={<MemberProfile />} />
              <Route path="/loans/applications/:id" element={<LoanDetail />} />
              <Route path="/loans/approvals" element={<ApprovalQueue />} />
              <Route path="/pos/terminal" element={<PosTerminal />} />
              <Route path="/admin/roles" element={<RolesPermissions />} />
              <Route path="/admin/demo" element={<DemoConfiguration />} />

              <Route path="*" element={<NotFound />} />
            </Route>

            {/* Member self-service portal is a separate experience */}
            <Route path="/portal" element={<PortalShell />}>
              <Route index element={<PortalDashboard />} />
              <Route path="profile" element={<PortalProfile />} />
              <Route path="share-capital" element={<PortalShareCapital />} />
              <Route path="savings" element={<PortalSavings />} />
              <Route path="loans" element={<PortalLoans />} />
              <Route path="amortization" element={<PortalAmortization />} />
              <Route path="transactions" element={<PortalTransactions />} />
              <Route path="loan-application" element={<PortalLoanApplication />} />
              <Route path="payments" element={<PortalPayments />} />
              <Route path="statements" element={<PortalStatements />} />
              <Route path="announcements" element={<PortalAnnouncements />} />
              <Route path="service-requests" element={<PortalServiceRequests />} />
            </Route>
          </Routes>
        </ToastProvider>
      </RoleProvider>
    </Router>
  )
}
