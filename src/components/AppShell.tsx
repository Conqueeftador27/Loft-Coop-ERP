import {
  Bell,
  Check,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  CircleHelp,
  Command,
  ExternalLink,
  Home,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCircle2,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { COOP, DEMO_ROLES, MEMBERS } from '../data/demo'
import { canAccessGroup, findNavItem, HOME_BY_ROLE, visibleGroups } from '../nav'
import { useRole } from '../lib/role'
import { AppSwitcher } from './AppSwitcher'
import { DemoResetButton } from './DemoResetButton'
import { Avatar, Badge, Button, DemoTag, Dropdown, MenuItem, Modal, useToast } from './ui'

const NOTIFICATIONS = [
  { id: 1, title: 'Loan application awaiting approval', body: 'LN-2025-0462 · Teresita Q. Abad · ₱220,000', time: '10 minutes ago', unread: true, tone: 'bg-brand-100 text-brand-700' },
  { id: 2, title: 'Withdrawal request submitted', body: 'WD-2025-0311 · Lourdes T. Bacani · ₱45,000', time: '1 hour ago', unread: true, tone: 'bg-amber-100 text-amber-700' },
  { id: 3, title: 'Low stock alert', body: 'Instant Coffee 100g is below reorder point (24 left)', time: '3 hours ago', unread: true, tone: 'bg-rose-100 text-rose-700' },
  { id: 4, title: 'Board meeting scheduled', body: 'Regular Board Meeting · Dec 5, 2025 · 2:00 PM', time: 'Yesterday', unread: false, tone: 'bg-violet-100 text-violet-700' },
  { id: 5, title: 'Payroll ready for review', body: 'Nov 16–30 payroll · 10 employees', time: '2 days ago', unread: false, tone: 'bg-emerald-100 text-emerald-700' },
]

const DEMO_TOUR: { title: string; desc: string; path: string | null }[] = [
  { title: 'Executive Overview', desc: 'Portfolio KPIs, growth charts, pending approvals and branch snapshot.', path: '/dashboard/executive' },
  { title: 'Switch the demo role', desc: 'Top-right role switcher: try Cashier, Board Member or Cooperative Member and watch access change.', path: null },
  { title: 'Member Directory → Member Profile', desc: 'Search members, then open a banking-style 8-tab member profile.', path: '/membership/directory' },
  { title: 'Loan Applications → Loan Details', desc: 'Approval stepper, credit evaluation, amortization schedule and printable statement.', path: '/loans/applications' },
  { title: 'Approval Queue', desc: 'Approve or reject workflow items; the queue updates live.', path: '/loans/approvals' },
  { title: 'Connected Applications', desc: 'Status, users, synchronization logs and access for the two standalone apps.', path: '/admin/connected-apps' },
  { title: 'LOFT Member Portal', desc: 'Standalone member app: dashboard, savings, loans, payments and documents.', path: '/member-portal' },
  { title: 'LOFT Consumer Store / POS', desc: 'Standalone retail app: ring up a sale, member credit and cash management.', path: '/consumer-store' },
  { title: 'Accounting Statements', desc: 'Trial balance, income statement, balance sheet and cash flow with live report filters.', path: '/accounting/balance-sheet' },
  { title: 'Reports & Analytics', desc: 'Executive and module reports with charts and printable documents.', path: '/reports' },
]

export function AppShell() {
  const { role, roleId, setRoleId } = useRole()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openGroups, setOpenGroups] = useState<string[]>(['dashboard'])
  const [searchOpen, setSearchOpen] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [notifications, setNotifications] = useState(NOTIFICATIONS)

  const groups = visibleGroups(roleId)
  const active = findNavItem(location.pathname)

  useEffect(() => {
    if (active) setOpenGroups((g) => (g.includes(active.group.id) ? g : [...g, active.group.id]))
    setMobileOpen(false)
  }, [location.pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((s) => !s)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const crumbs = useMemo(() => {
    const found = findNavItem(location.pathname)
    if (found) return [{ label: 'Home' }, { label: found.group.label }, { label: found.item.label }]
    if (location.pathname.startsWith('/membership/members/')) return [{ label: 'Home' }, { label: 'Membership Management' }, { label: 'Member Directory' }, { label: 'Member Profile' }]
    if (location.pathname.startsWith('/loans/applications/')) return [{ label: 'Home' }, { label: 'Loan Management' }, { label: 'Loan Applications' }, { label: 'Loan Details' }]
    return [{ label: 'Home' }, { label: 'Workspace' }]
  }, [location.pathname])

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return { nav: groups.flatMap((g) => g.items.slice(0, 2).map((i) => ({ ...i, group: g.label }))).slice(0, 7), members: MEMBERS.slice(0, 3) }
    return {
      nav: groups.flatMap((g) => g.items.filter((i) => i.label.toLowerCase().includes(q)).map((i) => ({ ...i, group: g.label }))).slice(0, 8),
      members: MEMBERS.filter((m) => m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q)).slice(0, 4),
    }
  }, [query, groups])

  const unread = notifications.filter((n) => n.unread).length
  const accessBlocked = active ? !canAccessGroup(roleId, active.group) : false

  const switchRole = (id: string) => {
    setRoleId(id)
    navigate(HOME_BY_ROLE[id] ?? '/dashboard/executive')
    const next = DEMO_ROLES.find((r) => r.id === id)
    toast({ tone: 'info', title: `Demo role: ${next?.name}`, message: 'Navigation, identity and permissions were updated.' })
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-300">
      <div className={`flex items-center gap-2.5 border-b border-white/8 px-4 ${collapsed ? 'justify-center py-4' : 'py-4'}`}>
        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-700 text-[15px] font-black text-white shadow-inner">
          L
          <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-navy-900" />
        </div>
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[14.5px] font-bold tracking-tight text-white">LOFT COOP</span>
              <span className="rounded bg-brand-500/25 px-1 py-px text-[9px] font-bold tracking-wider text-brand-200">ERP</span>
            </div>
            <p className="truncate text-[9.5px] uppercase tracking-[0.12em] text-slate-400">Multi-Purpose Cooperative</p>
          </div>
        )}
      </div>

      {!collapsed && (
        <div className="mx-3 mt-3 rounded-lg border border-white/8 bg-white/[0.04] px-3 py-2">
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-400">Signed in at</p>
          <p className="mt-0.5 truncate text-[11.5px] font-medium text-slate-200">Main Office · San Fernando City</p>
        </div>
      )}

      <nav className="nav-scroll mt-2 flex-1 overflow-y-auto overflow-x-hidden px-2 pb-4">
        {groups.map((group) => {
          const Icon = group.icon
          const isOpen = openGroups.includes(group.id)
          const groupActive = active?.group.id === group.id
          return (
            <div key={group.id} className="mb-0.5">
              <button
                onClick={() => {
                  if (collapsed) {
                    setCollapsed(false)
                    setOpenGroups((g) => (g.includes(group.id) ? g : [...g, group.id]))
                  } else {
                    setOpenGroups((g) => (g.includes(group.id) ? g.filter((x) => x !== group.id) : [...g, group.id]))
                  }
                }}
                title={group.label}
                className={`group flex w-full items-center gap-2.5 rounded-md px-2.5 py-[7px] text-[12.5px] font-medium transition ${groupActive ? 'text-white' : 'text-slate-300/85 hover:bg-white/5 hover:text-white'} ${collapsed ? 'justify-center' : ''}`}
              >
                <Icon size={16} className={groupActive ? 'text-brand-300' : 'text-slate-400 group-hover:text-slate-200'} />
                {!collapsed && (
                  <>
                    <span className="flex-1 truncate text-left">{group.label}</span>
                    <ChevronDown size={13} className={`text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </>
                )}
              </button>
              {!collapsed && isOpen && (
                <div className="mb-1 mt-0.5 space-y-px pl-[30px] pr-1">
                  {group.items.map((item) => {
                    const isActive = location.pathname === item.path
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={`flex items-center gap-2 rounded-md py-[5.5px] pl-2.5 pr-2 text-[12px] transition ${
                          isActive ? 'bg-brand-500/20 font-medium text-white shadow-[inset_2px_0_0_0_var(--color-brand-400)]' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                        }`}
                      >
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.badge && <span className="rounded-full bg-amber-400/15 px-1.5 text-[9.5px] font-semibold text-amber-300">{item.badge}</span>}
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      <div className={`border-t border-white/8 ${collapsed ? 'px-2 py-3' : 'px-3 py-3'}`}>
        {!collapsed ? (
          <div className="rounded-lg bg-gradient-to-br from-brand-600/25 to-transparent p-3 ring-1 ring-inset ring-white/8">
            <div className="flex items-center gap-1.5">
              <Sparkles size={12} className="text-amber-300" />
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">Demo Mode</span>
            </div>
            <p className="mt-1 text-[10.5px] leading-snug text-slate-400">Presentation build with sample data. No live transactions.</p>
            <p className="mt-2 text-[9.5px] text-slate-500">v1.0 · The Loft I.T. Solutions</p>
          </div>
        ) : (
          <div className="flex justify-center" title="Demo mode">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400/15 text-amber-300">
              <Sparkles size={12} />
            </span>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-canvas">
      {/* Desktop sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 hidden border-r border-white/5 transition-all duration-200 lg:block ${collapsed ? 'w-[68px]' : 'w-[258px]'}`}>
        {sidebar}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="absolute -right-3 top-[76px] flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:text-brand-600"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronsRight size={13} /> : <ChevronsLeft size={13} />}
        </button>
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-950/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[280px] shadow-pop">
            {sidebar}
            <button onClick={() => setMobileOpen(false)} className="absolute right-3 top-4 rounded-md p-1 text-slate-400 hover:text-white" aria-label="Close menu">
              <X size={17} />
            </button>
          </aside>
        </div>
      )}

      <div className={`flex min-h-screen flex-col transition-all duration-200 ${collapsed ? 'lg:pl-[68px]' : 'lg:pl-[258px]'}`}>
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex h-14 items-center gap-2 px-3 sm:gap-3 sm:px-5">
            <button onClick={() => setMobileOpen(true)} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Open menu">
              <Menu size={19} />
            </button>

            <nav className="hidden min-w-0 items-center gap-1.5 text-[11.5px] text-slate-400 md:flex" aria-label="Breadcrumb">
              <Home size={12} />
              {crumbs.map((c, i) => (
                <span key={i} className="flex items-center gap-1.5">
                  <span className="text-slate-300">/</span>
                  <span className={i === crumbs.length - 1 ? 'truncate font-medium text-slate-700' : 'truncate hover:text-slate-600'}>{c.label}</span>
                </span>
              ))}
            </nav>
            <span className="flex items-center gap-1.5 md:hidden">
              <span className="text-[12.5px] font-semibold text-slate-800">{active?.item.label ?? 'Workspace'}</span>
            </span>

            <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={() => setSearchOpen(true)}
                className="hidden h-8 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 text-[12px] text-slate-400 transition hover:border-slate-300 hover:bg-white sm:flex md:w-56"
              >
                <Search size={13} />
                <span className="flex-1 text-left">Search anything…</span>
                <kbd className="flex items-center gap-0.5 rounded border border-slate-200 bg-white px-1 py-px text-[9px] text-slate-400">
                  <Command size={8} />K
                </kbd>
              </button>
              <button onClick={() => setSearchOpen(true)} className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 sm:hidden" aria-label="Search">
                <Search size={17} />
              </button>

              <DemoTag label="DEMO MODE" />

              <DemoResetButton />

              <AppSwitcher />

              <button onClick={() => setGuideOpen(true)} className="hidden rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 sm:block" aria-label="Presentation guide" title="Presentation guide">
                <CircleHelp size={17} />
              </button>

              <Dropdown
                width="w-[330px]"
                trigger={
                  <button className="relative rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100" aria-label="Notifications">
                    <Bell size={17} />
                    {unread > 0 && <span className="absolute right-1 top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-rose-500 px-0.5 text-[8.5px] font-bold text-white">{unread}</span>}
                  </button>
                }
              >
                {(close) => (
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
                      <p className="text-[12px] font-semibold text-slate-800">Notifications</p>
                      <button
                        className="text-[10.5px] font-medium text-brand-600 hover:underline"
                        onClick={() => {
                          setNotifications((n) => n.map((x) => ({ ...x, unread: false })))
                          toast({ tone: 'success', title: 'All notifications marked as read' })
                        }}
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.map((n) => (
                        <div key={n.id} className={`flex gap-2.5 border-b border-slate-50 px-3 py-2.5 last:border-0 hover:bg-slate-50 ${n.unread ? 'bg-brand-50/30' : ''}`}>
                          <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${n.tone}`}>{n.unread ? '●' : '✓'}</span>
                          <div className="min-w-0">
                            <p className="text-[11.5px] font-semibold text-slate-800">{n.title}</p>
                            <p className="mt-0.5 line-clamp-2 text-[10.5px] leading-snug text-slate-500">{n.body}</p>
                            <p className="mt-0.5 text-[9.5px] text-slate-400">{n.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button
                      className="w-full border-t border-slate-100 py-2 text-center text-[11px] font-medium text-brand-600 hover:bg-slate-50"
                      onClick={() => {
                        close()
                        navigate('/admin/notifications')
                      }}
                    >
                      Notification settings
                    </button>
                  </div>
                )}
              </Dropdown>

              <Dropdown
                width="w-72"
                trigger={
                  <button className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-0.5 pl-0.5 pr-2 transition hover:border-slate-300 hover:shadow-sm">
                    <Avatar name={role.person} size="sm" />
                    <span className="hidden text-left sm:block">
                      <span className="block max-w-[130px] truncate text-[11.5px] font-semibold leading-tight text-slate-800">{role.person}</span>
                      <span className="block text-[9.5px] leading-tight text-slate-400">{role.name}</span>
                    </span>
                    <ChevronDown size={12} className="text-slate-400" />
                  </button>
                }
              >
                {(close) => (
                  <div>
                    <div className="border-b border-slate-100 px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <ShieldCheck size={13} className="text-brand-600" />
                        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">Demo role switcher</p>
                      </div>
                      <p className="mt-1 text-[10.5px] leading-snug text-slate-500">Changes identity, sidebar access and dashboard widgets.</p>
                    </div>
                    <div className="max-h-[300px] overflow-y-auto py-1">
                      {DEMO_ROLES.map((r) => (
                        <button
                          key={r.id}
                          onClick={() => {
                            switchRole(r.id)
                            close()
                          }}
                          className={`flex w-full items-center gap-2.5 px-3 py-1.5 text-left transition hover:bg-slate-50 ${r.id === roleId ? 'bg-brand-50/60' : ''}`}
                        >
                          <Avatar name={r.person} size="xs" />
                          <span className="min-w-0 flex-1">
                            <span className="block text-[11.5px] font-medium text-slate-700">{r.name}</span>
                            <span className="block truncate text-[9.5px] text-slate-400">{r.person}</span>
                          </span>
                          {r.id === roleId && <Check size={13} className="text-brand-600" />}
                        </button>
                      ))}
                    </div>
                    <div className="border-t border-slate-100 px-3 py-2 text-[9.5px] text-slate-400">Presentation mode · no authentication required</div>
                  </div>
                )}
              </Dropdown>

              <Dropdown
                width="w-56"
                trigger={
                  <button className="rounded-md p-0.5 transition hover:ring-2 hover:ring-slate-200" aria-label="Profile menu">
                    <Avatar name={role.person} size="sm" />
                  </button>
                }
              >
                {(close) => (
                  <div>
                    <div className="border-b border-slate-100 px-3 py-2.5">
                      <p className="text-[12px] font-semibold text-slate-800">{role.person}</p>
                      <p className="text-[10.5px] text-slate-500">{role.title}</p>
                      <p className="mt-1 text-[9.5px] text-slate-400">Scope: {role.scope}</p>
                    </div>
                    <div className="py-1">
                      <MenuItem icon={<UserCircle2 size={13} />} onClick={() => { navigate('/member-portal/membership'); close() }}>Member profile</MenuItem>
                      <MenuItem icon={<Settings size={13} />} onClick={() => { navigate('/admin/settings'); close() }}>System settings</MenuItem>
                      <MenuItem icon={<ExternalLink size={13} />} onClick={() => { navigate('/member-portal'); close() }}>Open member portal</MenuItem>
                      <MenuItem icon={<CircleHelp size={13} />} onClick={() => { toast({ tone: 'info', title: 'Help center', message: 'Demo build · contact The Loft I.T. Solutions for support.' }); close() }}>Help & support</MenuItem>
                      <MenuItem danger icon={<LogOut size={13} />} onClick={() => { toast({ tone: 'warning', title: 'Sign out (demo)', message: 'Authentication is not enabled in this presentation build.' }); close() }}>Sign out</MenuItem>
                    </div>
                  </div>
                )}
              </Dropdown>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1500px] flex-1 px-3 py-4 sm:px-5 sm:py-5">
          {accessBlocked ? (
            <div className="card mx-auto mt-12 max-w-md p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <ShieldCheck size={22} />
              </div>
              <h2 className="mt-3 text-[15px] font-semibold text-slate-900">Access restricted for this demo role</h2>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-500">
                The <span className="font-medium text-slate-700">{role.name}</span> role does not have permission to open <span className="font-medium text-slate-700">{active?.group.label}</span>. Switch to a role with access to continue the demonstration.
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <Button variant="primary" onClick={() => navigate(HOME_BY_ROLE[roleId])}>Go to my workspace</Button>
                <Button onClick={() => navigate('/dashboard/executive')}>Executive overview</Button>
              </div>
            </div>
          ) : (
            <Outlet />
          )}
        </main>

        <footer className="mt-auto border-t border-slate-200/80 px-4 py-3">
          <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="font-semibold text-slate-500">LOFT COOP ERP</span> · {COOP.name}
            </span>
            <span className="flex items-center gap-2">
              <Badge tone="warning">DEMO</Badge>
              <span>v1.0 · © 2026 The Loft I.T. Solutions</span>
            </span>
          </div>
        </footer>
      </div>

      {/* Global search palette */}
      <Modal open={searchOpen} onClose={() => setSearchOpen(false)} title="Search LOFT COOP ERP" description="Jump to a module, screen or member record." size="md">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a module, feature or member name…"
            className="h-10 w-full rounded-lg border border-slate-300 pl-9 pr-3 text-[13px] outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
          />
        </div>
        <div className="mt-3 max-h-[380px] overflow-y-auto">
          <p className="mb-1 px-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-slate-400">Modules & screens</p>
          {searchResults.nav.map((item) => (
            <button
              key={item.path}
              onClick={() => {
                navigate(item.path)
                setSearchOpen(false)
                setQuery('')
              }}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-slate-50"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded bg-slate-100 text-slate-400">
                <Search size={10} />
              </span>
              <span className="text-[12px] text-slate-700">{item.label}</span>
              <span className="ml-auto text-[9.5px] text-slate-400">{item.group}</span>
            </button>
          ))}
          {searchResults.nav.length === 0 && <p className="px-2 py-2 text-[11.5px] text-slate-400">No screens matched.</p>}
          {searchResults.members.length > 0 && (
            <>
              <p className="mb-1 mt-3 px-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-slate-400">Members</p>
              {searchResults.members.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    navigate(`/membership/members/${m.id}`)
                    setSearchOpen(false)
                    setQuery('')
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-slate-50"
                >
                  <Avatar name={m.name} size="xs" />
                  <span className="text-[12px] text-slate-700">{m.name}</span>
                  <span className="ml-auto font-mono text-[9.5px] text-slate-400">{m.id}</span>
                </button>
              ))}
            </>
          )}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[9.5px] text-slate-400">
          <span>Tip: press Ctrl + K anywhere to open search</span>
          <span>Demo dataset · 2,500 members</span>
        </div>
      </Modal>

      {/* Presentation guide */}
      <Modal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        title="LOFT COOP ERP · presentation guide"
        description="A suggested client walkthrough. Click any step to jump straight to that screen."
        size="md"
        footer={
          <>
            <span className="mr-auto flex items-center gap-1 text-[9.5px] text-slate-400"><span className="rounded bg-amber-50 px-1 py-px text-[8.5px] font-bold text-amber-700">DEMO</span> All actions are simulated</span>
            <Button onClick={() => setGuideOpen(false)}>Close</Button>
            <Button variant="primary" onClick={() => { navigate(DEMO_TOUR[0].path!); setGuideOpen(false) }}>Start the tour</Button>
          </>
        }
      >
        <div className="space-y-1.5">
          {DEMO_TOUR.map((s, i) => (
            <button
              key={s.title}
              onClick={() => {
                if (s.path) navigate(s.path)
                setGuideOpen(false)
              }}
              className="flex w-full items-start gap-3 rounded-lg border border-slate-200 px-3 py-2 text-left transition hover:border-brand-300 hover:bg-brand-50/40"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[9.5px] font-bold text-white">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11.5px] font-semibold text-slate-800">{s.title}</span>
                <span className="mt-0.5 block text-[10px] leading-snug text-slate-500">{s.desc}</span>
              </span>
              {s.path && <ChevronDown size={13} className="mt-1 shrink-0 -rotate-90 text-slate-300" />}
            </button>
          ))}
        </div>
      </Modal>
    </div>
  )
}
