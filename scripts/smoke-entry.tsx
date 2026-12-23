// Runtime smoke test: renders representative screens with react-dom/server through
// Vite's SSR pipeline, catching runtime errors that TypeScript cannot.
import { renderToString } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ModulePage } from '../src/components/ModulePage'
import { AppShell } from '../src/components/AppShell'
import { ToastProvider } from '../src/components/ui'
import { RoleProvider } from '../src/lib/role'
import { DemoProvider, STORE_USERS } from '../src/store/demoStore'
import { MODULE_PAGES } from '../src/pages/registry'
import { MemberProfile } from '../src/pages/MemberProfile'
import { MemberTransactions } from '../src/pages/MemberTransactions'
import { LoanApplications } from '../src/pages/LoanApplications'
import { MembershipApplications } from '../src/pages/MembershipApplications'
import { ShareCapitalLive } from '../src/pages/ShareCapitalLive'
import { SavingsLive } from '../src/pages/SavingsLive'
import { LoanPaymentsLive } from '../src/pages/LoanPaymentsLive'
import { ApprovalQueue, LoanDetail } from '../src/pages/LoanDetail'
import { PosTerminal } from '../src/pages/PosTerminal'
import { RolesPermissions } from '../src/pages/RolesPermissions'
import { DemoConfiguration } from '../src/pages/DemoConfiguration'
import { BranchDashboard, ExecutiveDashboard, FinancialDashboard, LoanPortfolioDashboard, MembershipDashboard } from '../src/pages/Dashboards'
import { MemberDashboard, MemberLayout, MemberLogin, MemberMembership, MemberSavings, MemberShareCapital } from '../src/apps/member/MemberApp'
import { MemberDocuments, MemberLoans, MemberNotifications, MemberPayments, MemberSettings, MemberSupport } from '../src/apps/member/MemberPages'
import { MemberCart, MemberCheckout, MemberProduct, ShopResults } from '../src/apps/member/MemberShop'
import { MarketplaceHome, MemberCategories, MemberVouchers } from '../src/apps/member/MemberMarketplace'
import { MemberAccounts, MemberCard, MemberOrderTracking, MemberOrders, MemberProfileHub } from '../src/apps/member/MemberHub'
import { LocalMarketplace, MarketListingDetail, MerchantStorefront } from '../src/apps/member/MemberLocalMarket'
import { MarketplaceMerchants } from '../src/pages/MarketplaceMerchants'
import { StockTracker } from '../src/pages/StockTracker'
import { LoanProductsLive } from '../src/pages/LoanProductsLive'
import { StoreOnlineOrders } from '../src/apps/store/StoreOnlineOrders'
import { MemberInstallments } from '../src/apps/member/MemberInstallments'
import { InstallmentFinancing } from '../src/pages/InstallmentFinancing'
import { StoreAdmin, StoreCash, StoreDashboard, StoreInventory, StoreLayout, StoreLogin, StoreMembers, StoreProducts, StoreReports, StoreSales } from '../src/apps/store/StoreApp'
import { StorePos } from '../src/apps/store/StorePos'
import { ErpLogin } from '../src/apps/erp/ErpLogin'
import { MobilePreview } from '../src/apps/MobilePreview'
import { Workspace } from '../src/pages/Workspace'
import { ConnectedApplications } from '../src/apps/erp/ConnectedApplications'
import { AccountingJournal } from '../src/pages/AccountingJournal'
import { IntegrationMonitor } from '../src/pages/IntegrationMonitor'

const wrap = (path: string, element: React.ReactNode, initial?: Record<string, unknown>) => (
  <MemoryRouter initialEntries={[path]}>
    <RoleProvider>
      <ToastProvider>
        <DemoProvider initial={initial as never}>{element}</DemoProvider>
      </ToastProvider>
    </RoleProvider>
  </MemoryRouter>
)

const shellWrap = (
  <MemoryRouter initialEntries={['/dashboard/executive']}>
    <RoleProvider>
      <ToastProvider>
        <DemoProvider>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/dashboard/executive" element={<div>shell child</div>} />
            </Route>
          </Routes>
        </DemoProvider>
      </ToastProvider>
    </RoleProvider>
  </MemoryRouter>
)

const MEMBER_SESSION = { memberSessionId: 'M-2016-0001' }
const STORE_SESSION = { storeSession: STORE_USERS[2] }

export async function run() {
  const results: { name: string; ok: boolean; error?: string }[] = []
  const test = (name: string, element: React.ReactNode) => {
    try {
      const html = renderToString(element)
      results.push({ name, ok: html.length > 0 })
    } catch (e) {
      results.push({ name, ok: false, error: e instanceof Error ? e.message : String(e) })
    }
  }

  // ---- ERP ----
  test('AppShell + Executive route', shellWrap)
  for (const d of [['ExecutiveDashboard', <ExecutiveDashboard />, '/dashboard/executive'], ['FinancialDashboard', <FinancialDashboard />, '/dashboard/financial'], ['MembershipDashboard', <MembershipDashboard />, '/dashboard/membership'], ['LoanPortfolioDashboard', <LoanPortfolioDashboard />, '/dashboard/loans'], ['BranchDashboard', <BranchDashboard />, '/dashboard/branches']] as const) {
    test(d[0], wrap(d[2], d[1]))
  }
  test('MemberProfile', wrap('/membership/members/M-2016-0001', <Routes><Route path="/membership/members/:id" element={<MemberProfile />} /></Routes>))
  test('MemberTransactions (live shared ledger)', wrap('/membership/transactions', <MemberTransactions />))
  test('LoanApplications (live shared loans)', wrap('/loans/applications', <LoanApplications />))
  test('InstallmentFinancing (ERP)', wrap('/loans/installments', <InstallmentFinancing />))
  test('MembershipApplications (live member records)', wrap('/membership/applications', <MembershipApplications />))
  test('ShareCapitalLive', wrap('/shares', <ShareCapitalLive />))
  test('SavingsLive', wrap('/savings', <SavingsLive />))
  test('LoanPaymentsLive', wrap('/loans/payments', <LoanPaymentsLive />))
  test('LoanDetail', wrap('/loans/applications/LN-2025-0418', <Routes><Route path="/loans/applications/:id" element={<LoanDetail />} /></Routes>))
  test('ApprovalQueue', wrap('/loans/approvals', <ApprovalQueue />))
  test('Legacy POS terminal', wrap('/pos/terminal', <PosTerminal />))
  test('RolesPermissions', wrap('/admin/roles', <RolesPermissions />))
  test('DemoConfiguration', wrap('/admin/demo', <DemoConfiguration />))
  test('ConnectedApplications', wrap('/admin/connected-apps', <ConnectedApplications />))
  test('IntegrationMonitor', wrap('/admin/integration-monitor', <IntegrationMonitor />))
  test('AccountingJournal (live engine)', wrap('/accounting/journal', <AccountingJournal />))
  test('ErpLogin', wrap('/erp', <ErpLogin />))
  test('MobilePreview', wrap('/mobile-apps', <MobilePreview />))
  test('Workspace (home)', wrap('/workspace', <Workspace />))
  test('Workspace (tasks)', wrap('/workspace/tasks', <Workspace />))

  // ---- Member Portal ----
  test('MemberLogin', wrap('/member-portal/login', <MemberLogin />))
  test('MemberLayout + Dashboard', wrap('/member-portal', <Routes><Route path="/member-portal" element={<MemberLayout />}><Route index element={<MemberDashboard />} /></Route></Routes>, MEMBER_SESSION))
  for (const [name, el] of [
    ['MemberMembership', <MemberMembership />], ['MemberShareCapital', <MemberShareCapital />], ['MemberSavings', <MemberSavings />],
    ['MemberLoans', <MemberLoans />], ['MemberPayments', <MemberPayments />], ['MemberNotifications', <MemberNotifications />], ['MemberInstallments', <MemberInstallments />],
    ['MemberDocuments', <MemberDocuments />], ['MemberSupport', <MemberSupport />], ['MemberSettings', <MemberSettings />],
    ['MemberShop', <MarketplaceHome />], ['ShopResults', <ShopResults />], ['MemberCategories', <MemberCategories />], ['MemberVouchers', <MemberVouchers />], ['MemberCart', <MemberCart />], ['MemberCheckout', <MemberCheckout />], ['MemberOrders', <MemberOrders />],
    ['MemberAccounts', <MemberAccounts />], ['MemberCard', <MemberCard />], ['MemberProfileHub', <MemberProfileHub />], ['LocalMarketplace', <LocalMarketplace />],
  ] as const) {
    test(name, wrap('/member-portal', el, MEMBER_SESSION))
  }
  test('MerchantStorefront', wrap('/member-portal/merchant/MER-001', <Routes><Route path="/member-portal/merchant/:id" element={<MerchantStorefront />} /></Routes>, MEMBER_SESSION))
  test('MarketListingDetail', wrap('/member-portal/listing/MKT-2001', <Routes><Route path="/member-portal/listing/:id" element={<MarketListingDetail />} /></Routes>, MEMBER_SESSION))
  test('MarketplaceMerchants (ERP)', wrap('/procurement/marketplace', <MarketplaceMerchants />))
  test('StockTracker (ERP)', wrap('/inventory/stock-tracker', <StockTracker />))
  test('LoanProductsLive (ERP)', wrap('/loans/products', <LoanProductsLive />))
  test('MemberProduct', wrap('/member-portal/product/PRD-1001', <Routes><Route path="/member-portal/product/:id" element={<MemberProduct />} /></Routes>, MEMBER_SESSION))
  test('MemberOrderTracking', wrap('/member-portal/orders/ONL-2025-0002', <Routes><Route path="/member-portal/orders/:id" element={<MemberOrderTracking />} /></Routes>, MEMBER_SESSION))

  // ---- Consumer Store / POS ----
  test('StoreLogin', wrap('/consumer-store/login', <StoreLogin />))
  test('StoreLayout + Dashboard', wrap('/consumer-store', <Routes><Route path="/consumer-store" element={<StoreLayout />}><Route index element={<StoreDashboard />} /></Route></Routes>, STORE_SESSION))
  for (const [name, el] of [
    ['StorePos', <StorePos />], ['StoreProducts', <StoreProducts />], ['StoreSales', <StoreSales />], ['StoreInventory', <StoreInventory />],
    ['StoreMembers', <StoreMembers />], ['StoreCash', <StoreCash />], ['StoreReports', <StoreReports />], ['StoreAdmin', <StoreAdmin />], ['StoreOnlineOrders', <StoreOnlineOrders />],
  ] as const) {
    test(name, wrap('/consumer-store', el, STORE_SESSION))
  }

  // ---- Every config-driven module page ----
  for (const p of MODULE_PAGES) {
    test(`ModulePage · ${p.group} · ${p.title}`, wrap(p.path, <ModulePage config={p} />))
  }

  // ---- Filter integration: the rendered report page must reflect the URL filter ----
  try {
    const tb = MODULE_PAGES.find((p) => p.path === '/accounting/trial-balance')!
    const html = renderToString(wrap('/accounting/trial-balance?period=2025-11&branch=BR2', <ModulePage config={tb} />))
    const expected = ['Branch 2 – Bauang', 'November 2025', 'demo allocation']
    const missing = expected.filter((s) => !html.includes(s))
    results.push({ name: 'Filter UI · trial balance (BR2 · Nov 2025)', ok: missing.length === 0, error: missing.length ? `missing from rendered output: ${missing.join(', ')}` : undefined })
  } catch (e) {
    results.push({ name: 'Filter UI · trial balance (BR2 · Nov 2025)', ok: false, error: e instanceof Error ? e.message : String(e) })
  }

  // ---- Member column content check ----
  try {
    const page = MODULE_PAGES.find((p) => p.path === '/loans/amortization')!
    const html = renderToString(wrap('/loans/amortization', <ModulePage config={page} />))
    results.push({ name: 'DataTable member column renders names', ok: html.includes('Maria Elena B. Dela Cruz'), error: 'member names missing from the rendered table' })
  } catch (e) {
    results.push({ name: 'DataTable member column renders names', ok: false, error: e instanceof Error ? e.message : String(e) })
  }

  return results
}
