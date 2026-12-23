import { BrowserRouter, HashRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { ModulePage } from './components/ModulePage'
import { Button, ToastProvider } from './components/ui'
import { RoleProvider } from './lib/role'
import { DemoProvider } from './store/demoStore'
import { ConnectedApplications } from './apps/erp/ConnectedApplications'
import { ErpLogin } from './apps/erp/ErpLogin'
import { MobilePreview } from './apps/MobilePreview'
import { MemberDashboard, MemberLayout, MemberLogin, MemberMembership, MemberSavings, MemberShareCapital } from './apps/member/MemberApp'
import { MemberDocuments, MemberLoans, MemberNotifications, MemberPayments, MemberSettings, MemberSupport } from './apps/member/MemberPages'
import { MemberCart, MemberCheckout, MemberProduct, ShopResults } from './apps/member/MemberShop'
import { MarketplaceHome, MemberCategories, MemberVouchers } from './apps/member/MemberMarketplace'
import { MemberAccounts, MemberCard, MemberOrderTracking, MemberOrders, MemberProfileHub } from './apps/member/MemberHub'
import { LocalMarketplace, MarketListingDetail, MerchantStorefront } from './apps/member/MemberLocalMarket'
import { MemberInstallments } from './apps/member/MemberInstallments'
import { InstallmentFinancing } from './pages/InstallmentFinancing'
import { StoreAdmin, StoreCash, StoreDashboard, StoreInventory, StoreLayout, StoreLogin, StoreMembers, StoreProducts, StoreReports, StoreSales } from './apps/store/StoreApp'
import { StorePos } from './apps/store/StorePos'
import { StoreOnlineOrders } from './apps/store/StoreOnlineOrders'
import { ApprovalQueue, LoanDetail } from './pages/LoanDetail'
import { MemberProfile } from './pages/MemberProfile'
import { MemberTransactions } from './pages/MemberTransactions'
import { MembershipApplications } from './pages/MembershipApplications'
import { LoanApplications } from './pages/LoanApplications'
import { ShareCapitalLive } from './pages/ShareCapitalLive'
import { SavingsLive } from './pages/SavingsLive'
import { LoanPaymentsLive } from './pages/LoanPaymentsLive'
import { MarketplaceMerchants } from './pages/MarketplaceMerchants'
import { StockTracker } from './pages/StockTracker'
import { LoanProductsLive } from './pages/LoanProductsLive'
import { AccountingJournal } from './pages/AccountingJournal'
import { IntegrationMonitor } from './pages/IntegrationMonitor'
import { RolesPermissions } from './pages/RolesPermissions'
import { DemoConfiguration } from './pages/DemoConfiguration'
import { PosTerminal } from './pages/PosTerminal'
import { BranchDashboard, ExecutiveDashboard, FinancialDashboard, LoanPortfolioDashboard, MembershipDashboard } from './pages/Dashboards'
import { Workspace } from './pages/Workspace'
import { MODULE_PAGES } from './pages/registry'

function NotFound() {
  const navigate = useNavigate()
  return (
    <div className="card mx-auto mt-16 max-w-md p-8 text-center">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-600">404</p>
      <h1 className="mt-2 text-lg font-semibold text-slate-900">Screen not found</h1>
      <p className="mt-1 text-[12.5px] leading-relaxed text-slate-500">This demo route does not exist. Use the sidebar or the application switcher to explore LOFT COOP ERP, the Member Portal and the Consumer Store.</p>
      <Button variant="primary" className="mt-4" onClick={() => navigate('/dashboard/executive')}>Go to Executive Overview</Button>
    </div>
  )
}

export default function App({ demoStorageKey, hashRouting }: { demoStorageKey?: string; hashRouting?: boolean } = {}) {
  // A static file opened via file:// needs hash routing; the dev/preview server uses clean URLs.
  const Router = hashRouting || (typeof window !== 'undefined' && window.location.protocol === 'file:') ? HashRouter : BrowserRouter
  return (
    <Router>
      <RoleProvider>
        <ToastProvider>
          <DemoProvider storageKey={demoStorageKey}>
            <Routes>
              {/* LOFT COOP ERP (administration) */}
              <Route element={<AppShell />}>
                <Route path="/" element={<Navigate to="/dashboard/executive" replace />} />

                <Route path="/workspace" element={<Workspace />} />
                <Route path="/workspace/*" element={<Workspace />} />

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

                {/* Custom ERP experiences */}
                <Route path="/membership/members/:id" element={<MemberProfile />} />
                <Route path="/membership/applications" element={<MembershipApplications />} />
                <Route path="/membership/transactions" element={<MemberTransactions />} />
                <Route path="/loans/applications/:id" element={<LoanDetail />} />
                <Route path="/loans/applications" element={<LoanApplications />} />
                <Route path="/loans/payments" element={<LoanPaymentsLive />} />
                <Route path="/shares" element={<ShareCapitalLive />} />
                <Route path="/shares/accounts" element={<ShareCapitalLive />} />
                <Route path="/shares/contributions" element={<ShareCapitalLive />} />
                <Route path="/savings" element={<SavingsLive />} />
                <Route path="/savings/accounts" element={<SavingsLive />} />
                <Route path="/savings/transactions" element={<SavingsLive />} />
                <Route path="/savings/withdrawals" element={<SavingsLive />} />
                <Route path="/procurement/marketplace" element={<MarketplaceMerchants />} />
                <Route path="/inventory/stock-tracker" element={<StockTracker />} />
                <Route path="/loans/products" element={<LoanProductsLive />} />
                <Route path="/loans/installments" element={<InstallmentFinancing />} />
                <Route path="/loans/approvals" element={<ApprovalQueue />} />
                <Route path="/pos/terminal" element={<PosTerminal />} />
                <Route path="/admin/roles" element={<RolesPermissions />} />
                <Route path="/admin/demo" element={<DemoConfiguration />} />
                <Route path="/admin/connected-apps" element={<ConnectedApplications />} />
                <Route path="/admin/integration-monitor" element={<IntegrationMonitor />} />
                <Route path="/accounting/journal" element={<AccountingJournal />} />

                <Route path="*" element={<NotFound />} />
              </Route>

              {/* ERP sign-in (the ERP stays available at / for the existing demo flow) */}
              <Route path="/erp" element={<ErpLogin />} />
              <Route path="/erp/login" element={<ErpLogin />} />
              <Route path="/mobile-apps" element={<MobilePreview />} />

              {/* LOFT MEMBER PORTAL (standalone application) */}
              <Route path="/member-portal/login" element={<MemberLogin />} />
              <Route path="/member-portal" element={<MemberLayout />}>
                <Route index element={<MemberDashboard />} />
                <Route path="membership" element={<MemberMembership />} />
                <Route path="share-capital" element={<MemberShareCapital />} />
                <Route path="savings" element={<MemberSavings />} />
                <Route path="loans" element={<MemberLoans />} />
                <Route path="installments" element={<MemberInstallments />} />
                <Route path="payments" element={<MemberPayments />} />
                <Route path="notifications" element={<MemberNotifications />} />
                <Route path="documents" element={<MemberDocuments />} />
                <Route path="support" element={<MemberSupport />} />
                <Route path="settings" element={<MemberSettings />} />
                <Route path="home" element={<Navigate to="/member-portal" replace />} />
                <Route path="shop" element={<MarketplaceHome />} />
                <Route path="shop/search" element={<ShopResults />} />
                <Route path="shop/category/:category" element={<ShopResults />} />
                <Route path="categories" element={<MemberCategories />} />
                <Route path="vouchers" element={<MemberVouchers />} />
                <Route path="marketplace" element={<LocalMarketplace />} />
                <Route path="merchant/:id" element={<MerchantStorefront />} />
                <Route path="listing/:id" element={<MarketListingDetail />} />
                <Route path="product/:id" element={<MemberProduct />} />
                <Route path="cart" element={<MemberCart />} />
                <Route path="checkout" element={<MemberCheckout />} />
                <Route path="orders" element={<MemberOrders />} />
                <Route path="orders/:id" element={<MemberOrderTracking />} />
                <Route path="accounts" element={<MemberAccounts />} />
                <Route path="member-card" element={<MemberCard />} />
                <Route path="profile" element={<MemberProfileHub />} />
                <Route path="*" element={<Navigate to="/member-portal" replace />} />
              </Route>

              {/* LOFT CONSUMER STORE / POS (standalone application) */}
              <Route path="/consumer-store/login" element={<StoreLogin />} />
              <Route path="/consumer-store" element={<StoreLayout />}>
                <Route index element={<StoreDashboard />} />
                <Route path="pos" element={<StorePos />} />
                <Route path="online-orders" element={<StoreOnlineOrders />} />
                <Route path="products" element={<StoreProducts />} />
                <Route path="sales" element={<StoreSales />} />
                <Route path="inventory" element={<StoreInventory />} />
                <Route path="members" element={<StoreMembers />} />
                <Route path="cash" element={<StoreCash />} />
                <Route path="reports" element={<StoreReports />} />
                <Route path="admin" element={<StoreAdmin />} />
                <Route path="*" element={<Navigate to="/consumer-store" replace />} />
              </Route>

              {/* Legacy member portal URLs */}
              <Route path="/portal/*" element={<Navigate to="/member-portal" replace />} />
            </Routes>
          </DemoProvider>
        </ToastProvider>
      </RoleProvider>
    </Router>
  )
}
