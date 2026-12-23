import { ClipboardList, Coins, FileText, HandCoins, Link2, PiggyBank, ShoppingBag, Store, Users, ZoomIn, Boxes } from 'lucide-react'
import { useEffect, useState } from 'react'
import { HashRouter, Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { DemoProvider } from '../../src/store/demoStore'
import { RoleProvider } from '../../src/lib/role'
import { ToastProvider } from '../../src/components/ui'
import { ModulePage } from '../../src/components/ModulePage'
import { MEMBERSHIP_PAGES } from '../../src/pages/membership'
import { MembershipApplications } from '../../src/pages/MembershipApplications'
import { MemberTransactions } from '../../src/pages/MemberTransactions'
import { ShareCapitalLive } from '../../src/pages/ShareCapitalLive'
import { SavingsLive } from '../../src/pages/SavingsLive'
import { LoanApplications } from '../../src/pages/LoanApplications'
import { InstallmentFinancing } from '../../src/pages/InstallmentFinancing'
import { MarketplaceMerchants } from '../../src/pages/MarketplaceMerchants'
import { StockTracker } from '../../src/pages/StockTracker'
import { LoanProductsLive } from '../../src/pages/LoanProductsLive'
import { ConnectedApplications } from '../../src/apps/erp/ConnectedApplications'
import { MemberProfile } from '../../src/pages/MemberProfile'
import { LoanDetail } from '../../src/pages/LoanDetail'
import { MemberDashboard, MemberLayout, MemberLogin, MemberMembership, MemberSavings, MemberShareCapital } from '../../src/apps/member/MemberApp'
import { MemberDocuments, MemberLoans, MemberNotifications, MemberPayments, MemberSettings, MemberSupport } from '../../src/apps/member/MemberPages'
import { MemberCart, MemberCheckout, MemberProduct, ShopResults } from '../../src/apps/member/MemberShop'
import { MarketplaceHome, MemberCategories, MemberVouchers } from '../../src/apps/member/MemberMarketplace'
import { LocalMarketplace, MarketListingDetail, MerchantStorefront } from '../../src/apps/member/MemberLocalMarket'
import { MemberAccounts, MemberCard, MemberOrderTracking, MemberOrders, MemberProfileHub } from '../../src/apps/member/MemberHub'
import { MemberInstallments } from '../../src/apps/member/MemberInstallments'
import { StoreAdmin, StoreCash, StoreDashboard, StoreInventory, StoreLayout, StoreLogin, StoreMembers, StoreProducts, StoreReports, StoreSales } from '../../src/apps/store/StoreApp'
import { StorePos } from '../../src/apps/store/StorePos'
import { StoreOnlineOrders } from '../../src/apps/store/StoreOnlineOrders'
import { MobileAppPreview } from './MobileAppPreview'

// Isolated presentation dataset – never touches the main ERP demo data.
const STORAGE_KEY = 'loft-member-ecosystem-demo-v1'

const DESK_NAV = [
  { label: 'Member Directory', path: '/member-desk/directory', icon: Users },
  { label: 'Applications', path: '/member-desk/applications', icon: ClipboardList },
  { label: 'Transactions', path: '/member-desk/transactions', icon: FileText },
  { label: 'Share Capital', path: '/member-desk/shares', icon: Coins },
  { label: 'Savings', path: '/member-desk/savings', icon: PiggyBank },
  { label: 'Loans', path: '/member-desk/loans', icon: HandCoins },
  { label: 'Loan Products', path: '/member-desk/loan-products', icon: Coins },
  { label: 'Installments', path: '/member-desk/installments', icon: ShoppingBag },
  { label: 'Marketplace', path: '/member-desk/marketplace', icon: Store },
  { label: 'Stock Tracker', path: '/member-desk/stock', icon: Boxes },
  { label: 'Connected Apps', path: '/member-desk/connected', icon: Link2 },
]

const memberDirectory = MEMBERSHIP_PAGES.find((p) => p.path === '/membership/directory')!

function DemoBar({ textScale, onCycleText }: { textScale: number; onCycleText: () => void }) {
  const location = useLocation()
  const apps = [
    { label: 'Member App & Portal', path: '/member-portal/login', match: '/member-portal' },
    { label: 'Mobile App', path: '/mobile-apps', match: '/mobile-apps' },
    { label: 'ERP Member Desk', path: '/member-desk', match: '/member-desk' },
    { label: 'Consumer Store / POS', path: '/consumer-store', match: '/consumer-store' },
  ]
  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex h-8 items-center gap-1.5 overflow-x-auto whitespace-nowrap bg-navy-950 px-3 text-white">
      <span className="mr-1 text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">LOFT Member Ecosystem</span>
      {apps.map((a) => (
        <Link key={a.path} to={a.path} className={`rounded-md px-2 py-0.5 text-[10px] font-medium ${location.pathname.startsWith(a.match) ? 'bg-brand-600 text-white' : 'text-slate-300 hover:bg-white/10'}`}>
          {a.label}
        </Link>
      ))}
      <span className="hidden rounded bg-amber-400/15 px-1.5 py-0.5 text-[8px] font-bold tracking-wide text-amber-300 sm:inline">DEMO ONLY · NO BACKEND · ISOLATED DATA</span>
      <button onClick={onCycleText} title="Enlarge the interface for client presentations" className="ml-auto flex shrink-0 items-center gap-1 rounded bg-white/10 px-2 py-0.5 text-[9.5px] font-semibold text-white hover:bg-white/20">
        <ZoomIn size={10} /> Text {Math.round(textScale * 100)}%
      </button>
    </div>
  )
}

function MemberDeskLayout() {
  const location = useLocation()
  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-[13px] font-black text-white">L</span>
          <div>
            <p className="text-[12.5px] font-bold text-navy-900">LOFT COOP ERP · Member Desk</p>
            <p className="text-[9px] text-slate-400">Member-connected modules only · Main Office</p>
          </div>
          <span className="ml-auto rounded bg-amber-50 px-1.5 py-0.5 text-[8.5px] font-bold text-amber-700">DEMO · ISOLATED DATA</span>
        </div>
        <div className="mx-auto flex max-w-[1400px] gap-0.5 overflow-x-auto px-2">
          {DESK_NAV.map((n) => (
            <Link key={n.path} to={n.path} className={`flex items-center gap-1.5 whitespace-nowrap rounded-t-md px-3 py-2 text-[11px] font-medium ${location.pathname.startsWith(n.path) ? 'bg-brand-50 text-brand-800 shadow-[inset_0_-2px_0_0_var(--color-brand-600)]' : 'text-slate-500 hover:bg-slate-50'}`}>
              <n.icon size={12} /> {n.label}
            </Link>
          ))}
        </div>
      </header>
      <main className="mx-auto max-w-[1400px] px-4 py-4">
        <Outlet />
      </main>
    </div>
  )
}

export function MemberEcosystem() {
  const SCALES = [1, 1.1, 1.2, 1.3]
  const [embedded] = useState(() => typeof window !== 'undefined' && window.self !== window.top)
  const [textScale, setTextScale] = useState(() => {
    if (typeof window === 'undefined') return 1
    const saved = Number(window.localStorage.getItem('loft-demo-text-scale'))
    return SCALES.includes(saved) ? saved : 1
  })

  useEffect(() => {
    if (embedded) return
    document.documentElement.style.zoom = String(textScale)
    try {
      window.localStorage.setItem('loft-demo-text-scale', String(textScale))
    } catch {
      // ignore storage failures
    }
  }, [textScale, embedded])

  const cycleText = () => setTextScale((s) => SCALES[(SCALES.indexOf(s) + 1) % SCALES.length] ?? 1)

  return (
    <HashRouter>
      <RoleProvider>
        <ToastProvider>
          <DemoProvider storageKey={STORAGE_KEY}>
            <div className={`min-h-screen bg-slate-100 ${embedded ? '' : 'loft-with-demo-bar pt-8'}`}>
              {!embedded && <DemoBar textScale={textScale} onCycleText={cycleText} />}
              <Routes>
                <Route path="/" element={<Navigate to="/member-portal/login" replace />} />

                <Route path="/mobile-apps" element={<MobileAppPreview />} />

                {/* MOBILE APP / MEMBER PORTAL */}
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

                {/* ERP MEMBER DESK */}
                <Route path="/member-desk" element={<MemberDeskLayout />}>
                  <Route index element={<Navigate to="/member-desk/directory" replace />} />
                  <Route path="directory" element={<ModulePage config={memberDirectory} />} />
                  <Route path="applications" element={<MembershipApplications />} />
                  <Route path="transactions" element={<MemberTransactions />} />
                  <Route path="shares" element={<ShareCapitalLive />} />
                  <Route path="savings" element={<SavingsLive />} />
                  <Route path="loans" element={<LoanApplications />} />
                  <Route path="loan-products" element={<LoanProductsLive />} />
                  <Route path="installments" element={<InstallmentFinancing />} />
                  <Route path="marketplace" element={<MarketplaceMerchants />} />
                  <Route path="stock" element={<StockTracker />} />
                  <Route path="connected" element={<ConnectedApplications />} />
                  <Route path="member/:id" element={<MemberProfile />} />
                  <Route path="loan/:id" element={<LoanDetail />} />
                </Route>

                {/* Aliases used by links inside shared components */}
                <Route path="/membership/transactions" element={<Navigate to="/member-desk/transactions" replace />} />
                <Route path="/membership/applications" element={<Navigate to="/member-desk/applications" replace />} />
                <Route path="/membership/members/:id" element={<MemberProfile />} />
                <Route path="/procurement/marketplace" element={<Navigate to="/member-desk/marketplace" replace />} />
                <Route path="/loans/installments" element={<Navigate to="/member-desk/installments" replace />} />
                <Route path="/admin/connected-apps" element={<Navigate to="/member-desk/connected" replace />} />

                {/* CONSUMER STORE / POS */}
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

                <Route path="*" element={<Navigate to="/member-portal/login" replace />} />
              </Routes>
            </div>
          </DemoProvider>
        </ToastProvider>
      </RoleProvider>
    </HashRouter>
  )
}
