import {
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  Boxes,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  CreditCard,
  Download,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Receipt,
  ReceiptText,
  RefreshCcw,
  ScanLine,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
  Wallet,
} from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ChartCard } from '../../components/Charts'
import { DataTable } from '../../components/DataTable'
import type { Row } from '../../components/DataTable'
import { Tabs } from '../../components/ui'
import { Avatar, Badge, Button, ConfirmDialog, Field, Modal, useToast } from '../../components/ui'
import { csvDownload, peso, shortDate } from '../../lib/format'
import { DEMO_NOW, STORE_DEMO_PIN, STORE_USERS, creditLimit, creditUsed, memberById, useDemo } from '../../store/demoStore'
import type { MemberRecord } from '../../store/demoStore'
import { DemoAccountCard, LoginLayout } from '../shared/LoginLayout'

/* --------------------------------- helpers -------------------------------- */

const ALL = ['Cashier', 'Store Supervisor', 'Store Manager']

const STORE_NAV = [
  { label: 'Dashboard', path: '/consumer-store', icon: LayoutDashboard, roles: ALL, end: true },
  { label: 'POS', path: '/consumer-store/pos', icon: ScanLine, roles: ALL },
  { label: 'Online Orders', path: '/consumer-store/online-orders', icon: ShoppingBag, roles: ALL },
  { label: 'Products', path: '/consumer-store/products', icon: Package, roles: ['Store Supervisor', 'Store Manager'] },
  { label: 'Sales', path: '/consumer-store/sales', icon: ReceiptText, roles: ALL },
  { label: 'Inventory', path: '/consumer-store/inventory', icon: Boxes, roles: ['Store Supervisor', 'Store Manager'] },
  { label: 'Member Purchases', path: '/consumer-store/members', icon: Users, roles: ALL },
  { label: 'Cash Management', path: '/consumer-store/cash', icon: Wallet, roles: ALL },
  { label: 'Reports', path: '/consumer-store/reports', icon: BarChart3, roles: ['Store Supervisor', 'Store Manager'] },
  { label: 'Store Admin', path: '/consumer-store/admin', icon: Settings2, roles: ['Store Manager'] },
]

function SPage({ title, subtitle, actions, children }: { title: string; subtitle?: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-[18px] font-semibold tracking-[-0.01em] text-slate-900">{title}</h1>
          {subtitle && <p className="mt-0.5 text-[11.5px] text-slate-500">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-1.5">{actions}</div>}
      </div>
      {children}
    </div>
  )
}

function SCard({ title, subtitle, action, children, className = '' }: { title?: string; subtitle?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm ${className}`}>
      {(title || action) && (
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            {title && <h2 className="text-[12.5px] font-semibold text-slate-800">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-[10.5px] text-slate-400">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  )
}

function SStat({ label, value, hint, icon, tone = 'bg-brand-50 text-brand-600' }: { label: string; value: string; hint?: string; icon: React.ReactNode; tone?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
      <div className="flex items-start justify-between"><p className="text-[10px] font-medium text-slate-500">{label}</p><span className={`flex h-6 w-6 items-center justify-center rounded-md ${tone}`}>{icon}</span></div>
      <p className="num mt-1 text-[18px] font-semibold tracking-tight text-slate-900">{value}</p>
      {hint && <p className="text-[9.5px] text-slate-400">{hint}</p>}
    </div>
  )
}

const todaySales = <T extends { datetime: string }>(rows: T[]): T[] => rows.filter((s) => s.datetime.startsWith('2025-12-19'))

/* ---------------------------------- login --------------------------------- */

export function StoreLogin() {
  const { state, dispatch } = useDemo()
  const navigate = useNavigate()
  const [pin, setPin] = useState(STORE_DEMO_PIN)
  const [selected, setSelected] = useState(STORE_USERS[0].userId)
  const [error, setError] = useState('')
  if (state.storeSession) return <Navigate to="/consumer-store" replace />

  const signIn = (userId: string, demo = false) => {
    const user = STORE_USERS.find((u) => u.userId === userId)
    if (!user) return
    if (!demo && pin.trim().length < 4) {
      setError(`Enter the demo PIN (${STORE_DEMO_PIN}).`)
      return
    }
    dispatch({ type: 'STORE_LOGIN', user })
    navigate('/consumer-store')
  }

  return (
    <LoginLayout
      theme="store"
      appName="LOFT Consumer Store / POS"
      appSubtitle="Retail store and point-of-sale platform"
      headline="The cooperative store, running at full speed."
      description="A modern retail POS for the Loft Community Store – fast checkout, member credit, live inventory and clean end-of-day reports."
      features={['Fast cashier workflow with member pricing', 'Live inventory synchronized with the ERP', 'Member credit with supervisor authorization', 'Cash drawer, shifts and daily sales reports']}
      stats={[{ label: 'SKUs', value: '22' }, { label: 'Daily sales', value: '₱28K' }, { label: 'Terminals', value: '3' }]}
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-600">Store sign in</p>
          <h2 className="mt-1 text-[19px] font-semibold tracking-tight text-slate-900">Open the register</h2>
          <p className="mt-0.5 text-[11.5px] text-slate-500">Sign in with your cashier or manager account.</p>
        </div>
        <div className="space-y-1.5">
          {STORE_USERS.map((u, i) => (
            <DemoAccountCard key={u.userId} title={u.name} subtitle={`${u.role} · ${u.userId}`} meta={i === 0 ? 'POS' : i === 1 ? 'Stock' : 'Admin'} active={selected === u.userId} tone={i === 0 ? 'emerald' : i === 1 ? 'brand' : 'amber'} onClick={() => setSelected(u.userId)} />
          ))}
        </div>
        <div className="mt-3 space-y-3">
          <Field label="Store PIN" required hint={`Demo PIN: ${STORE_DEMO_PIN}`}>
            <input type="password" className="field-input" value={pin} onChange={(e) => { setPin(e.target.value); setError('') }} />
          </Field>
          {error && <p className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-[10.5px] text-rose-600">{error}</p>}
          <Button variant="primary" size="md" className="w-full" onClick={() => signIn(selected)}>Sign in to store</Button>
          <p className="text-center text-[9.5px] text-slate-400">No real authentication · demo permissions apply per role.</p>
        </div>
      </div>
    </LoginLayout>
  )
}

/* ---------------------------------- shell --------------------------------- */

export function StoreLayout() {
  const { state, dispatch } = useDemo()
  const navigate = useNavigate()
  const location = useLocation()
  const [moreOpen, setMoreOpen] = useState(false)
  const session = state.storeSession
  if (!session) return <Navigate to="/consumer-store/login" replace />

  const nav = STORE_NAV.filter((n) => n.roles.includes(session.role))
  const current = STORE_NAV.find((n) => (n.end ? location.pathname === n.path : location.pathname === n.path || location.pathname.startsWith(`${n.path}/`)))
  const restricted = current ? !current.roles.includes(session.role) : false
  const openShift = state.shifts.find((s) => s.status === 'Open')

  const logout = () => {
    dispatch({ type: 'STORE_LOGOUT' })
    navigate('/consumer-store/login')
  }

  return (
    <div className="min-h-screen bg-[#f5f7fa]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-3 px-4">
          <Link to="/consumer-store" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-navy-900 text-[13px] font-black text-white">L</span>
            <span className="leading-tight">
              <span className="block text-[13px] font-bold tracking-tight text-navy-900">LOFT STORE</span>
              <span className="block text-[8px] font-semibold uppercase tracking-[0.16em] text-emerald-600">Consumer Store · POS</span>
            </span>
          </Link>
          <span className="ml-1 hidden rounded-md bg-slate-100 px-2 py-0.5 text-[9.5px] font-medium text-slate-500 sm:inline">Main Store · San Fernando</span>

          <div className="ml-auto flex items-center gap-1.5">
            <Badge tone={openShift ? 'positive' : 'warning'} dot className="hidden sm:inline-flex">{openShift ? 'Shift open' : 'No shift'}</Badge>
            <Link to="/consumer-store/pos" className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Open POS"><ScanLine size={16} /></Link>
            <div className="relative">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-full border border-slate-200 py-0.5 pl-0.5 pr-2 hover:border-slate-300">
                  <Avatar name={session.name} size="xs" />
                  <span className="hidden text-left sm:block"><span className="block text-[10.5px] font-semibold leading-tight text-slate-700">{session.name.split(' ')[0]}</span><span className="block text-[8px] leading-tight text-slate-400">{session.role}</span></span>
                  <ChevronDown size={11} className="text-slate-400" />
                </summary>
                <div className="absolute right-0 z-50 mt-1.5 w-52 rounded-lg border border-slate-200 bg-white py-1 shadow-pop">
                  <div className="border-b border-slate-100 px-3 py-2"><p className="text-[11px] font-semibold text-slate-800">{session.name}</p><p className="text-[9.5px] text-slate-400">{session.role} · {session.userId}</p></div>
                  <Link to="/consumer-store/admin" className="flex items-center gap-2 px-3 py-1.5 text-[11px] text-slate-600 hover:bg-slate-50"><Settings2 size={12} /> Store settings</Link>
                  <Link to="/member-portal" className="flex items-center gap-2 px-3 py-1.5 text-[11px] text-slate-600 hover:bg-slate-50"><ArrowLeftRight size={12} /> Member Portal</Link>
                  <Link to="/dashboard/executive" className="flex items-center gap-2 px-3 py-1.5 text-[11px] text-slate-600 hover:bg-slate-50"><Store size={12} /> Coop ERP</Link>
                  <button onClick={logout} className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[11px] text-rose-600 hover:bg-rose-50"><LogOut size={12} /> Sign out</button>
                </div>
              </details>
            </div>
          </div>
        </div>
        <div className="mx-auto max-w-[1440px] px-2">
          <nav className="hidden items-center gap-0.5 overflow-x-auto md:flex">
            {nav.map((n) => (
              <NavLink key={n.path} to={n.path} end={n.end} className={({ isActive }) => `flex items-center gap-1.5 whitespace-nowrap rounded-t-md px-3 py-2 text-[11px] font-medium transition ${isActive ? 'bg-emerald-50/70 text-emerald-800 shadow-[inset_0_-2px_0_0_var(--color-emerald-600)]' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}>
                <n.icon size={13} /> {n.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] px-3 pb-20 pt-4 sm:px-4 md:pb-4">
        {restricted ? (
          <div className="mx-auto mt-12 max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600"><ShieldCheck size={22} /></div>
            <h2 className="mt-3 text-[14px] font-semibold text-slate-900">Restricted for your role</h2>
            <p className="mt-1 text-[12px] text-slate-500">The <b>{session.role}</b> role cannot open this screen. Sign in as a Store Supervisor or Store Manager to continue.</p>
            <Button className="mt-4" onClick={() => navigate('/consumer-store')}>Back to dashboard</Button>
          </div>
        ) : (
          <Outlet />
        )}
      </main>
      <footer className="mx-auto max-w-[1440px] px-4 pb-4 text-[9.5px] text-slate-400">
        LOFT Consumer Store / POS · Connected to LOFT COOP ERP · Demo build, no real payments.
      </footer>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        {[{ label: 'Home', path: '/consumer-store', icon: LayoutDashboard, end: true }, { label: 'POS', path: '/consumer-store/pos', icon: ScanLine }, { label: 'Sales', path: '/consumer-store/sales', icon: ReceiptText }, { label: 'Cash', path: '/consumer-store/cash', icon: Wallet }].map((i) => (
          <NavLink key={i.path} to={i.path} end={i.end} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[9px] font-medium ${isActive ? 'text-emerald-700' : 'text-slate-400'}`}>
            <i.icon size={17} /> {i.label}
          </NavLink>
        ))}
        <button onClick={() => setMoreOpen(true)} className="flex flex-col items-center gap-0.5 py-2 text-[9px] font-medium text-slate-400">
          <Menu size={17} /> More
        </button>
      </nav>

      {moreOpen && (
        <div className="fixed inset-0 z-40 md:hidden" onClick={() => setMoreOpen(false)}>
          <div className="absolute inset-0 bg-navy-950/50" />
          <div className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-white p-3" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-slate-200" />
            <div className="grid grid-cols-2 gap-1.5">
              {nav.map((n) => (
                <Link key={n.path} to={n.path} onClick={() => setMoreOpen(false)} className="flex items-center gap-2 rounded-lg border border-slate-100 px-2.5 py-2 text-[11px] text-slate-600">
                  <n.icon size={13} className="text-emerald-600" /> {n.label}
                </Link>
              ))}
            </div>
            <button onClick={() => { setMoreOpen(false); logout() }} className="mt-1.5 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[11px] text-rose-600">
              <LogOut size={13} /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/* -------------------------------- dashboard ------------------------------- */

export function StoreDashboard() {
  const { state } = useDemo()
  const todays = todaySales(state.posSales)
  const cash = todays.filter((s) => s.payment === 'Cash').reduce((s, x) => s + x.total, 0)
  const credit = todays.filter((s) => s.payment === 'Member Credit').reduce((s, x) => s + x.total, 0)
  const low = state.products.filter((p) => p.stock <= p.reorder)
  const byDay = Array.from(new Set(state.posSales.map((s) => s.datetime.slice(0, 10)))).sort().map((d) => ({ day: shortDate(d).replace(', 2025', ''), sales: state.posSales.filter((s) => s.datetime.startsWith(d)).reduce((t, s) => t + s.total, 0) }))
  return (
    <SPage title="Store Dashboard" subtitle="Daily sales, cash position and store activity · Main Store, San Fernando City">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <SStat label="Daily sales" value={peso(todays.reduce((s, x) => s + x.total, 0))} hint="Today · all terminals" icon={<CircleDollarSign size={12} />} />
        <SStat label="Transactions" value={String(todays.length)} hint="Today · average ₱331" icon={<Receipt size={12} />} tone="bg-sky-50 text-sky-600" />
        <SStat label="Cash sales" value={peso(cash)} hint="In the drawer" icon={<Wallet size={12} />} tone="bg-emerald-50 text-emerald-600" />
        <SStat label="Credit sales" value={peso(credit)} hint="Charged to members" icon={<CreditCard size={12} />} tone="bg-amber-50 text-amber-600" />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <ChartCard spec={{ type: 'bar', title: 'Sales performance', subtitle: 'Daily sales, last four days', currency: true, data: byDay, series: [{ key: 'sales', label: 'Sales', color: '#059669' }] }} />
          <SCard title="Recent transactions" subtitle="Latest POS activity" action={<Link to="/consumer-store/sales" className="text-[10px] font-medium text-emerald-700 hover:underline">View all →</Link>}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px]">
                <thead><tr className="border-b border-slate-200 text-[9px] uppercase tracking-wide text-slate-400"><th className="py-1.5">Receipt</th><th className="py-1.5">Customer</th><th className="py-1.5">Cashier</th><th className="py-1.5">Payment</th><th className="py-1.5 text-right">Total</th><th className="py-1.5 text-right">Status</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {state.posSales.slice(0, 6).map((s) => (
                    <tr key={s.id}><td className="py-1.5 font-mono text-[9.5px] text-slate-500">{s.receiptNo}</td><td className="py-1.5 text-slate-600">{s.memberName ?? 'Walk-in'}</td><td className="py-1.5 text-slate-400">{s.cashier}</td><td className="py-1.5"><Badge tone={s.payment === 'Cash' ? 'positive' : 'warning'}>{s.payment}</Badge></td><td className="num py-1.5 text-right">{peso(s.total)}</td><td className="py-1.5 text-right"><Badge>{s.status}</Badge></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SCard>
        </div>
        <div className="space-y-3">
          <SCard title="Current shift" subtitle="Cash drawer">
            {state.shifts.filter((s) => s.status === 'Open').map((s) => (
              <div key={s.id}>
                <p className="text-[11px] font-medium text-slate-700">{s.cashier} · {s.role}</p>
                <p className="font-mono text-[9px] text-slate-400">{s.id} · opened {s.opened.replace('T', ' ').slice(0, 16)}</p>
                {[['Opening cash', s.openingCash], ['Cash sales', s.cashSales], ['Cash in', s.cashIn], ['Cash out', s.cashOut]].map(([a, b]) => (
                  <p key={a as string} className="flex justify-between border-b border-slate-50 py-1 text-[10.5px] last:border-0"><span className="text-slate-400">{a}</span><span className="num text-slate-600">{peso(b as number)}</span></p>
                ))}
                <p className="flex justify-between py-1 text-[11px] font-semibold"><span>Expected drawer</span><span className="num">{peso(s.openingCash + s.cashSales + s.cashIn - s.cashOut)}</span></p>
                <Link to="/consumer-store/cash" className="mt-1 inline-block text-[10px] font-medium text-emerald-700 hover:underline">Open cash management →</Link>
              </div>
            ))}
          </SCard>
          <SCard title="Low-stock products" subtitle={`${low.length} below reorder point`} action={<Link to="/consumer-store/inventory" className="text-[10px] font-medium text-emerald-700 hover:underline">Manage →</Link>}>
            <div className="space-y-1.5">
              {low.slice(0, 5).map((p) => (
                <div key={p.code} className="flex items-center justify-between gap-2 border-b border-slate-50 pb-1.5 text-[10.5px] last:border-0 last:pb-0">
                  <span className="min-w-0 truncate text-slate-600">{p.name}</span>
                  <Badge tone={p.stock === 0 ? 'danger' : 'warning'}>{p.stock} {p.unit}</Badge>
                </div>
              ))}
            </div>
          </SCard>
          <SCard title="ERP synchronization" subtitle="Shared data layer">
            <p className="flex items-center justify-between text-[10.5px]"><span className="text-slate-400">Status</span><Badge tone="positive" dot>Connected</Badge></p>
            <p className="flex items-center justify-between text-[10.5px]"><span className="text-slate-400">Last sync</span><span className="text-slate-600">Dec 19 · 10:40 AM</span></p>
            <p className="flex items-center justify-between text-[10.5px]"><span className="text-slate-400">Pending records</span><span className="text-slate-600">0</span></p>
            <p className="mt-1 rounded-md bg-emerald-50 px-2 py-1 text-[9px] text-emerald-800">Sales, stock and member credit post to the ERP automatically.</p>
          </SCard>
        </div>
      </div>
    </SPage>
  )
}

/* --------------------------------- catalog -------------------------------- */

export function StoreProducts() {
  const { state } = useDemo()
  return (
    <SPage title="Product Catalog" subtitle="Master product list shared with the ERP inventory module">
      <DataTable
        config={{
          columns: [
            { key: 'code', label: 'SKU', type: 'mono' },
            { key: 'name', label: 'Product name' },
            { key: 'category', label: 'Category' },
            { key: 'barcode', label: 'Barcode', type: 'mono' },
            { key: 'price', label: 'Selling price', type: 'money', align: 'right' },
            { key: 'cost', label: 'Cost', type: 'money', align: 'right' },
            { key: 'stock', label: 'Available', type: 'number', align: 'right' },
            { key: 'status', label: 'Stock status', type: 'status' },
          ],
          rows: state.products.map((p) => ({ ...p, id: p.code, barcode: `4800${p.code.slice(-4)}${p.code.length}` })),
          hideAdd: true,
          readOnly: true,
          pageSize: 10,
          filters: [
            { key: 'category', label: 'Category', options: Array.from(new Set(state.products.map((p) => p.category))) },
            { key: 'status', label: 'Status', options: ['In Stock', 'Low Stock', 'Out of Stock'] },
          ],
          exportName: 'store-product-catalog',
        }}
      />
    </SPage>
  )
}

/* ---------------------------------- sales --------------------------------- */

export function StoreSales() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const [voidTarget, setVoidTarget] = useState<Row | null>(null)
  const canVoid = ['Store Supervisor', 'Store Manager'].includes(state.storeSession?.role ?? '')
  const completed = state.posSales.filter((s) => s.status === 'Completed')
  return (
    <SPage title="Sales Management" subtitle="Transaction history, details, returns and voided receipts">
      <div className="mb-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <SStat label="Gross sales" value={peso(state.posSales.reduce((s, x) => s + x.total, 0))} hint={`${state.posSales.length} receipts`} icon={<Receipt size={12} />} />
        <SStat label="Completed" value={String(completed.length)} hint="Posted to ERP" icon={<CheckCircle2 size={12} />} tone="bg-emerald-50 text-emerald-600" />
        <SStat label="Member credit" value={peso(state.posSales.filter((s) => s.payment === 'Member Credit').reduce((s, x) => s + x.total, 0))} hint="Charged to accounts" icon={<CreditCard size={12} />} tone="bg-amber-50 text-amber-600" />
        <SStat label="Voided" value={String(state.posSales.filter((s) => s.status === 'Voided').length)} hint="Stock restored" icon={<AlertTriangle size={12} />} tone="bg-rose-50 text-rose-600" />
      </div>
      <DataTable
        config={{
          columns: [
            { key: 'receiptNo', label: 'Receipt no.', type: 'mono' },
            { key: 'datetime', label: 'Date & time', type: 'date' },
            { key: 'memberName', label: 'Customer' },
            { key: 'cashier', label: 'Cashier' },
            { key: 'lines', label: 'Items', align: 'center', render: (r) => <span>{(r.lines as unknown[]).length} item(s)</span> },
            { key: 'payment', label: 'Payment' },
            { key: 'total', label: 'Total', type: 'money', align: 'right' },
            { key: 'status', label: 'Status', type: 'status' },
          ],
          rows: state.posSales.map((s) => ({ ...s, id: s.id, datetime: s.datetime.slice(0, 10), memberName: s.memberName ?? 'Walk-in customer' })),
          hideAdd: true,
          readOnly: true,
          pageSize: 10,
          filters: [{ key: 'payment', label: 'Payment', options: ['Cash', 'Member Credit'] }, { key: 'status', label: 'Status', options: ['Completed', 'Voided'] }],
          extraActions: canVoid ? [{ label: 'Void transaction', danger: true, onClick: (row) => setVoidTarget(row) }] : [],
          exportName: 'store-sales',
        }}
      />
      <ConfirmDialog
        open={!!voidTarget}
        onClose={() => setVoidTarget(null)}
        onConfirm={() => {
          if (voidTarget) {
            dispatch({ type: 'VOID_SALE', saleId: voidTarget.id, user: state.storeSession?.name ?? 'Supervisor' })
            toast({ tone: 'warning', title: 'Transaction voided', message: `${voidTarget.receiptNo} · stock restored and ERP notified.` })
          }
        }}
        title="Void this transaction?"
        tone="danger"
        confirmLabel="Void transaction"
        message={<div>Receipt <span className="font-mono">{String(voidTarget?.receiptNo)}</span> will be voided. Items return to stock and a reversal is logged for the ERP. This cannot be undone in the demo.</div>}
      />
    </SPage>
  )
}

/* -------------------------------- inventory ------------------------------- */

export function StoreInventory() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  return (
    <SPage title="Inventory" subtitle="Live stock from the shared ERP warehouse records" actions={<Button size="sm" icon={<RefreshCcw size={12} />} onClick={() => { dispatch({ type: 'UPDATE_APP', id: 'consumer-store', patch: { lastSync: DEMO_NOW, status: 'Operational' } }); toast({ tone: 'success', title: 'Inventory synchronized', message: 'Master data refreshed from LOFT COOP ERP (demo).' }) }}>Sync with ERP</Button>}>
      <div className="mb-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <SStat label="Total SKUs" value={String(state.products.length)} hint="Shared catalog" icon={<Package size={12} />} />
        <SStat label="Stock value" value={peso(state.products.reduce((s, p) => s + p.stock * p.cost, 0))} hint="At cost" icon={<CircleDollarSign size={12} />} tone="bg-emerald-50 text-emerald-600" />
        <SStat label="Low stock" value={String(state.products.filter((p) => p.stock > 0 && p.stock <= p.reorder).length)} hint="Reorder soon" icon={<AlertTriangle size={12} />} tone="bg-amber-50 text-amber-600" />
        <SStat label="Out of stock" value={String(state.products.filter((p) => p.stock === 0).length)} hint="Unavailable" icon={<AlertTriangle size={12} />} tone="bg-rose-50 text-rose-600" />
      </div>
      <div className="mb-3 grid gap-3 lg:grid-cols-[1fr_300px]">
        <SCard title="Stock on hand" subtitle="Available inventory by product">
          <div className="max-h-[320px] overflow-auto">
            <table className="w-full text-left text-[11px]">
              <thead className="sticky top-0 bg-white"><tr className="border-b border-slate-200 text-[9px] uppercase tracking-wide text-slate-400"><th className="py-1.5">Product</th><th className="py-1.5">Warehouse</th><th className="py-1.5 text-right">On hand</th><th className="py-1.5 text-right">Reorder at</th><th className="py-1.5">Status</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {state.products.map((p) => (
                  <tr key={p.code}><td className="py-1.5 pr-2 font-medium text-slate-700">{p.name}</td><td className="py-1.5 pr-2 text-slate-400">{p.warehouse}</td><td className="num py-1.5 pr-2 text-right">{p.stock} {p.unit}</td><td className="num py-1.5 pr-2 text-right text-slate-400">{p.reorder}</td><td className="py-1.5"><Badge>{p.status}</Badge></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </SCard>
        <div className="space-y-3">
          <SCard title="Synchronization" subtitle="ERP master data">
            <p className="flex justify-between text-[10.5px]"><span className="text-slate-400">Connection</span><Badge tone="positive" dot>Online</Badge></p>
            <p className="flex justify-between text-[10.5px]"><span className="text-slate-400">Last sync</span><span className="text-slate-600">Dec 19 · 10:40 AM</span></p>
            <p className="flex justify-between text-[10.5px]"><span className="text-slate-400">Products</span><span className="text-slate-600">{state.products.length}</span></p>
            <p className="flex justify-between text-[10.5px]"><span className="text-slate-400">Failed records</span><span className="text-slate-600">0</span></p>
            <p className="mt-1.5 rounded-md bg-slate-50 px-2 py-1 text-[9px] text-slate-500">One catalog, shared with the ERP – no duplicate products.</p>
          </SCard>
          <SCard title="Recent stock movement" subtitle="Latest changes">
            {state.movements.slice(0, 6).map((m) => (
              <div key={m.id} className="flex items-center justify-between border-b border-slate-50 py-1 text-[10px] last:border-0">
                <div className="min-w-0"><p className="truncate font-medium text-slate-600">{m.name}</p><p className="text-[8.5px] text-slate-400">{m.reference} · {m.user}</p></div>
                <span className={`num font-semibold ${m.qty < 0 ? 'text-rose-500' : 'text-emerald-600'}`}>{m.qty > 0 ? '+' : ''}{m.qty}</span>
              </div>
            ))}
          </SCard>
        </div>
      </div>
    </SPage>
  )
}

/* ----------------------------- member purchases --------------------------- */

export function StoreMembers() {
  const { state } = useDemo()
  const toast = useToast()
  const [memberId, setMemberId] = useState(state.members[0]?.id ?? '')
  const [statement, setStatement] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const member = memberById(state, memberId) as MemberRecord | undefined
  const purchases = state.posSales.filter((s) => s.memberId === memberId)
  const limit = member ? creditLimit(state, member) : 0
  const used = member ? creditUsed(state, member) : 0
  return (
    <SPage title="Member Purchases" subtitle="Look up members, their store history and authorized credit">
      <div className="mb-3 rounded-xl border border-slate-200 bg-white p-3">
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-[10px] text-slate-500">Member
            <select value={memberId} onChange={(e) => setMemberId(e.target.value)} className="mt-0.5 block h-8 min-w-[260px] rounded-lg border border-slate-200 px-2 text-[11px] text-slate-700 outline-none focus:border-emerald-400">
              {state.members.slice(0, 10).map((m) => <option key={m.id} value={m.id}>{m.memberNo} · {m.name}</option>)}
            </select>
          </label>
          <Button size="sm" icon={<ShieldCheck size={12} />} onClick={() => setAuthOpen(true)}>Authorize credit</Button>
          <Button size="sm" icon={<ReceiptText size={12} />} onClick={() => setStatement(true)}>Purchase statement</Button>
        </div>
      </div>
      {member && (
        <div className="mb-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <SStat label="Member" value={member.name.split(' ')[0] + ' ' + member.name.split(' ').slice(-1)} hint={`${member.memberNo} · ${member.status}`} icon={<Users size={12} />} />
          <SStat label="Credit limit" value={peso(limit)} hint="20% of share capital" icon={<CreditCard size={12} />} tone="bg-sky-50 text-sky-600" />
          <SStat label="Credit used" value={peso(used)} hint={`${purchases.filter((p) => p.payment === 'Member Credit').length} credit sale(s)`} icon={<Wallet size={12} />} tone="bg-amber-50 text-amber-600" />
          <SStat label="Available credit" value={peso(Math.max(0, limit - used))} hint="For store purchases" icon={<CheckCircle2 size={12} />} tone="bg-emerald-50 text-emerald-600" />
        </div>
      )}
      <SCard title="Purchase history" subtitle={member?.name}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px]">
            <thead><tr className="border-b border-slate-200 text-[9px] uppercase tracking-wide text-slate-400"><th className="py-1.5">Receipt</th><th className="py-1.5">Date</th><th className="py-1.5">Items</th><th className="py-1.5">Payment</th><th className="py-1.5 text-right">Total</th><th className="py-1.5 text-right">Status</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {purchases.map((p) => (
                <tr key={p.id}><td className="py-1.5 font-mono text-[9.5px] text-slate-500">{p.receiptNo}</td><td className="py-1.5 text-slate-400">{shortDate(p.datetime.slice(0, 10))}</td><td className="py-1.5 text-slate-500">{p.lines.length} item(s)</td><td className="py-1.5"><Badge tone={p.payment === 'Cash' ? 'positive' : 'warning'}>{p.payment}</Badge></td><td className="num py-1.5 text-right">{peso(p.total)}</td><td className="py-1.5 text-right"><Badge>{p.status}</Badge></td></tr>
              ))}
              {purchases.length === 0 && <tr><td colSpan={6} className="py-6 text-center text-[10.5px] text-slate-400">No store purchases yet for this member.</td></tr>}
            </tbody>
          </table>
        </div>
      </SCard>

      <Modal open={authOpen} onClose={() => setAuthOpen(false)} title="Authorize member credit" description="Supervisor authorization for store credit." size="sm" footer={<><Button onClick={() => setAuthOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => { setAuthOpen(false); toast({ tone: 'success', title: 'Credit authorized (demo)', message: `${member?.name} · available ${peso(Math.max(0, limit - used))}` }) }}>Authorize</Button></>}>
        <div className="space-y-2.5">
          <div className="rounded-lg bg-slate-50 p-3 text-[11px]">
            <p className="flex justify-between"><span className="text-slate-500">Member</span><span className="font-medium">{member?.name}</span></p>
            <p className="flex justify-between"><span className="text-slate-500">Credit limit</span><span className="num">{peso(limit)}</span></p>
            <p className="flex justify-between"><span className="text-slate-500">Used</span><span className="num">{peso(used)}</span></p>
            <p className="flex justify-between"><span className="text-slate-500">Available</span><span className="num font-semibold text-emerald-600">{peso(Math.max(0, limit - used))}</span></p>
          </div>
          <Field label="Supervisor PIN"><input type="password" className="field-input" placeholder="Demo PIN 2468" /></Field>
          <p className="text-[9.5px] text-slate-400">Credit follows the cooperative's configured credit policy.</p>
        </div>
      </Modal>

      <Modal open={statement} onClose={() => setStatement(false)} title="Member Purchase Statement" description="Demo document · printable" size="md" footer={<><Button onClick={() => setStatement(false)}>Close</Button><Button variant="primary" onClick={() => { toast({ tone: 'info', title: 'Print (demo)' }); setStatement(false) }}>Print</Button></>}>
        <div className="rounded-md border border-slate-200 p-5 text-[10.5px]">
          <div className="flex justify-between border-b-2 border-navy-900 pb-2"><div><p className="text-[11px] font-bold text-navy-900">LOFT COMMUNITY MULTI-PURPOSE COOPERATIVE</p><p className="text-[8.5px] text-slate-500">Consumer Store · San Fernando City, La Union</p></div><p className="text-[9px] font-bold uppercase">Member Statement</p></div>
          <div className="mt-2 grid grid-cols-2 gap-1"><p><span className="text-slate-400">Member:</span> {member?.name}</p><p><span className="text-slate-400">Member no.:</span> {member?.memberNo}</p><p><span className="text-slate-400">As of:</span> Dec 19, 2025</p><p><span className="text-slate-400">Credit balance:</span> {peso(used)}</p></div>
          <table className="mt-2 w-full border-collapse text-[9.5px]">
            <tbody>
              {purchases.map((p) => (
                <tr key={p.id} className="border-b border-slate-100"><td className="py-0.5">{shortDate(p.datetime.slice(0, 10))}</td><td className="py-0.5">{p.receiptNo}</td><td className="py-0.5">{p.payment}</td><td className="num py-0.5 text-right">{peso(p.total)}</td></tr>
              ))}
              <tr className="border-y border-slate-300 font-semibold"><td className="py-1" colSpan={3}>TOTAL OUTSTANDING CREDIT</td><td className="num py-1 text-right">{peso(used)}</td></tr>
            </tbody>
          </table>
          <p className="mt-2 text-[8px] text-slate-400">Demo statement only · not an official BIR document · not valid for tax purposes.</p>
        </div>
      </Modal>
    </SPage>
  )
}

/* ------------------------------ cash management --------------------------- */

export function StoreCash() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const shift = state.shifts.find((s) => s.status === 'Open')
  const [cashOpen, setCashOpen] = useState(false)
  const [cashKind, setCashKind] = useState<'in' | 'out'>('in')
  const [amount, setAmount] = useState('500')
  const [counted, setCounted] = useState('')
  const [eod, setEod] = useState(false)
  const expected = shift ? shift.openingCash + shift.cashSales + shift.cashIn - shift.cashOut : 0

  return (
    <SPage title="Cash Management" subtitle="Cash drawer, shift control, reconciliation and end-of-day" actions={<Button size="sm" icon={<ReceiptText size={12} />} onClick={() => setEod(true)}>End-of-day report</Button>}>
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <SStat label="Open shift" value={shift?.id ?? 'None'} hint={shift ? `${shift.cashier} · since 8:00 AM` : 'Open a shift to start'} icon={<Wallet size={12} />} />
        <SStat label="Opening cash" value={peso(shift?.openingCash ?? 0)} hint="Cash on hand at open" icon={<CircleDollarSign size={12} />} tone="bg-sky-50 text-sky-600" />
        <SStat label="Expected drawer" value={peso(expected)} hint="Opening + sales + in − out" icon={<Receipt size={12} />} tone="bg-emerald-50 text-emerald-600" />
        <SStat label="Cash movement" value={peso((shift?.cashIn ?? 0) - (shift?.cashOut ?? 0))} hint="Net cash in/out" icon={<ArrowLeftRight size={12} />} tone="bg-amber-50 text-amber-600" />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <SCard title="Cash drawer" subtitle="Current session">
            {shift ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  {[['Opening cash', shift.openingCash], ['Cash sales', shift.cashSales], ['Cash in', shift.cashIn], ['Cash out', shift.cashOut]].map(([a, b]) => (
                    <p key={a as string} className="flex justify-between border-b border-slate-50 py-1.5 text-[11px] last:border-0"><span className="text-slate-400">{a}</span><span className="num text-slate-700">{peso(b as number)}</span></p>
                  ))}
                  <p className="flex justify-between py-1.5 text-[12px] font-semibold"><span>Expected in drawer</span><span className="num">{peso(expected)}</span></p>
                </div>
                <div>
                  <Field label="Counted cash (₱)" hint="Physical count at the drawer"><input className="field-input num" value={counted} onChange={(e) => setCounted(e.target.value)} placeholder={expected.toFixed(2)} /></Field>
                  <div className="mt-2 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-[11px]">
                    <span className="text-slate-500">Variance</span>
                    <span className={`num font-semibold ${Math.abs((Number(counted) || 0) - expected) > 100 ? 'text-rose-600' : 'text-emerald-600'}`}>{peso((Number(counted) || 0) - expected)}</span>
                  </div>
                  <div className="mt-2 flex gap-1.5">
                    <Button size="sm" onClick={() => { setCashKind('in'); setCashOpen(true) }}>Cash in</Button>
                    <Button size="sm" onClick={() => { setCashKind('out'); setCashOpen(true) }}>Cash out</Button>
                    <Button size="sm" variant="danger" className="ml-auto" onClick={() => { if (!counted) { toast({ tone: 'error', title: 'Enter counted cash' }); return } dispatch({ type: 'CLOSE_SHIFT', shiftId: shift.id, counted: Number(counted) }); toast({ tone: 'success', title: 'Shift closed', message: `Variance ${peso((Number(counted) || 0) - expected)}` }) }}>Close shift</Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center">
                <p className="text-[11.5px] text-slate-400">No open shift.</p>
                <Button variant="primary" className="mt-2" onClick={() => { dispatch({ type: 'OPEN_SHIFT', shift: { id: `SH-2025-0${389}`, cashier: state.storeSession?.name ?? 'Cashier', role: state.storeSession?.role ?? 'Cashier', opened: DEMO_NOW, closed: null, openingCash: 5000, cashIn: 0, cashOut: 0, cashSales: 0, status: 'Open' } }); toast({ tone: 'success', title: 'Shift opened', message: 'Opening cash ₱5,000.00' }) }}>Open shift</Button>
              </div>
            )}
          </SCard>
          <SCard title="Shift history" subtitle="Recent cashier sessions">
            <table className="w-full text-left text-[11px]">
              <thead><tr className="border-b border-slate-200 text-[9px] uppercase tracking-wide text-slate-400"><th className="py-1.5">Shift</th><th className="py-1.5">Cashier</th><th className="py-1.5">Opened</th><th className="py-1.5 text-right">Cash sales</th><th className="py-1.5 text-right">Variance</th><th className="py-1.5 text-right">Status</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {state.shifts.map((s) => (
                  <tr key={s.id}><td className="py-1.5 font-mono text-[9.5px] text-slate-500">{s.id}</td><td className="py-1.5 text-slate-600">{s.cashier}</td><td className="py-1.5 text-slate-400">{s.opened.replace('T', ' ').slice(0, 10)}</td><td className="num py-1.5 text-right">{peso(s.cashSales)}</td><td className={`num py-1.5 text-right ${(s.variance ?? 0) < 0 ? 'text-rose-500' : 'text-emerald-600'}`}>{s.variance === undefined ? '—' : peso(s.variance)}</td><td className="py-1.5 text-right"><Badge>{s.status}</Badge></td></tr>
                ))}
              </tbody>
            </table>
          </SCard>
        </div>
        <div className="space-y-3">
          <SCard title="Reconciliation" subtitle="Drawer summary">
            {[['Expected drawer', expected], ['Counted cash', Number(counted) || 0], ['Variance', (Number(counted) || 0) - expected]].map(([a, b], i) => (
              <p key={a as string} className={`flex justify-between py-1.5 text-[11px] ${i === 2 ? 'border-t border-slate-200 font-semibold' : 'border-b border-slate-50'}`}><span className={i === 2 ? 'text-slate-800' : 'text-slate-400'}>{a}</span><span className="num text-slate-700">{peso(b as number)}</span></p>
            ))}
            <p className="mt-2 rounded-md bg-amber-50 px-2 py-1 text-[9px] text-amber-800">Variances above ₱100 require a supervisor note.</p>
          </SCard>
          <SCard title="End of day" subtitle="Summary for the open shift">
            <p className="flex justify-between text-[10.5px]"><span className="text-slate-400">Transactions</span><span>{state.posSales.filter((s) => s.status === 'Completed').length}</span></p>
            <p className="flex justify-between text-[10.5px]"><span className="text-slate-400">Gross sales</span><span className="num">{peso(state.posSales.filter((s) => s.status === 'Completed').reduce((t, s) => t + s.total, 0))}</span></p>
            <p className="flex justify-between text-[10.5px]"><span className="text-slate-400">Cash sales</span><span className="num">{peso(state.posSales.filter((s) => s.payment === 'Cash' && s.status === 'Completed').reduce((t, s) => t + s.total, 0))}</span></p>
            <p className="flex justify-between text-[10.5px]"><span className="text-slate-400">Credit sales</span><span className="num">{peso(state.posSales.filter((s) => s.payment === 'Member Credit' && s.status === 'Completed').reduce((t, s) => t + s.total, 0))}</span></p>
            <Button size="sm" className="mt-2 w-full" onClick={() => setEod(true)}>Generate report</Button>
          </SCard>
        </div>
      </div>

      <Modal open={cashOpen} onClose={() => setCashOpen(false)} title={cashKind === 'in' ? 'Cash in' : 'Cash out'} description="Record a drawer movement." size="sm" footer={<><Button onClick={() => setCashOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => { dispatch({ type: 'CASH_MOVEMENT', kind: cashKind, amount: Number(amount) || 0, note: 'Drawer movement' }); toast({ tone: 'success', title: 'Cash movement recorded (demo)', message: `${cashKind === 'in' ? 'Cash in' : 'Cash out'} ${peso(Number(amount) || 0)}` }); setCashOpen(false) }}>Record</Button></>}>
        <div className="space-y-3">
          <Field label="Amount (₱)"><input className="field-input num" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
          <Field label="Reason"><select className="field-input"><option>{cashKind === 'in' ? 'Change fund replenishment' : 'Petty cash expense'}</option><option>Deposit to bank</option><option>Other</option></select></Field>
          <Field label="Note"><input className="field-input" placeholder="Optional note" /></Field>
        </div>
      </Modal>

      <Modal open={eod} onClose={() => setEod(false)} title="End-of-Day Report" description="Demo document · printable" size="md" footer={<><Button onClick={() => setEod(false)}>Close</Button><Button variant="primary" onClick={() => { toast({ tone: 'info', title: 'Print (demo)' }); setEod(false) }}>Print</Button></>}>
        <div className="rounded-md border border-slate-200 p-5 text-[10.5px]">
          <div className="flex justify-between border-b-2 border-navy-900 pb-2"><div><p className="text-[11px] font-bold text-navy-900">{state.settings.receiptHeader}</p><p className="text-[8.5px] text-slate-500">San Fernando City, La Union</p></div><div className="text-right"><p className="text-[9px] font-bold uppercase">Z-Reading (Demo)</p><p className="text-[8.5px] text-slate-500">December 19, 2025</p></div></div>
          <div className="mt-2 grid grid-cols-2 gap-1"><p>Terminal: ST-01</p><p>Cashier: {state.storeSession?.name}</p><p>Shift: {shift?.id ?? 'None'}</p><p>Generated: 10:42 AM</p></div>
          <table className="mt-2 w-full border-collapse text-[9.5px]">
            <tbody>
              {[['Opening cash', shift?.openingCash ?? 0], ['Cash sales', state.posSales.filter((s) => s.payment === 'Cash').reduce((t, s) => t + s.total, 0)], ['Member credit sales', state.posSales.filter((s) => s.payment === 'Member Credit').reduce((t, s) => t + s.total, 0)], ['Cash in', shift?.cashIn ?? 0], ['Cash out', shift?.cashOut ?? 0]].map(([a, b]) => (
                <tr key={a as string} className="border-b border-slate-100"><td className="py-1 text-slate-500">{a}</td><td className="num py-1 text-right">{peso(b as number)}</td></tr>
              ))}
              <tr className="border-y border-slate-300 font-semibold"><td className="py-1">EXPECTED CASH IN DRAWER</td><td className="num py-1 text-right">{peso(expected)}</td></tr>
            </tbody>
          </table>
          <p className="mt-2 text-[8px] text-slate-400">Demo report · not a BIR-compliant Z-reading. For presentation only.</p>
          <div className="mt-5 flex justify-between text-[8.5px] text-slate-500"><span className="border-t border-slate-400 pt-1">Cashier</span><span className="border-t border-slate-400 pt-1">Supervisor</span></div>
        </div>
      </Modal>
    </SPage>
  )
}

/* --------------------------------- reports -------------------------------- */

export function StoreReports() {
  const { state } = useDemo()
  const toast = useToast()
  const [period, setPeriod] = useState('All')
  const sales = state.posSales.filter((s) => s.status === 'Completed')
  const byProduct = state.products.map((p) => ({ name: p.name, qty: sales.flatMap((s) => s.lines).filter((l) => l.code === p.code).reduce((t, l) => t + l.qty, 0), amount: sales.flatMap((s) => s.lines).filter((l) => l.code === p.code).reduce((t, l) => t + l.qty * l.price, 0) })).filter((x) => x.qty > 0).sort((a, b) => b.amount - a.amount)
  const byCashier = Array.from(new Set(sales.map((s) => s.cashier))).map((c) => ({ name: c, count: sales.filter((s) => s.cashier === c).length, amount: sales.filter((s) => s.cashier === c).reduce((t, s) => t + s.total, 0) }))
  const cash = sales.filter((s) => s.payment === 'Cash').reduce((t, s) => t + s.total, 0)
  const credit = sales.filter((s) => s.payment === 'Member Credit').reduce((t, s) => t + s.total, 0)

  return (
    <SPage title="Store Reports" subtitle="Sales, product, cashier and payment-method performance" actions={<><select value={period} onChange={(e) => setPeriod(e.target.value)} className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-[11px] text-slate-600"><option>All</option><option>Today</option><option>This week</option></select><Button size="sm" icon={<Download size={12} />} onClick={() => { csvDownload('store-sales-report.csv', ['Receipt', 'Date', 'Cashier', 'Payment', 'Total'], sales.map((s) => [s.receiptNo, s.datetime, s.cashier, s.payment, s.total])); toast({ tone: 'success', title: 'CSV exported' }) }}>Export</Button></>}>
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <SStat label="Gross sales" value={peso(sales.reduce((t, s) => t + s.total, 0))} hint={`${sales.length} transactions`} icon={<CircleDollarSign size={12} />} />
        <SStat label="Cash" value={peso(cash)} hint={`${((cash / (cash + credit || 1)) * 100).toFixed(0)}% of sales`} icon={<Wallet size={12} />} tone="bg-emerald-50 text-emerald-600" />
        <SStat label="Member credit" value={peso(credit)} hint={`${((credit / (cash + credit || 1)) * 100).toFixed(0)}% of sales`} icon={<CreditCard size={12} />} tone="bg-amber-50 text-amber-600" />
        <SStat label="Average basket" value={peso(sales.reduce((t, s) => t + s.total, 0) / (sales.length || 1))} hint="Per receipt" icon={<Receipt size={12} />} tone="bg-sky-50 text-sky-600" />
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <ChartCard spec={{ type: 'bar', title: 'Top products by sales', subtitle: 'Gross amount', currency: true, data: byProduct.slice(0, 6).map((p) => ({ name: p.name.length > 16 ? `${p.name.slice(0, 15)}…` : p.name, amount: p.amount })), xKey: 'name', series: [{ key: 'amount', label: 'Sales', color: '#059669' }] }} />
        <ChartCard spec={{ type: 'donut', title: 'Payment method breakdown', subtitle: 'Share of sales amount', data: [{ name: 'Cash', value: cash }, { name: 'Member Credit', value: credit }], xKey: 'name', series: [{ key: 'value', label: 'Amount' }], currency: true }} />
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <SCard title="Product sales" subtitle="Quantity and amount sold">
          <table className="w-full text-left text-[11px]"><thead><tr className="border-b border-slate-200 text-[9px] uppercase tracking-wide text-slate-400"><th className="py-1.5">Product</th><th className="py-1.5 text-right">Qty</th><th className="py-1.5 text-right">Amount</th></tr></thead>
            <tbody className="divide-y divide-slate-100">{byProduct.map((p) => <tr key={p.name}><td className="py-1.5 text-slate-600">{p.name}</td><td className="num py-1.5 text-right">{p.qty}</td><td className="num py-1.5 text-right font-medium">{peso(p.amount)}</td></tr>)}</tbody></table>
        </SCard>
        <SCard title="Cashier performance" subtitle="Transactions handled">
          <table className="w-full text-left text-[11px]"><thead><tr className="border-b border-slate-200 text-[9px] uppercase tracking-wide text-slate-400"><th className="py-1.5">Cashier</th><th className="py-1.5 text-right">Txns</th><th className="py-1.5 text-right">Sales</th></tr></thead>
            <tbody className="divide-y divide-slate-100">{byCashier.map((c) => <tr key={c.name}><td className="py-1.5 text-slate-600">{c.name}</td><td className="num py-1.5 text-right">{c.count}</td><td className="num py-1.5 text-right font-medium">{peso(c.amount)}</td></tr>)}</tbody></table>
          <p className="mt-2 text-[9px] text-slate-400">Figures combine all terminals in the demo dataset.</p>
        </SCard>
      </div>
    </SPage>
  )
}

/* --------------------------------- admin ---------------------------------- */

export function StoreAdmin() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const [header, setHeader] = useState(state.settings.receiptHeader)
  const [footer, setFooter] = useState(state.settings.receiptFooter)
  const [discount, setDiscount] = useState(String(state.settings.posDiscount))
  const [vat, setVat] = useState(String(state.settings.vatRate))

  return (
    <SPage title="Store Administration" subtitle="Cashier accounts, POS configuration, payments and receipt settings">
      <Tabs
        tabs={[
          {
            id: 'users',
            label: 'Cashier accounts',
            content: (
              <SCard title="Store users" subtitle="Accounts connected to the POS" action={<Button size="xs" icon={<Plus size={11} />} onClick={() => toast({ tone: 'info', title: 'Add user (demo)', message: 'User provisioning is simulated.' })}>Add user</Button>}>
                <table className="w-full text-left text-[11px]"><thead><tr className="border-b border-slate-200 text-[9px] uppercase tracking-wide text-slate-400"><th className="py-1.5">User</th><th className="py-1.5">Role</th><th className="py-1.5">ID</th><th className="py-1.5">Last login</th><th className="py-1.5 text-right">Status</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {STORE_USERS.map((u, i) => (
                      <tr key={u.userId}><td className="py-2"><span className="flex items-center gap-2"><Avatar name={u.name} size="xs" /><span className="font-medium text-slate-700">{u.name}</span></span></td><td className="py-2 text-slate-500">{u.role}</td><td className="py-2 font-mono text-[9.5px] text-slate-400">{u.userId}</td><td className="py-2 text-slate-400">{['2025-12-19 08:00 AM', '2025-12-19 07:45 AM', '2025-12-18 05:10 PM'][i]}</td><td className="py-2 text-right"><Badge tone="positive">Active</Badge></td></tr>
                    ))}
                  </tbody></table>
                <p className="mt-2 text-[9px] text-slate-400">Cashiers can only access the POS, sales, member purchases and cash management. Store administration requires the Store Manager role.</p>
              </SCard>
            ),
          },
          {
            id: 'pos',
            label: 'POS configuration',
            content: (
              <SCard title="Terminal settings" subtitle="Applied to all POS terminals">
                <div className="grid max-w-2xl gap-3 sm:grid-cols-2">
                  <Field label="Terminal ID"><input className="field-input" defaultValue="ST-01" /></Field>
                  <Field label="Receipt prefix"><input className="field-input" defaultValue="POS" /></Field>
                  <Field label="Member discount (%)"><input className="field-input num" value={discount} onChange={(e) => setDiscount(e.target.value)} /></Field>
                  <Field label="VAT rate (%)" hint="Displayed as included in price"><input className="field-input num" value={vat} onChange={(e) => setVat(e.target.value)} /></Field>
                  <Field label="Allow member credit"><select className="field-input" defaultValue={state.settings.allowCredit ? 'Enabled' : 'Disabled'} onChange={(e) => dispatch({ type: 'UPDATE_SETTINGS', patch: { allowCredit: e.target.value === 'Enabled' } })}><option>Enabled</option><option>Disabled</option></select></Field>
                  <Field label="Credit authorization"><select className="field-input"><option>Supervisor PIN</option><option>Manager override</option></select></Field>
                </div>
                <Button variant="primary" className="mt-3" icon={<Settings2 size={12} />} onClick={() => { dispatch({ type: 'UPDATE_SETTINGS', patch: { posDiscount: Number(discount) || 5, vatRate: Number(vat) || 12 } }); toast({ tone: 'success', title: 'POS configuration saved (demo)' }) }}>Save configuration</Button>
              </SCard>
            ),
          },
          {
            id: 'payment',
            label: 'Payment configuration',
            content: (
              <SCard title="Payment methods" subtitle="Enabled at the POS">
                {[{ name: 'Cash', desc: 'Drawer payment · change computed', on: true }, { name: 'Member credit', desc: 'Charged to member account · requires authorization', on: state.settings.allowCredit }, { name: 'GCash', desc: 'Demo integration only in this build', on: false }, { name: 'Card', desc: 'Not available in the demo', on: false }].map((m) => (
                  <div key={m.name} className="flex items-center justify-between border-b border-slate-50 py-2 last:border-0">
                    <div><p className="text-[11px] font-medium text-slate-700">{m.name}</p><p className="text-[9.5px] text-slate-400">{m.desc}</p></div>
                    <Badge tone={m.on ? 'positive' : 'neutral'}>{m.on ? 'Enabled' : 'Disabled'}</Badge>
                  </div>
                ))}
              </SCard>
            ),
          },
          {
            id: 'receipt',
            label: 'Receipt settings',
            content: (
              <SCard title="Receipt template" subtitle="Printed at checkout (demo)">
                <div className="grid max-w-2xl gap-3">
                  <Field label="Receipt header"><input className="field-input" value={header} onChange={(e) => setHeader(e.target.value)} /></Field>
                  <Field label="Receipt footer"><input className="field-input" value={footer} onChange={(e) => setFooter(e.target.value)} /></Field>
                  <Field label="Paper size"><select className="field-input"><option>80mm thermal</option><option>58mm thermal</option><option>A4 invoice</option></select></Field>
                  <Field label="Show VAT breakdown"><select className="field-input"><option>Yes</option><option>No</option></select></Field>
                </div>
                <Button variant="primary" className="mt-3" icon={<ReceiptText size={12} />} onClick={() => { dispatch({ type: 'UPDATE_SETTINGS', patch: { receiptHeader: header, receiptFooter: footer } }); toast({ tone: 'success', title: 'Receipt settings saved (demo)' }) }}>Save receipt settings</Button>
              </SCard>
            ),
          },
        ]}
      />
    </SPage>
  )
}
