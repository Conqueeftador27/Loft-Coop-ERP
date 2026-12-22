import { Bell, CheckCircle2, ChevronRight, ClipboardList, Clock3, HandCoins, Package, Star, Users, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Badge, KpiCard } from '../components/ui'
import { peso, shortDate } from '../lib/format'
import { loadNavPrefs, saveNavPrefs, toggleFavorite } from '../lib/navPrefs'
import { useRole } from '../lib/role'
import { findNavItem, visibleGroups } from '../nav'
import { useDemo } from '../store/demoStore'

type Task = { id: string; title: string; subject: string; meta: string; path: string; tag: string; tone: 'warning' | 'info' | 'danger' | 'positive' }

const TAG_ICON: Record<string, typeof HandCoins> = { 'Loans & Credit': HandCoins, Membership: Users, Installment: Wallet, 'Member Services': ClipboardList, Inventory: Package }

export function Workspace() {
  const { state } = useDemo()
  const { role, roleId } = useRole()
  const location = useLocation()
  const section = location.pathname.replace('/workspace', '').replace('/', '') || 'home'
  const [prefs, setPrefs] = useState(() => loadNavPrefs(roleId))
  const [tagFilter, setTagFilter] = useState('All')

  const groupIds = useMemo(() => new Set(visibleGroups(roleId).map((g) => g.id)), [roleId])
  const can = (id: string) => groupIds.has(id)

  const tasks: Task[] = useMemo(
    () => [
      ...(can('loans')
        ? state.loans
            .filter((l) => ['Submitted', 'In Review', 'For Evaluation'].includes(l.status))
            .map((l) => ({ id: l.id, title: `Loan ${l.status.toLowerCase()}`, subject: l.member, meta: `${l.product} · ${peso(l.principal)}`, path: `/loans/applications/${l.id}`, tag: 'Loans & Credit', tone: 'warning' as const }))
        : []),
      ...(can('membership')
        ? state.members.filter((m) => m.status === 'Pending').map((m) => ({ id: m.id, title: 'Membership application', subject: m.name, meta: `${m.memberNo} · ${m.branch}`, path: '/membership/applications', tag: 'Membership', tone: 'info' as const }))
        : []),
      ...(can('loans')
        ? state.installmentApps.filter((a) => a.status === 'Submitted').map((a) => ({ id: a.id, title: 'Installment application', subject: state.members.find((m) => m.id === a.memberId)?.name ?? 'Member', meta: `${a.id} · ${peso(a.principal)}`, path: '/loans/installments', tag: 'Installment', tone: 'info' as const }))
        : []),
      ...(can('membership')
        ? state.requests.filter((r) => r.status === 'Pending').map((r) => ({ id: r.id, title: 'Member request', subject: state.members.find((m) => m.id === r.memberId)?.name ?? 'Member', meta: `${r.field} · ${r.id}`, path: '/membership/applications', tag: 'Member Services', tone: 'warning' as const }))
        : []),
      ...(can('inventory')
        ? state.products.filter((p) => p.stock <= p.reorder).slice(0, 5).map((p) => ({ id: p.code, title: 'Stock below reorder point', subject: p.name, meta: `${p.stock} ${p.unit} left · reorder at ${p.reorder}`, path: '/inventory/reorder', tag: 'Inventory', tone: 'danger' as const }))
        : []),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state, roleId],
  )

  const approvals = tasks.filter((t) => t.tag === 'Loans & Credit' || t.tag === 'Installment' || t.tag === 'Member Services')
  const notifications = state.syncLogs.slice(0, 12)
  const tags = ['All', ...Array.from(new Set(tasks.map((t) => t.tag)))]
  const shownTasks = tasks.filter((t) => tagFilter === 'All' || t.tag === tagFilter)

  const resolve = (path: string) => {
    const found = findNavItem(path)
    return found ? { path, label: found.item.label, group: found.group.label, section: found.section.label } : null
  }
  const favorites = prefs.favorites.map(resolve).filter((x): x is NonNullable<typeof x> => Boolean(x))
  const recent = prefs.recent.map(resolve).filter((x): x is NonNullable<typeof x> => Boolean(x))
  const removeFavorite = (path: string) =>
    setPrefs((p) => {
      const next = toggleFavorite(p, path)
      saveNavPrefs(roleId, next)
      return next
    })

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-[19px] font-semibold tracking-[-0.01em] text-slate-900">
              {section === 'home' ? 'My Workspace' : section === 'tasks' ? 'My Tasks' : section === 'approvals' ? 'Pending Approvals' : section === 'notifications' ? 'Notifications' : section === 'favorites' ? 'Favorites' : 'Recently Visited'}
            </h1>
            <Badge tone="info">{role.name}</Badge>
          </div>
          <p className="mt-0.5 text-[12px] text-slate-500">
            {section === 'home' ? `Everything ${role.person.split(' ')[0]} needs for today, scoped to your role.` : 'Only items relevant to your role and permissions are shown.'}
          </p>
        </div>
        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-500">Main Office · San Fernando City</span>
      </div>

      {section === 'home' && (
        <>
          <div className="mb-3 rounded-2xl bg-gradient-to-r from-navy-900 via-navy-800 to-brand-800 px-5 py-4 text-white">
            <p className="text-[10px] text-slate-300">Good morning,</p>
            <h2 className="text-[20px] font-semibold tracking-tight">{role.person}</h2>
            <p className="mt-0.5 text-[10.5px] text-slate-400">{role.title} · {role.scope}</p>
            <div className="mt-3 flex flex-wrap gap-1.5 text-[9.5px]">
              <span className="rounded-md bg-white/10 px-2 py-0.5 ring-1 ring-inset ring-white/15">Role-based workspace</span>
              <span className="rounded-md bg-white/10 px-2 py-0.5 ring-1 ring-inset ring-white/15">{visibleGroups(roleId).length} module groups available</span>
              <span className="rounded-md bg-emerald-400/15 px-2 py-0.5 text-emerald-200 ring-1 ring-inset ring-emerald-400/25">Demo session active</span>
            </div>
          </div>

          <div className="mb-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            <KpiCard label="My open tasks" value={String(tasks.length)} hint="Across your modules" icon={<ClipboardList size={14} />} tone="default" />
            <KpiCard label="Pending approvals" value={String(approvals.length)} hint="Awaiting your action" icon={<CheckCircle2 size={14} />} tone="warning" />
            <KpiCard label="Favorites" value={String(favorites.length)} hint="Pinned pages" icon={<Star size={14} />} tone="info" />
            <KpiCard label="Recently visited" value={String(recent.length)} hint="Last pages opened" icon={<Clock3 size={14} />} tone="positive" />
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            <TaskList title="My tasks" subtitle="Relevant to your role" tasks={tasks.slice(0, 5)} footer={<Link to="/workspace/tasks" className="text-[10px] font-medium text-brand-600 hover:underline">Open all tasks →</Link>} />
            <TaskList title="Pending approvals" subtitle="Workflow items awaiting a decision" tasks={approvals.slice(0, 5)} footer={<Link to="/workspace/approvals" className="text-[10px] font-medium text-brand-600 hover:underline">Open approvals →</Link>} />
            <SimpleList title="Favorites" subtitle="Pinned pages" items={favorites} empty="Star a page from the top bar to pin it here." footer={<Link to="/workspace/favorites" className="text-[10px] font-medium text-brand-600 hover:underline">Manage favorites →</Link>} />
            <SimpleList title="Recently visited" subtitle="Quickly reopen a page" items={recent.slice(0, 6)} empty="Pages you open will appear here." footer={<Link to="/workspace/recent" className="text-[10px] font-medium text-brand-600 hover:underline">Full history →</Link>} />
            <div className="card p-4 lg:col-span-2">
              <div className="mb-2 flex items-center justify-between">
                <div><h3 className="text-[12.5px] font-semibold text-slate-900">Notifications</h3><p className="text-[10px] text-slate-400">Latest integration and workflow events</p></div>
                <Link to="/workspace/notifications" className="text-[10px] font-medium text-brand-600 hover:underline">View all →</Link>
              </div>
              <div className="divide-y divide-slate-50">
                {notifications.slice(0, 4).map((n) => (
                  <div key={n.id} className="flex items-start gap-2 py-1.5">
                    <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${n.status === 'Failed' ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-600'}`}><Bell size={10} /></span>
                    <div className="min-w-0 flex-1"><p className="truncate text-[10.5px] font-medium text-slate-600">{n.event}</p><p className="text-[9px] text-slate-400">{n.source} → {n.target} · {n.status}</p></div>
                    <span className="shrink-0 text-[8.5px] text-slate-400">{shortDate(n.timestamp.slice(0, 10))}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {section === 'tasks' && (
        <div className="card p-4">
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            {tags.map((t) => <button key={t} onClick={() => setTagFilter(t)} className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${tagFilter === t ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>{t}</button>)}
            <span className="ml-auto text-[9.5px] text-slate-400">{shownTasks.length} task(s) · from shared demo records</span>
          </div>
          <div className="divide-y divide-slate-100">
            {shownTasks.map((t) => <TaskRow key={`${t.tag}-${t.id}`} task={t} />)}
            {shownTasks.length === 0 && <p className="py-8 text-center text-[11px] text-slate-400">No tasks for this filter.</p>}
          </div>
        </div>
      )}

      {section === 'approvals' && (
        <div className="space-y-2">
          {approvals.map((t) => <TaskRow key={`${t.tag}-${t.id}`} task={t} detailed />)}
          {approvals.length === 0 && <div className="card p-8 text-center text-[11px] text-slate-400">No pending approvals for your role.</div>}
        </div>
      )}

      {section === 'notifications' && (
        <div className="card overflow-hidden">
          <table className="w-full text-left text-[11px]">
            <thead className="table-head"><tr><th className="px-3 py-1.5">Event</th><th className="px-3 py-1.5">Source</th><th className="px-3 py-1.5">Destination</th><th className="px-3 py-1.5">Records</th><th className="px-3 py-1.5">Status</th><th className="px-3 py-1.5">Time</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {notifications.map((n) => (
                <tr key={n.id} className="hover:bg-slate-50/60"><td className="px-3 py-1.5 text-slate-600">{n.event}</td><td className="px-3 py-1.5 text-slate-500">{n.source}</td><td className="px-3 py-1.5 text-slate-500">{n.target}</td><td className="num px-3 py-1.5">{n.records}</td><td className="px-3 py-1.5"><Badge>{n.status}</Badge></td><td className="px-3 py-1.5 text-slate-400">{n.timestamp.replace('T', ' ').slice(5, 16)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(section === 'favorites' || section === 'recent') && (
        <div className="card p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[11.5px] font-semibold text-slate-700">{section === 'favorites' ? 'Pinned pages' : 'Last visited pages'}</p>
            <span className="text-[9px] text-slate-400">Saved per demo role · {role.name}</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {(section === 'favorites' ? favorites : recent).map((f) => (
              <div key={f.path} className="group flex items-center gap-2 rounded-lg border border-slate-200 p-2.5 hover:border-brand-300 hover:bg-brand-50/30">
                <Link to={f.path} className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-medium text-slate-700">{f.label}</p>
                  <p className="truncate text-[9px] text-slate-400">{f.section} · {f.group}</p>
                </Link>
                {section === 'favorites' ? <button onClick={() => removeFavorite(f.path)} title="Remove favorite" className="text-amber-400 hover:text-slate-300"><Star size={12} fill="currentColor" /></button> : <ChevronRight size={12} className="text-slate-300" />}
              </div>
            ))}
            {(section === 'favorites' ? favorites : recent).length === 0 && <p className="col-span-full py-6 text-center text-[11px] text-slate-400">{section === 'favorites' ? 'No favorites yet. Use the star in the top bar.' : 'No pages visited yet.'}</p>}
          </div>
        </div>
      )}
    </div>
  )
}

function TaskList({ title, subtitle, tasks, footer }: { title: string; subtitle: string; tasks: Task[]; footer?: React.ReactNode }) {
  return (
    <div className="card p-4">
      <div className="mb-2"><h3 className="text-[12.5px] font-semibold text-slate-900">{title}</h3><p className="text-[10px] text-slate-400">{subtitle}</p></div>
      <div className="divide-y divide-slate-50">{tasks.map((t) => <TaskRow key={`${t.tag}-${t.id}`} task={t} />)}{tasks.length === 0 && <p className="py-5 text-center text-[10.5px] text-slate-400">Nothing waiting.</p>}</div>
      {footer && <div className="mt-2 border-t border-slate-100 pt-2">{footer}</div>}
    </div>
  )
}

function TaskRow({ task, detailed = false }: { task: Task; detailed?: boolean }) {
  const Icon = TAG_ICON[task.tag] ?? ClipboardList
  return (
    <Link to={task.path} className={`group flex items-center gap-2.5 py-2 first:pt-0 last:pb-0 ${detailed ? 'rounded-lg border border-slate-200 bg-white px-3 hover:border-brand-300 hover:bg-brand-50/30' : ''}`}>
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${task.tone === 'danger' ? 'bg-rose-50 text-rose-500' : task.tone === 'warning' ? 'bg-amber-50 text-amber-600' : 'bg-brand-50 text-brand-600'}`}><Icon size={13} /></span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[11px] font-medium text-slate-700">{task.title} · {task.subject}</p>
        <p className="truncate text-[9.5px] text-slate-400">{task.meta}</p>
      </div>
      <Badge tone={task.tone}>{task.tag}</Badge>
      <ChevronRight size={12} className="shrink-0 text-slate-300 group-hover:text-brand-500" />
    </Link>
  )
}

function SimpleList({ title, subtitle, items, empty, footer }: { title: string; subtitle: string; items: { path: string; label: string; group: string; section: string }[]; empty: string; footer?: React.ReactNode }) {
  return (
    <div className="card p-4">
      <div className="mb-2"><h3 className="text-[12.5px] font-semibold text-slate-900">{title}</h3><p className="text-[10px] text-slate-400">{subtitle}</p></div>
      <div className="space-y-1">
        {items.map((i) => (
          <Link key={i.path} to={i.path} className="flex items-center gap-2 rounded-md px-1.5 py-1 text-[10.5px] text-slate-600 hover:bg-slate-50">
            <span className="flex h-4 w-4 items-center justify-center rounded bg-slate-100 text-slate-400"><ChevronRight size={9} /></span>
            <span className="flex-1 truncate">{i.label}</span>
            <span className="text-[8.5px] text-slate-400">{i.group}</span>
          </Link>
        ))}
        {items.length === 0 && <p className="py-4 text-center text-[10.5px] text-slate-400">{empty}</p>}
      </div>
      {footer && <div className="mt-2 border-t border-slate-100 pt-2">{footer}</div>}
    </div>
  )
}
