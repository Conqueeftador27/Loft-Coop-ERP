import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Bell,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Download,
  FileText,
  HandCoins,
  Landmark,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Package,
  Phone,
  PiggyBank,
  Plus,
  Printer,
  Receipt,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Store,
  Ticket,
  UserRound,
  Wallet,
  X,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ANNOUNCEMENTS } from '../../data/demo'
import { peso, shortDate } from '../../lib/format'
import {
  MEMBER_DEMO_PIN,
  PORTAL_MEMBER_IDS,
  ledgerFor,
  loansFor,
  memberById,
  memberByNo,
  nextDemoRef,
  notificationsFor,
  outstandingLoans,
  savingsFor,
  savingsTotal,
  shareFor,
  shareTotal,
  unreadCount,
  useDemo,
} from '../../store/demoStore'
import { Avatar, Badge, Button, Field, Modal, Progress, useToast } from '../../components/ui'
import { DemoAccountCard, LoginLayout } from '../shared/LoginLayout'
import { usePwaInstall } from './usePwaInstall'

/* --------------------------------- shared --------------------------------- */

export function MPageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
      <div>
        <h1 className="text-[18px] font-semibold tracking-[-0.01em] text-slate-900">{title}</h1>
        {subtitle && <p className="mt-0.5 text-[11.5px] text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-1.5">{actions}</div>}
    </div>
  )
}

export function MCard({ title, subtitle, action, children, className = '' }: { title?: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${className}`}>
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

export function MStat({ label, value, hint, icon, tone = 'bg-brand-50 text-brand-600' }: { label: string; value: string; hint?: string; icon: ReactNode; tone?: string }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-start justify-between">
        <p className="text-[9.5px] font-medium uppercase tracking-[0.08em] text-slate-400">{label}</p>
        <span className={`flex h-6.5 w-6.5 items-center justify-center rounded-lg ${tone}`}>{icon}</span>
      </div>
      <p className="num mt-1.5 text-[17px] font-semibold tracking-tight text-slate-900">{value}</p>
      {hint && <p className="mt-0.5 text-[9.5px] text-slate-400">{hint}</p>}
    </div>
  )
}

export function MTable({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-[11.5px]">
        <thead>
          <tr className="border-b border-slate-200 text-[9px] uppercase tracking-[0.06em] text-slate-400">
            {head.map((h) => <th key={h} className={`py-1.5 pr-3 font-semibold ${h.startsWith('!') ? 'text-right' : ''}`}>{h.replace('!', '')}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">{children}</tbody>
      </table>
    </div>
  )
}

export function DocModal({ open, onClose, title, subtitle, children }: { open: boolean; onClose: () => void; title: string; subtitle?: string; children: ReactNode }) {
  const toast = useToast()
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={subtitle}
      size="lg"
      footer={
        <>
          <Button onClick={onClose}>Close</Button>
          <Button variant="primary" icon={<Printer size={13} />} onClick={() => { toast({ tone: 'info', title: 'Print / PDF preview', message: 'Printing is simulated in this demo, no file is generated.' }); onClose() }}>
            Print / Download PDF
          </Button>
        </>
      }
    >
      <div className="print-area rounded-md border border-slate-200 p-6 text-[11px]">{children}</div>
    </Modal>
  )
}

export function DocLetterhead({ title, period, member }: { title: string; period: string; member: { name: string; memberNo: string; branch: string } }) {
  return (
    <>
      <div className="flex items-start justify-between border-b-2 border-navy-900 pb-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-[13px] font-black text-white">L</span>
          <div>
            <p className="text-[11px] font-bold text-navy-900">LOFT COMMUNITY MULTI-PURPOSE COOPERATIVE</p>
            <p className="text-[8.5px] text-slate-500">San Fernando City, La Union · TIN 009-482-117-000</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold uppercase tracking-wide">{title}</p>
          <p className="text-[8.5px] text-slate-500">{period}</p>
          <p className="text-[8px] text-slate-400">DEMO DOCUMENT</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-1 text-[10px]">
        <p><span className="text-slate-400">Member:</span> <span className="font-medium">{member.name}</span></p>
        <p><span className="text-slate-400">Member no.:</span> {member.memberNo}</p>
        <p><span className="text-slate-400">Branch:</span> {member.branch}</p>
        <p><span className="text-slate-400">Generated:</span> Dec 19, 2025</p>
      </div>
    </>
  )
}

/* --------------------------------- login ---------------------------------- */

const SITUATIONS: Record<string, string> = {
  'M-2016-0001': 'Savings + existing loan',
  'M-2019-0388': 'Share capital + savings',
  'M-2020-0531': 'Pending loan application',
}

export function MemberLogin() {
  const { state, dispatch } = useDemo()
  const navigate = useNavigate()
  const [memberNo, setMemberNo] = useState('10001')
  const [pin, setPin] = useState(MEMBER_DEMO_PIN)
  const [error, setError] = useState('')

  if (state.memberSessionId) return <Navigate to="/member-portal" replace />

  const accounts = PORTAL_MEMBER_IDS.map((id) => state.members.find((m) => m.id === id)).filter((m): m is NonNullable<typeof m> => Boolean(m))

  const signIn = (no: string, demo = false) => {
    const m = memberByNo(state, no)
    if (!m) {
      setError('Member number not found. Try demo accounts 10001, 10002 or 10003.')
      return
    }
    if (!demo && pin.trim().length < 4) {
      setError(`Enter your demo PIN (${MEMBER_DEMO_PIN}).`)
      return
    }
    dispatch({ type: 'MEMBER_LOGIN', memberId: m.id })
    navigate('/member-portal')
  }

  return (
    <LoginLayout
      theme="member"
      appName="LOFT Member Portal"
      appSubtitle="Member self-service portal"
      headline="Your cooperative, in your pocket."
      description="View your savings, share capital and loans, submit loan applications and request documents – anytime, on any device."
      features={['Real-time savings, shares and loan balances', 'Online loan application and status tracking', 'Statements, certificates and payment receipts', 'Secure access to your own records only']}
      stats={[{ label: 'Members', value: '2,500' }, { label: 'Savings', value: '₱18.5M' }, { label: 'Loans', value: '₱42M' }]}
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-600">Member sign in</p>
          <h2 className="mt-1 text-[22px] font-bold tracking-tight text-slate-900">Welcome back</h2>
          <p className="mt-0.5 text-[12.5px] text-slate-500">Use your member number and PIN to continue.</p>
        </div>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            signIn(memberNo)
          }}
        >
          <Field label="Member number" required>
            <input className="field-input" value={memberNo} onChange={(e) => { setMemberNo(e.target.value); setError('') }} placeholder="e.g. 10001" inputMode="numeric" />
          </Field>
          <Field label="PIN / password" required hint={`Demo PIN: ${MEMBER_DEMO_PIN}`}>
            <input className="field-input" type="password" value={pin} onChange={(e) => { setPin(e.target.value); setError('') }} />
          </Field>
          {error && <p className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-[10.5px] text-rose-600">{error}</p>}
          <Button type="submit" variant="primary" size="md" className="w-full">Sign in</Button>
        </form>
        <div className="my-4 flex items-center gap-2 text-[9px] uppercase tracking-wide text-slate-300">
          <span className="h-px flex-1 bg-slate-200" /> Demo accounts <span className="h-px flex-1 bg-slate-200" />
        </div>
        <div className="space-y-1.5">
          {accounts.map((a, i) => (
            <DemoAccountCard key={a.id} title={a.name} subtitle={`${a.memberNo} · ${SITUATIONS[a.id] ?? ''}`} meta={i === 0 ? 'Loan' : i === 1 ? 'Shares' : 'Pending'} tone={i === 0 ? 'brand' : i === 1 ? 'emerald' : 'amber'} onClick={() => signIn(a.memberNo, true)} />
          ))}
        </div>
        <p className="mt-3 flex items-center gap-1 text-[9.5px] text-slate-400"><ShieldCheck size={10} /> No real credentials are required in this demo.</p>
      </div>
    </LoginLayout>
  )
}

/* --------------------------------- shell ---------------------------------- */

const MEMBER_NAV = [
  { label: 'My Dashboard', path: '/member-portal', icon: LayoutDashboard, end: true },
  { label: 'Grocery Shop', path: '/member-portal/shop', icon: ShoppingBag },
  { label: 'Local Marketplace', path: '/member-portal/marketplace', icon: Store },
  { label: 'Shop Categories', path: '/member-portal/categories', icon: Package },
  { label: 'Voucher Center', path: '/member-portal/vouchers', icon: Ticket },
  { label: 'My Orders', path: '/member-portal/orders', icon: Package },
  { label: 'My Accounts', path: '/member-portal/accounts', icon: Wallet },
  { label: 'Digital Member Card', path: '/member-portal/member-card', icon: CreditCard },
  { label: 'My Membership', path: '/member-portal/membership', icon: UserRound },
  { label: 'My Share Capital', path: '/member-portal/share-capital', icon: Landmark },
  { label: 'My Savings & Deposits', path: '/member-portal/savings', icon: PiggyBank },
  { label: 'My Loans', path: '/member-portal/loans', icon: HandCoins },
  { label: 'Installment Shop', path: '/member-portal/installments', icon: ShoppingBag },
  { label: 'My Payments', path: '/member-portal/payments', icon: Receipt },
  { label: 'Notifications', path: '/member-portal/notifications', icon: Bell },
  { label: 'Documents', path: '/member-portal/documents', icon: FileText },
  { label: 'Help & Support', path: '/member-portal/support', icon: LifeBuoy },
  { label: 'Account Settings', path: '/member-portal/settings', icon: Settings },
]

function MemberNavList({ onNavigate, unread }: { onNavigate?: () => void; unread: number }) {
  return (
    <nav className="space-y-0.5">
      {MEMBER_NAV.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[11.5px] font-medium transition ${isActive ? 'bg-brand-50 text-brand-700 shadow-[inset_2px_0_0_0_var(--color-brand-600)]' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`
          }
        >
          <item.icon size={15} className="shrink-0" />
          <span className="flex-1">{item.label}</span>
          {item.path === '/member-portal/notifications' && unread > 0 && <span className="rounded-full bg-rose-500 px-1.5 text-[9px] font-semibold text-white">{unread}</span>}
          <ChevronRight size={11} className="text-slate-300 group-hover:text-slate-400" />
        </NavLink>
      ))}
    </nav>
  )
}

export function MemberLayout() {
  const { state, dispatch } = useDemo()
  const navigate = useNavigate()
  const location = useLocation()
  const member = memberById(state, state.memberSessionId)
  // Inside a device preview (or with ?app=1) always present the app layout.
  const embedded = typeof window !== 'undefined' && window.self !== window.top
  const appMode = embedded || new URLSearchParams(location.search).get('app') === '1'
  const [drawer, setDrawer] = useState(false)
  const [installHelp, setInstallHelp] = useState(false)
  const { canInstall, installed, install, online } = usePwaInstall()
  if (!member) return <Navigate to="/member-portal/login" replace />
  const unread = unreadCount(state, member)

  const logout = () => {
    dispatch({ type: 'MEMBER_LOGOUT' })
    navigate('/member-portal/login')
  }

  return (
    <div className="min-h-screen bg-[#f6f8fc]">
      <aside className={`fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-slate-200 bg-white ${appMode ? '' : 'lg:flex'}`}>
        <div className="flex items-center gap-2.5 px-4 py-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-navy-800 text-[13px] font-black text-white">L</span>
          <div>
            <p className="text-[12.5px] font-bold leading-tight tracking-tight text-navy-900">LOFT MEMBER</p>
            <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-brand-600">Portal</p>
          </div>
        </div>
        <div className="mx-3 mb-3 rounded-xl bg-gradient-to-br from-brand-50 to-sky-50 px-3 py-2 ring-1 ring-inset ring-brand-100/60">
          <p className="text-[9px] uppercase tracking-wide text-brand-700/60">Signed in as</p>
          <p className="truncate text-[11px] font-semibold text-brand-900">{member.name}</p>
          <p className="font-mono text-[9px] text-brand-700/70">Member {member.memberNo}</p>
        </div>
        <div className="nav-scroll flex-1 overflow-y-auto px-2.5">
          <MemberNavList unread={unread} />
        </div>
        <div className="border-t border-slate-100 p-3">
          <button onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[11px] font-medium text-slate-400 transition hover:bg-rose-50 hover:text-rose-600">
            <LogOut size={13} /> Sign out
          </button>
          <p className="mt-1 px-2.5 text-[8.5px] text-slate-300">Demo environment · v1.0</p>
        </div>
      </aside>

      <div className={appMode ? '' : 'lg:pl-[248px]'}>
        <header className={`${appMode ? 'relative bg-white' : 'sticky top-0 bg-white/95 backdrop-blur'} z-20 flex h-13 items-center gap-2 border-b border-slate-200 px-3 sm:px-5`}>
          <button onClick={() => setDrawer(true)} className={`rounded-md p-1.5 text-slate-500 hover:bg-slate-100 ${appMode ? '' : 'lg:hidden'}`} aria-label="Open menu">
            <Menu size={18} />
          </button>
          <div className={`flex items-center gap-1.5 ${appMode ? '' : 'lg:hidden'}`}>
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-brand-500 to-navy-800 text-[10px] font-black text-white">L</span>
            <span className="text-[11.5px] font-bold text-navy-900">LOFT MEMBER</span>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            {!installed && (
              <button onClick={() => { if (canInstall) void install(); else setInstallHelp(true) }} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Install app" title="Install app">
                <Download size={16} />
              </button>
            )}
            <Link to="/member-portal/notifications" className="relative rounded-md p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Notifications">
              <Bell size={16} />
              {unread > 0 && <span className="absolute right-0.5 top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-rose-500 px-0.5 text-[8px] font-bold text-white">{unread}</span>}
            </Link>
            <Link to="/member-portal/settings" className="flex items-center gap-1.5 rounded-full border border-slate-200 py-0.5 pl-0.5 pr-2 hover:border-slate-300">
              <Avatar name={member.name} size="xs" />
              <span className="hidden text-[10.5px] font-medium text-slate-600 sm:block">{member.name.split(' ')[0]}</span>
            </Link>
          </div>
        </header>

        {!online && (
          <div className="flex items-center justify-center gap-1.5 bg-amber-50 px-3 py-1 text-[10px] font-medium text-amber-800">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> You are offline – cached app data is shown.
          </div>
        )}

        <main className={`mx-auto w-full max-w-[1180px] px-3 pb-24 pt-4 sm:px-5 ${appMode ? '' : 'lg:pb-6'}`}>
          <Outlet />
        </main>
      </div>

      {/* Mobile drawer */}
      {drawer && (
        <div className={`fixed inset-0 z-50 ${appMode ? '' : 'lg:hidden'}`}>
          <div className="absolute inset-0 bg-navy-950/50" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[280px] flex-col bg-white shadow-pop">
            <div className="flex items-center justify-between px-4 py-4">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-navy-800 text-[13px] font-black text-white">L</span>
                <div><p className="text-[12px] font-bold text-navy-900">LOFT MEMBER</p><p className="text-[8px] uppercase tracking-[0.16em] text-brand-600">Portal</p></div>
              </div>
              <button onClick={() => setDrawer(false)} className="rounded p-1 text-slate-400 hover:bg-slate-100"><X size={16} /></button>
            </div>
            <div className="mx-3 mb-2 rounded-lg bg-brand-50 px-3 py-2 text-[11px] font-medium text-brand-800">{member.name} · {member.memberNo}</div>
            <div className="flex-1 overflow-y-auto px-2.5 pb-4">
              <MemberNavList unread={unread} onNavigate={() => setDrawer(false)} />
            </div>
            <button onClick={logout} className="mx-3 mb-4 flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-[11px] text-slate-500"><LogOut size={13} /> Sign out</button>
          </div>
        </div>
      )}

      {/* Mobile bottom bar */}
      <nav className={`fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur ${appMode ? '' : 'lg:hidden'}`}>
        {[
          { label: 'Home', path: '/member-portal/shop', icon: LayoutDashboard },
          { label: 'Categories', path: '/member-portal/categories', icon: Package },
          { label: 'Cart', path: '/member-portal/cart', icon: ShoppingCart },
          { label: 'Orders', path: '/member-portal/orders', icon: Package },
          { label: 'Account', path: '/member-portal/accounts', icon: UserRound },
        ].map((i) => (
          <NavLink key={i.path} to={i.path} className={({ isActive }) => `relative flex flex-col items-center gap-0.5 py-2 text-[9px] font-medium ${isActive ? 'text-brand-700' : 'text-slate-400'}`}>
            <span className="relative">
              <i.icon size={17} />
              {i.path === '/member-portal/cart' && state.cart.reduce((s, c) => s + c.qty, 0) > 0 && <span className="absolute -right-2 -top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-rose-500 px-0.5 text-[8px] font-bold text-white">{state.cart.reduce((s, c) => s + c.qty, 0)}</span>}
            </span>
            {i.label}
          </NavLink>
        ))}
      </nav>

      <Modal open={installHelp} onClose={() => setInstallHelp(false)} title="Install LOFT Member Portal" description="Add the portal to your home screen for an app-like experience." size="sm" footer={<Button onClick={() => setInstallHelp(false)}>Got it</Button>}>
        <div className="space-y-2.5 text-[11px] leading-relaxed text-slate-600">
          <div className="rounded-lg border border-slate-200 p-2.5">
            <p className="font-semibold text-slate-700">Android · Chrome / Edge</p>
            <p className="text-slate-500">Open the browser menu and choose <b>Install app</b> (or “Add to Home screen”).</p>
          </div>
          <div className="rounded-lg border border-slate-200 p-2.5">
            <p className="font-semibold text-slate-700">iPhone / iPad · Safari</p>
            <p className="text-slate-500">Tap <b>Share</b>, then <b>Add to Home Screen</b>.</p>
          </div>
          <div className="rounded-lg border border-slate-200 p-2.5">
            <p className="font-semibold text-slate-700">Desktop · Chrome</p>
            <p className="text-slate-500">Use the install icon in the address bar or the button above.</p>
          </div>
          <p className="text-[9.5px] text-slate-400">Installation requires HTTPS (the GitHub Pages deployment) or localhost. The app shell is cached for offline use after the first visit.</p>
        </div>
      </Modal>
    </div>
  )
}

/* ------------------------------- dashboard -------------------------------- */

export function MemberDashboard() {
  const { state } = useDemo()
  const member = memberById(state, state.memberSessionId)!
  const savings = savingsTotal(state, member)
  const shares = shareTotal(state, member)
  const loans = outstandingLoans(state, member)
  const ledger = ledgerFor(state, member).slice(0, 6)
  const notes = notificationsFor(state, member).slice(0, 3)
  const activeLoan = loansFor(state, member).find((l) => l.balance > 0 && !['Submitted', 'Rejected'].includes(l.status))
  const unread = unreadCount(state, member)

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-700 to-navy-900 p-5 text-white sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10.5px] text-white/60">Good morning,</p>
            <h1 className="text-[21px] font-semibold tracking-tight">{member.name.split(' ')[0]} {member.name.split(' ').slice(-1)[0]}</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[9.5px]">
              <span className="rounded-md bg-white/15 px-1.5 py-0.5 font-mono">Member {member.memberNo}</span>
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-400/20 px-1.5 py-0.5 text-emerald-200"><span className="h-1 w-1 rounded-full bg-emerald-300" /> {member.status}</span>
              <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-white/70">{member.branch}</span>
            </div>
          </div>
          <div className="rounded-xl bg-white/10 px-3 py-2 text-right ring-1 ring-inset ring-white/15 backdrop-blur">
            <p className="text-[8.5px] uppercase tracking-[0.14em] text-white/50">Total relationship value</p>
            <p className="num text-[18px] font-semibold">{peso(savings + shares)}</p>
            <p className="text-[8.5px] text-white/50">Savings + share capital</p>
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <MStat label="Share capital" value={peso(shares)} hint="Paid-up balance" icon={<Landmark size={12} />} tone="bg-violet-50 text-violet-600" />
        <MStat label="Savings balance" value={peso(savings)} hint={`${savingsFor(state, member).length} account(s)`} icon={<PiggyBank size={12} />} tone="bg-emerald-50 text-emerald-600" />
        <MStat label="Outstanding loans" value={peso(loans)} hint={`${loansFor(state, member).filter((l) => l.balance > 0).length} active account(s)`} icon={<HandCoins size={12} />} tone="bg-amber-50 text-amber-600" />
        <MStat label="Next amortization" value={activeLoan ? peso(activeLoan.amortization) : '—'} hint={activeLoan ? 'Due Dec 20, 2025' : 'No active loan'} icon={<CalendarClock size={12} />} tone="bg-sky-50 text-sky-600" />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {activeLoan && (
            <MCard title="Active loan" subtitle={`${activeLoan.product} · ${activeLoan.id}`} action={<Link to="/member-portal/loans" className="text-[10px] font-medium text-brand-600 hover:underline">View loans →</Link>}>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[['Outstanding', peso(activeLoan.balance)], ['Monthly', peso(activeLoan.amortization)], ['Rate', `${activeLoan.rate}% p.a.`], ['Term', `${activeLoan.term} mo`]].map(([a, b]) => (
                  <div key={a}><p className="text-[9px] uppercase tracking-wide text-slate-400">{a}</p><p className="num text-[12px] font-semibold text-slate-800">{b}</p></div>
                ))}
              </div>
              <div className="mt-2.5">
                <div className="mb-1 flex justify-between text-[9px] text-slate-400"><span>Repayment progress</span><span>{Math.round(((activeLoan.principal - activeLoan.balance) / activeLoan.principal) * 100)}%</span></div>
                <Progress value={((activeLoan.principal - activeLoan.balance) / activeLoan.principal) * 100} tone="bg-brand-500" />
              </div>
              <Link to="/member-portal/payments" className="mt-3 inline-flex h-7 items-center gap-1 rounded-lg bg-brand-600 px-2.5 text-[10.5px] font-medium text-white hover:bg-brand-700">Pay amortization <ChevronRight size={11} /></Link>
            </MCard>
          )}

          <MCard title="Recent transactions" subtitle="Savings, loans, shares and store purchases" action={<Link to="/member-portal/payments" className="text-[10px] font-medium text-brand-600 hover:underline">View all →</Link>}>
            <div className="divide-y divide-slate-100">
              {ledger.map((t) => (
                <div key={t.id} className="flex items-center gap-2.5 py-2 first:pt-0 last:pb-0">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${t.amount < 0 ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-600'}`}>{t.amount < 0 ? <ArrowUpRight size={12} /> : <ArrowDownLeft size={12} />}</span>
                  <div className="min-w-0 flex-1"><p className="truncate text-[11px] font-medium text-slate-700">{t.description}</p><p className="text-[9px] text-slate-400">{shortDate(t.date)} · {t.ref}</p></div>
                  <span className={`num text-[11px] font-semibold ${t.amount < 0 ? 'text-slate-700' : 'text-emerald-600'}`}>{t.amount < 0 ? '−' : '+'}{peso(Math.abs(t.amount))}</span>
                </div>
              ))}
            </div>
          </MCard>

          <MCard title="Quick actions" subtitle="Common member services">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[{ label: 'Apply for a loan', to: '/member-portal/loans', icon: HandCoins }, { label: 'Pay loan', to: '/member-portal/payments', icon: Banknote }, { label: 'Savings deposit', to: '/member-portal/savings', icon: PiggyBank }, { label: 'Get a statement', to: '/member-portal/documents', icon: FileText }].map((a) => (
                <Link key={a.label} to={a.to} className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 px-2 py-3 text-center text-[10px] font-medium text-slate-600 transition hover:border-brand-300 hover:bg-brand-50/40 hover:text-brand-700">
                  <a.icon size={16} /> {a.label}
                </Link>
              ))}
            </div>
          </MCard>
        </div>

        <div className="space-y-3">
          <MCard title="Notifications" subtitle={`${unread} unread`} action={<Link to="/member-portal/notifications" className="text-[10px] font-medium text-brand-600 hover:underline">All →</Link>}>
            <div className="space-y-2">
              {notes.map((n) => (
                <div key={n.id} className="flex gap-2 rounded-lg border border-slate-100 p-2">
                  <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${n.read ? 'bg-slate-100 text-slate-400' : 'bg-brand-50 text-brand-600'}`}>{n.type === 'Payment' ? <Receipt size={10} /> : n.type === 'Loan' ? <HandCoins size={10} /> : <Bell size={10} />}</span>
                  <div className="min-w-0"><p className="text-[10.5px] font-medium leading-snug text-slate-700">{n.title}</p><p className="mt-0.5 line-clamp-2 text-[9px] leading-snug text-slate-400">{n.body}</p><p className="mt-0.5 text-[8px] text-slate-300">{shortDate(n.date)}</p></div>
                </div>
              ))}
            </div>
          </MCard>

          <MCard title="Announcements" subtitle="From your cooperative">
            <div className="space-y-2">
              {ANNOUNCEMENTS.slice(0, 3).map((a) => (
                <Link key={a.id} to="/member-portal/notifications" className="block rounded-lg border border-slate-100 p-2 transition hover:border-brand-200 hover:bg-brand-50/30">
                  <p className="line-clamp-1 text-[10.5px] font-medium text-slate-700">{a.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-[9px] leading-snug text-slate-400">{a.body}</p>
                  <p className="mt-0.5 text-[8px] text-slate-300">{shortDate(a.date)} · {a.category}</p>
                </Link>
              ))}
            </div>
          </MCard>

          <MCard title="Need help?">
            <p className="text-[10.5px] leading-relaxed text-slate-500">Visit the Main Office in San Fernando City or contact us:</p>
            <div className="mt-2 space-y-1.5 text-[10.5px] text-slate-500">
              <p className="flex items-center gap-1.5"><Phone size={10} /> (072) 682-4411</p>
              <p className="flex items-center gap-1.5"><Mail size={10} /> info@loftcoop.demo</p>
              <p className="flex items-center gap-1.5"><MapPin size={10} /> San Fernando City, La Union</p>
            </div>
            <Link to="/member-portal/support" className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-brand-600 hover:underline">Submit a request <ChevronRight size={10} /></Link>
          </MCard>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------- membership ------------------------------- */

export function MemberMembership() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const member = memberById(state, state.memberSessionId)!
  const requests = state.requests.filter((r) => r.memberId === member.id)
  const [field, setField] = useState('Mobile number')
  const [value, setValue] = useState('')
  const current = field === 'Mobile number' ? member.phone : field === 'Email address' ? member.email : member.address

  const submit = () => {
    if (!value.trim()) {
      toast({ tone: 'error', title: 'New value required', message: 'Enter the corrected information.' })
      return
    }
    dispatch({ type: 'MEMBER_REQUEST', request: { id: `MR-2025-0${89 + requests.length}`, memberId: member.id, field, current, requested: value, status: 'Pending', date: '2025-12-19' } })
    toast({ tone: 'success', title: 'Update request submitted', message: 'The Membership Desk will review your request (demo).' })
    setValue('')
  }

  return (
    <div>
      <MPageHeader title="My Membership" subtitle="Your member profile, membership standing and information update requests" />
      <div className="grid gap-3 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-3">
          <MCard>
            <div className="flex flex-wrap items-center gap-3">
              <Avatar name={member.name} size="xl" className="ring-4 ring-brand-50" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h2 className="text-[15px] font-semibold text-slate-900">{member.name}</h2>
                  <Badge tone="positive" dot>{member.status}</Badge>
                  <Badge tone="info">{member.category}</Badge>
                </div>
                <p className="mt-0.5 text-[10.5px] text-slate-500">{member.memberNo} · {member.branch} · Member since {shortDate(member.joined)}</p>
                <p className="text-[10px] text-slate-400">{member.phone} · {member.email}</p>
              </div>
              <Link to="/member-portal/settings" className="text-[10px] font-medium text-brand-600 hover:underline">Account settings →</Link>
            </div>
          </MCard>

          <div className="grid gap-3 sm:grid-cols-2">
            <MCard title="Personal information">
              {[['Full name', member.name], ['Date of birth', shortDate(member.birthdate)], ['Civil status', member.civilStatus], ['Occupation', member.occupation], ['TIN', member.tin], ['Address', member.address]].map(([a, b]) => (
                <div key={a} className="flex items-start justify-between gap-4 border-b border-slate-100 py-1.5 text-[10.5px] last:border-0"><span className="text-slate-400">{a}</span><span className="text-right font-medium text-slate-700">{b}</span></div>
              ))}
            </MCard>
            <div className="space-y-3">
              <MCard title="Membership details">
                {[['Membership type', 'Regular Member'], ['Member number', member.memberNo], ['Home branch', member.branch], ['Voting eligibility', 'Eligible'], ['Membership fee', 'Paid'], ['Annual dues', '2026 paid'], ['Standing', 'Good']].map(([a, b]) => (
                  <div key={a} className="flex items-center justify-between border-b border-slate-100 py-1.5 text-[10.5px] last:border-0"><span className="text-slate-400">{a}</span><span className="font-medium text-slate-700">{b}</span></div>
                ))}
              </MCard>
              <MCard title="Application status" subtitle="Membership approved">
                <div className="flex items-center gap-2 rounded-lg bg-emerald-50 p-2.5 text-[10.5px] text-emerald-800">
                  <CheckCircle2 size={14} className="shrink-0 text-emerald-600" />
                  Approved on {shortDate(member.joined)} · Active member in good standing
                </div>
              </MCard>
            </div>
          </div>

          <MCard title="Request an information update" subtitle="Changes are reviewed by the Membership Desk">
            <div className="grid gap-2.5 sm:grid-cols-[180px_1fr_auto] sm:items-end">
              <Field label="Field to update">
                <select className="field-input" value={field} onChange={(e) => setField(e.target.value)}>
                  <option>Mobile number</option>
                  <option>Email address</option>
                  <option>Home address</option>
                </select>
              </Field>
              <Field label="New value"><input className="field-input" value={value} onChange={(e) => setValue(e.target.value)} placeholder={String(current)} /></Field>
              <Button onClick={submit} icon={<Plus size={12} />}>Submit request</Button>
            </div>
            <p className="mt-2 text-[9.5px] text-slate-400">Current value: <span className="font-medium text-slate-500">{String(current)}</span> · Name, birthdate and TIN changes require a branch visit with valid ID.</p>
          </MCard>

          <MCard title="My update requests">
            <MTable head={['Request', 'Field', 'Requested value', 'Date', 'Status']}>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td className="py-1.5 pr-3 font-mono text-[9.5px] text-slate-500">{r.id}</td>
                  <td className="py-1.5 pr-3 text-slate-600">{r.field}</td>
                  <td className="py-1.5 pr-3 text-slate-600">{r.requested}</td>
                  <td className="py-1.5 pr-3 text-slate-400">{shortDate(r.date)}</td>
                  <td className="py-1.5 pr-3"><Badge>{r.status}</Badge></td>
                </tr>
              ))}
              {requests.length === 0 && <tr><td colSpan={5} className="py-4 text-center text-[10.5px] text-slate-400">No requests yet.</td></tr>}
            </MTable>
          </MCard>
        </div>

        <div className="space-y-3">
          <MCard title="Membership benefits">
            <ul className="space-y-2 text-[10.5px] text-slate-500">
              {['Voting rights at the General Assembly', 'Annual dividends on share capital', 'Patronage refund from store purchases', 'Access to loan products and savings interest', 'Member discounts at the Consumer Store'].map((b) => (
                <li key={b} className="flex gap-1.5"><CheckCircle2 size={11} className="mt-0.5 shrink-0 text-emerald-500" /> {b}</li>
              ))}
            </ul>
          </MCard>
          <MCard title="KYC verification">
            <div className="flex items-center justify-between text-[10.5px]"><span className="text-slate-500">Identity & address</span><Badge tone="positive">Verified</Badge></div>
            <Progress value={92} tone="bg-emerald-500" className="mt-2" />
            <p className="mt-1 text-[9px] text-slate-400">92% complete · photo on file</p>
            <Link to="/member-portal/documents" className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-brand-600 hover:underline">View my documents <ChevronRight size={10} /></Link>
          </MCard>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------ share capital ----------------------------- */

export function MemberShareCapital() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const member = memberById(state, state.memberSessionId)!
  const [contrib, setContrib] = useState('5000')
  const share = shareFor(state, member)
  const paid = shareTotal(state, member)
  const subscribed = share?.subscribed ?? Math.round(paid * 1.03)
  const contributions = ledgerFor(state, member).filter((l) => l.type === 'Share Capital' || l.type === 'Dividend')
  const [docOpen, setDocOpen] = useState(false)

  return (
    <div>
      <MPageHeader title="My Share Capital" subtitle="Your equity in the cooperative, contribution history and statements" actions={<Button size="sm" icon={<FileText size={12} />} onClick={() => setDocOpen(true)}>Statement</Button>} />
      <div className="rounded-2xl bg-gradient-to-r from-violet-700 via-brand-800 to-navy-900 p-5 text-white">
        <p className="text-[9.5px] uppercase tracking-[0.16em] text-white/50">Paid-up share capital</p>
        <p className="num mt-1 text-[27px] font-semibold leading-none">{peso(paid)}</p>
        <p className="mt-1 text-[10px] text-white/50">{share?.certificates ?? 12} certificates · earns annual dividends</p>
        <div className="mt-3 max-w-sm">
          <div className="mb-1 flex justify-between text-[9px] text-white/60"><span>Subscription progress</span><span>{((paid / subscribed) * 100).toFixed(1)}%</span></div>
          <Progress value={(paid / subscribed) * 100} tone="bg-emerald-400" className="bg-white/15" />
          <p className="mt-1 text-[9px] text-white/40">{peso(paid)} paid of {peso(subscribed)} subscribed</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <MStat label="Subscribed" value={peso(subscribed)} hint="Total commitment" icon={<Landmark size={12} />} tone="bg-violet-50 text-violet-600" />
        <MStat label="Paid-up" value={peso(paid)} hint="Available equity" icon={<Wallet size={12} />} tone="bg-brand-50 text-brand-600" />
        <MStat label="Dividends (2025)" value={peso(25220)} hint="5.2% · credited Oct 30" icon={<Banknote size={12} />} tone="bg-emerald-50 text-emerald-600" />
        <MStat label="Patronage refund" value={peso(18420)} hint="Credited Oct 2025" icon={<Receipt size={12} />} tone="bg-amber-50 text-amber-600" />
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_300px]">
        <MCard title="Contribution history" subtitle="Share capital and dividend entries">
          <MTable head={['Date', 'Reference', 'Description', '!Amount']}>
            {contributions.map((c) => (
              <tr key={c.id}>
                <td className="py-1.5 pr-3 text-slate-400">{shortDate(c.date)}</td>
                <td className="py-1.5 pr-3 font-mono text-[9.5px] text-slate-500">{c.ref}</td>
                <td className="py-1.5 pr-3 text-slate-600">{c.description}</td>
                <td className={`num py-1.5 pr-3 text-right font-medium ${c.amount < 0 ? 'text-slate-700' : 'text-emerald-600'}`}>{peso(c.amount)}</td>
              </tr>
            ))}
          </MTable>
        </MCard>
        <div className="space-y-3">
          <MCard title="Make a contribution">
            <Field label="Amount (₱)"><input className="field-input" value={contrib} onChange={(e) => setContrib(e.target.value)} /></Field>
            <Button
              variant="primary"
              className="mt-2 w-full"
              onClick={() => {
                const amount = Number(contrib) || 0
                if (amount <= 0) {
                  toast({ tone: 'error', title: 'Invalid amount', message: 'Enter an amount greater than zero.' })
                  return
                }
                dispatch({ type: 'SHARE_CONTRIBUTION', memberId: member.id, amount, method: 'Cash', ref: nextDemoRef('SC') })
                toast({ tone: 'success', title: 'Contribution posted (demo)', message: 'Share capital updated; journal entry created in the ERP.' })
              }}
            >
              Contribute
            </Button>
            <p className="mt-1.5 text-center text-[8.5px] text-slate-400">Posts to share capital + accounting (demo)</p>
          </MCard>
          <MCard title="How shares work">
            <ul className="space-y-1.5 text-[9.5px] leading-relaxed text-slate-500">
              <li>• Share capital makes you a part-owner with voting rights.</li>
              <li>• Dividends are declared annually by the Board.</li>
              <li>• Redemption follows cooperative policy and board approval.</li>
            </ul>
          </MCard>
        </div>
      </div>

      <DocModal open={docOpen} onClose={() => setDocOpen(false)} title="Share Capital Statement" subtitle="Demo document · printable">
        <DocLetterhead title="Share Capital Statement" period="As of December 19, 2025" member={member} />
        <table className="mt-3 w-full border-collapse text-[10px]">
          <tbody>
            {[['Subscribed share capital', peso(subscribed)], ['Paid-up share capital', peso(paid)], ['Balance to be paid', peso(subscribed - paid)], ['Dividends credited (2025)', peso(25220)], ['Patronage refund credited', peso(18420)]].map(([a, b]) => (
              <tr key={a} className="border-b border-slate-100"><td className="py-1 text-slate-500">{a}</td><td className="num py-1 text-right font-medium">{b}</td></tr>
            ))}
            <tr className="border-y border-slate-300 font-semibold"><td className="py-1.5">TOTAL SHARE CAPITAL</td><td className="num py-1.5 text-right">{peso(paid)}</td></tr>
          </tbody>
        </table>
        <p className="mt-2 text-[8px] leading-relaxed text-slate-400">This statement is a demonstration document. Share balances are maintained by the cooperative's ERP and are authoritative only when verified by an officer.</p>
        <div className="mt-5 flex justify-between text-[8.5px] text-slate-500"><span className="border-t border-slate-400 pt-1">Member signature</span><span className="border-t border-slate-400 pt-1">Authorized officer</span></div>
      </DocModal>
    </div>
  )
}

/* --------------------------------- savings -------------------------------- */

export function MemberSavings() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const member = memberById(state, state.memberSessionId)!
  const accounts = savingsFor(state, member)
  const ledger = ledgerFor(state, member).filter((l) => l.type === 'Savings Deposit' || l.type === 'Savings Withdrawal')
  const requests = state.requests.filter((r) => r.memberId === member.id && r.field.includes('Withdrawal'))
  const [depositOpen, setDepositOpen] = useState(false)
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '')
  const [amount, setAmount] = useState('1000')
  const [statement, setStatement] = useState<(typeof accounts)[number] | null>(null)

  const deposit = () => {
    dispatch({ type: 'SAVINGS_DEPOSIT', memberId: member.id, accountId, amount: Number(amount) || 0, orNo: nextDemoRef('OR'), method: 'Cash' })
    toast({ tone: 'success', title: 'Deposit posted (demo)', message: `${peso(Number(amount) || 0)} added to your savings account.` })
    setDepositOpen(false)
  }

  return (
    <div>
      <MPageHeader
        title="My Savings & Deposits"
        subtitle="Account balances, deposit and withdrawal history, and statements"
        actions={<><Button size="sm" icon={<ArrowUpRight size={12} />} onClick={() => setWithdrawOpen(true)}>Request withdrawal</Button><Button size="sm" variant="primary" icon={<ArrowDownLeft size={12} />} onClick={() => setDepositOpen(true)}>Deposit</Button></>}
      />
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {accounts.map((a, i) => (
          <div key={a.id} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="flex items-start justify-between">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${i === 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-sky-50 text-sky-600'}`}>{i === 0 ? <PiggyBank size={15} /> : <Landmark size={15} />}</span>
              <Badge tone={a.status === 'Active' ? 'positive' : 'warning'}>{a.status}</Badge>
            </div>
            <p className="mt-2 text-[9.5px] font-medium uppercase tracking-wide text-slate-400">{a.type}</p>
            <p className="num text-[20px] font-semibold text-slate-900">{peso(a.balance)}</p>
            <p className="font-mono text-[9px] text-slate-400">{a.id} · {a.rate}% p.a.</p>
            <button onClick={() => setStatement(a)} className="mt-2 text-[9.5px] font-medium text-brand-600 hover:underline">View statement →</button>
          </div>
        ))}
        <button onClick={() => toast({ tone: 'info', title: 'Open new deposit', message: 'Visit a branch to open a new savings or time deposit account (demo).' })} className="flex min-h-[135px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 text-[10.5px] text-slate-400 transition hover:border-brand-300 hover:text-brand-600">
          <Plus size={16} /> Open another account
        </button>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_320px]">
        <MCard title="Transaction history" subtitle="Deposits and withdrawals across your accounts">
          <MTable head={['Date', 'Type', 'Reference', 'Description', '!Amount']}>
            {ledger.map((l) => (
              <tr key={l.id}>
                <td className="py-1.5 pr-3 text-slate-400">{shortDate(l.date)}</td>
                <td className="py-1.5 pr-3"><Badge tone={l.type === 'Savings Deposit' ? 'positive' : 'warning'}>{l.type}</Badge></td>
                <td className="py-1.5 pr-3 font-mono text-[9.5px] text-slate-500">{l.ref}</td>
                <td className="py-1.5 pr-3 text-slate-600">{l.description}</td>
                <td className={`num py-1.5 pr-3 text-right font-medium ${l.amount < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>{peso(l.amount)}</td>
              </tr>
            ))}
          </MTable>
        </MCard>
        <div className="space-y-3">
          <MCard title="Interest summary" subtitle="Year to date">
            {[['Regular savings interest', 3245.8], ['Time deposit interest', 9750], ['20% final tax', -2599.16], ['Net interest credited', 10396.64]].map(([a, b], i) => (
              <div key={a as string} className={`flex justify-between py-1 text-[10.5px] ${i === 3 ? 'border-t border-slate-200 font-semibold' : 'border-b border-slate-50'}`}><span className={i === 3 ? 'text-slate-800' : 'text-slate-500'}>{a}</span><span className="num text-slate-700">{peso(b as number)}</span></div>
            ))}
          </MCard>
          <MCard title="Withdrawal requests" subtitle="Pending branch processing">
            {requests.length === 0 ? <p className="text-[10px] text-slate-400">No withdrawal requests.</p> : requests.map((r) => (
              <div key={r.id} className="flex items-center justify-between border-b border-slate-50 py-1.5 text-[10.5px] last:border-0"><div><p className="font-medium text-slate-700">{r.requested}</p><p className="text-[8.5px] text-slate-400">{r.id} · {shortDate(r.date)}</p></div><Badge>{r.status}</Badge></div>
            ))}
          </MCard>
          <MCard title="Available balance">
            <p className="num text-[20px] font-semibold text-slate-900">{peso(savingsTotal(state, member))}</p>
            <p className="text-[9.5px] text-slate-400">Across {accounts.length} account(s) · {accounts.reduce((s, a) => s + a.balance, 0) === savingsTotal(state, member) ? 'fully available' : 'some funds locked'}</p>
            <div className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[9px] text-amber-800">Time deposit funds are locked until maturity (June 2026).</div>
          </MCard>
        </div>
      </div>

      <Modal open={depositOpen} onClose={() => setDepositOpen(false)} title="Savings deposit" description="Demo deposit – no real money is involved." size="sm" footer={<><Button onClick={() => setDepositOpen(false)}>Cancel</Button><Button variant="primary" onClick={deposit}>Post deposit</Button></>}>
        <div className="space-y-3">
          <Field label="Deposit to">
            <select className="field-input" value={accountId} onChange={(e) => setAccountId(e.target.value)}>
              {accounts.map((a) => <option key={a.id} value={a.id}>{a.type} · {a.id} · {peso(a.balance)}</option>)}
            </select>
          </Field>
          <Field label="Amount (₱)"><input className="field-input num" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
          <Field label="Payment method"><select className="field-input"><option>Cash at branch</option><option>Bank transfer (demo)</option></select></Field>
        </div>
      </Modal>

      <Modal open={withdrawOpen} onClose={() => setWithdrawOpen(false)} title="Request a withdrawal" description="Withdrawals are approved by the branch in this demo." size="sm" footer={<><Button onClick={() => setWithdrawOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => { dispatch({ type: 'MEMBER_REQUEST', request: { id: `MR-2025-0${90 + requests.length}`, memberId: member.id, field: 'Withdrawal request', current: peso(savingsTotal(state, member)), requested: peso(Number(amount) || 0), status: 'Pending', date: '2025-12-19' } }); toast({ tone: 'success', title: 'Withdrawal requested', message: 'Your branch will process it within one banking day (demo).' }); setWithdrawOpen(false) }}>Submit request</Button></>}>
        <div className="space-y-3">
          <Field label="From account">
            <select className="field-input">
              {accounts.map((a) => <option key={a.id}>{a.type} · {a.id} · {peso(a.balance)}</option>)}
            </select>
          </Field>
          <Field label="Amount (₱)"><input className="field-input num" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
          <Field label="Reason"><select className="field-input"><option>Personal / household</option><option>Emergency</option><option>Business</option><option>Other</option></select></Field>
          <p className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-[9.5px] text-slate-500">Time deposit withdrawals before maturity may incur a penalty per policy.</p>
        </div>
      </Modal>

      <DocModal open={!!statement} onClose={() => setStatement(null)} title="Savings Account Statement" subtitle="Demo document · printable">
        {statement && (
          <>
            <DocLetterhead title="Savings Account Statement" period="November 1–30, 2025" member={member} />
            <div className="mt-2 grid grid-cols-2 gap-1 text-[10px]">
              <p><span className="text-slate-400">Account:</span> {statement.type}</p>
              <p><span className="text-slate-400">Account no.:</span> {statement.id}</p>
              <p><span className="text-slate-400">Interest rate:</span> {statement.rate}% p.a.</p>
              <p><span className="text-slate-400">Opened:</span> {shortDate(statement.opened)}</p>
            </div>
            <table className="mt-2 w-full border-collapse text-[10px]">
              <thead><tr className="border-y border-slate-300 text-[8.5px] uppercase text-slate-500"><th className="py-1 text-left">Date</th><th className="py-1 text-left">Particulars</th><th className="py-1 text-left">Reference</th><th className="py-1 text-right">Amount</th></tr></thead>
              <tbody>
                {ledger.slice(0, 4).map((l) => (
                  <tr key={l.id} className="border-b border-slate-100"><td className="py-0.5">{shortDate(l.date)}</td><td className="py-0.5">{l.description}</td><td className="py-0.5 font-mono text-[8.5px]">{l.ref}</td><td className="num py-0.5 text-right">{peso(l.amount)}</td></tr>
                ))}
                <tr className="border-y border-slate-300 font-semibold"><td className="py-1" colSpan={3}>ENDING BALANCE</td><td className="num py-1 text-right">{peso(statement.balance)}</td></tr>
              </tbody>
            </table>
            <p className="mt-2 text-[8px] leading-relaxed text-slate-400">Demo statement only. Not an official accounting document. For questions contact your branch or info@loftcoop.demo.</p>
          </>
        )}
      </DocModal>
    </div>
  )
}
