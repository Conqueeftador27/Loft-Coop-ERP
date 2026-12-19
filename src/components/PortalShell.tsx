import { Bell, ChevronDown, LayoutDashboard, LogOut, Megaphone, Receipt, Settings, UserCircle2, Wallet, Landmark, PiggyBank, HandCoins, ArrowLeftRight, FileText, LifeBuoy, ClipboardPen, CalendarClock } from 'lucide-react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { MEMBERS } from '../data/demo'
import { useRole } from '../lib/role'
import { Avatar, Badge, DemoTag, Dropdown, MenuItem, useToast } from './ui'

const MEMBER = MEMBERS[0]

const PRIMARY = [
  { label: 'Dashboard', path: '/portal', icon: LayoutDashboard, end: true },
  { label: 'My Savings', path: '/portal/savings', icon: PiggyBank },
  { label: 'My Loans', path: '/portal/loans', icon: HandCoins },
  { label: 'Share Capital', path: '/portal/share-capital', icon: Landmark },
  { label: 'Transactions', path: '/portal/transactions', icon: ArrowLeftRight },
  { label: 'Announcements', path: '/portal/announcements', icon: Megaphone },
]

const SERVICES = [
  { label: 'Loan Application', path: '/portal/loan-application', icon: ClipboardPen },
  { label: 'My Amortization', path: '/portal/amortization', icon: CalendarClock },
  { label: 'Payment History', path: '/portal/payments', icon: Receipt },
  { label: 'Statements', path: '/portal/statements', icon: FileText },
  { label: 'Service Requests', path: '/portal/service-requests', icon: LifeBuoy },
]

export function PortalShell() {
  const navigate = useNavigate()
  const toast = useToast()
  const { roleId, setRoleId } = useRole()

  return (
    <div className="min-h-screen bg-[#f5f8fc]">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-3 px-4">
          <Link to="/portal" className="flex items-center gap-2">
            <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-navy-800 text-[13px] font-black text-white">
              L
            </span>
            <span className="leading-tight">
              <span className="block text-[13px] font-bold tracking-tight text-navy-900">LOFT COOP</span>
              <span className="block text-[8.5px] font-semibold uppercase tracking-[0.16em] text-brand-600">Member Portal</span>
            </span>
          </Link>
          <span className="ml-1 hidden rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 sm:inline">Self-service</span>

          <div className="ml-auto flex items-center gap-1.5">
            <DemoTag />
            <button className="relative rounded-md p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Notifications" onClick={() => toast({ tone: 'info', title: '3 new announcements', message: 'Open the Announcements page to read them.' })}>
              <Bell size={16} />
              <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-rose-500" />
            </button>
            <Dropdown
              width="w-52"
              trigger={
                <button className="flex items-center gap-1.5 rounded-full border border-slate-200 py-0.5 pl-0.5 pr-1.5 hover:border-slate-300">
                  <Avatar name={MEMBER.name} size="xs" />
                  <span className="hidden text-[11px] font-medium text-slate-700 sm:block">Maria Elena</span>
                  <ChevronDown size={11} className="text-slate-400" />
                </button>
              }
            >
              {(close) => (
                <div className="py-1">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="text-[11.5px] font-semibold text-slate-800">{MEMBER.name}</p>
                    <p className="font-mono text-[9.5px] text-slate-400">{MEMBER.id} · Active</p>
                  </div>
                  <MenuItem icon={<UserCircle2 size={13} />} onClick={() => { navigate('/portal/profile'); close() }}>My profile</MenuItem>
                  <MenuItem icon={<Settings size={13} />} onClick={() => { toast({ tone: 'info', title: 'Preferences', message: 'Notification preferences are available in the admin ERP demo.' }); close() }}>Preferences</MenuItem>
                  <MenuItem icon={<Wallet size={13} />} onClick={() => { if (roleId === 'member') setRoleId('gm'); navigate('/dashboard/executive'); close(); toast({ tone: 'info', title: 'Admin ERP demo', message: roleId === 'member' ? 'Demo role switched to General Manager for admin access.' : 'Opening the admin ERP.' }) }}>Open admin ERP</MenuItem>
                  <MenuItem danger icon={<LogOut size={13} />} onClick={() => { toast({ tone: 'warning', title: 'Sign out (demo)', message: 'Authentication is not enabled in this presentation build.' }); close() }}>Sign out</MenuItem>
                </div>
              )}
            </Dropdown>
          </div>
        </div>

        <div className="mx-auto max-w-[1240px] px-2">
          <div className="flex items-center gap-0.5 overflow-x-auto">
            {PRIMARY.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `relative flex items-center gap-1.5 whitespace-nowrap px-3 py-2.5 text-[11.5px] font-medium transition ${
                    isActive ? 'text-brand-700 after:absolute after:inset-x-2 after:bottom-0 after:h-[2px] after:rounded-full after:bg-brand-600' : 'text-slate-500 hover:text-slate-800'
                  }`
                }
              >
                <item.icon size={13.5} />
                {item.label}
              </NavLink>
            ))}
            <Dropdown
              width="w-52"
              align="left"
              trigger={
                <button className="flex items-center gap-1 whitespace-nowrap px-3 py-2.5 text-[11.5px] font-medium text-slate-500 hover:text-slate-800">
                  Services <ChevronDown size={11} />
                </button>
              }
            >
              {(close) => (
                <div className="py-1">
                  {SERVICES.map((s) => (
                    <MenuItem key={s.path} icon={<s.icon size={13} />} onClick={() => { navigate(s.path); close() }}>{s.label}</MenuItem>
                  ))}
                </div>
              )}
            </Dropdown>
            <NavLink
              to="/portal/profile"
              className={({ isActive }) =>
                `relative flex items-center gap-1.5 whitespace-nowrap px-3 py-2.5 text-[11.5px] font-medium transition ${
                  isActive ? 'text-brand-700 after:absolute after:inset-x-2 after:bottom-0 after:h-[2px] after:rounded-full after:bg-brand-600' : 'text-slate-500 hover:text-slate-800'
                }`
              }
            >
              <UserCircle2 size={13.5} /> Profile
            </NavLink>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1240px] px-4 py-5">
        <Outlet />
      </main>

      <footer className="mt-8 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-2 px-4 py-4 text-[10.5px] text-slate-400">
          <span>LOFT COMMUNITY MULTI-PURPOSE COOPERATIVE · San Fernando City, La Union</span>
          <span className="flex items-center gap-2">
            <Badge tone="warning">DEMO</Badge>
            Member self-service demo · The Loft I.T. Solutions
          </span>
        </div>
      </footer>
    </div>
  )
}
