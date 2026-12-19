import {
  AlertTriangle,
  ArrowUpRight,
  Banknote,
  Building2,
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  Download,
  FileBarChart2,
  HandCoins,
  Landmark,
  PiggyBank,
  Receipt,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChartCard } from '../components/Charts'
import type { ChartSpec } from '../components/Charts'
import { PageHeader } from '../components/ModulePage'
import { PERIOD_OPTIONS, sliceChartByPeriod } from '../lib/reportFilters'
import { Badge, Button, KpiCard, Progress, useToast } from '../components/ui'
import { APPROVALS, BRANCHES, EXEC_KPIS, LOAN_PRODUCTS, MEETINGS, MONTHLY_SERIES, PRODUCTS, RECENT_TXNS } from '../data/demo'
import { useRole } from '../lib/role'
import { peso, shortDate } from '../lib/format'

const M = 1_000_000

function DashPeriodSelect() {
  const [params, setParams] = useSearchParams()
  const period = params.get('period') ?? '2025-12'
  return (
    <select
      value={period}
      aria-label="Reporting period"
      onChange={(e) => {
        const next = new URLSearchParams(params)
        if (e.target.value === '2025-12') next.delete('period')
        else next.set('period', e.target.value)
        setParams(next, { replace: true })
      }}
      className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-[12px] text-slate-600 outline-none focus:border-brand-400"
    >
      {PERIOD_OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  )
}

function DashChart({ spec }: { spec: ChartSpec }) {
  const [params] = useSearchParams()
  return <ChartCard spec={sliceChartByPeriod(spec, params.get('period') ?? '2025-12')} />
}

function DashHeader({ title, description, actions }: { title: string; description: string; actions?: React.ReactNode }) {
  return (
    <PageHeader
      title={title}
      description={description}
      meta={<><span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">Dashboards</span><span>·</span><span>Main Office, San Fernando City</span><span>·</span><span>Period: December 2025</span></>}
      actions={
        <>
          <DashPeriodSelect />
          {actions ?? (
            <>
              <Button size="sm" icon={<Download size={13} />}>Export</Button>
              <Button size="sm" variant="primary" icon={<FileBarChart2 size={13} />}>Board Pack</Button>
            </>
          )}
        </>
      }
    />
  )
}

function ListPanel({ title, icon, items, footer }: { title: string; icon?: React.ReactNode; items: { title: React.ReactNode; meta?: string; badge?: string; tone?: 'positive' | 'warning' | 'danger' | 'info' | 'neutral' }[]; footer?: React.ReactNode }) {
  return (
    <div className="card flex flex-col p-4">
      <div className="mb-2.5 flex items-center justify-between">
        <h3 className="text-[12.5px] font-semibold text-slate-900">{title}</h3>
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-50 text-slate-400 ring-1 ring-inset ring-slate-200">{icon}</span>
      </div>
      <div className="flex-1 divide-y divide-slate-50">
        {items.map((item, i) => (
          <div key={i} className="flex items-start justify-between gap-3 py-2 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <div className="truncate text-[11.5px] font-medium text-slate-700">{item.title}</div>
              {item.meta && <p className="mt-0.5 text-[10px] text-slate-400">{item.meta}</p>}
            </div>
            {item.badge && <Badge tone={item.tone}>{item.badge}</Badge>}
          </div>
        ))}
      </div>
      {footer && <div className="mt-2.5 border-t border-slate-100 pt-2">{footer}</div>}
    </div>
  )
}

function CompactTxnTable() {
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
        <div>
          <h3 className="text-[12.5px] font-semibold text-slate-900">Recent transactions</h3>
          <p className="text-[10.5px] text-slate-400">Today · all branches · posted entries</p>
        </div>
        <Link to="/membership/transactions" className="flex items-center gap-0.5 text-[10.5px] font-medium text-brand-600 hover:underline">View all <ArrowUpRight size={11} /></Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[11.5px]">
          <thead className="table-head">
            <tr><th className="px-4 py-1.5">Time</th><th className="px-3 py-1.5">Member / payer</th><th className="px-3 py-1.5">Type</th><th className="px-3 py-1.5">Reference</th><th className="px-3 py-1.5 text-right">Amount</th><th className="px-3 py-1.5">Branch</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {RECENT_TXNS.slice(0, 6).map((t, i) => (
              <tr key={t.id} className="hover:bg-slate-50/60">
                <td className="whitespace-nowrap px-4 py-2 text-slate-400">{['09:42 AM', '09:31 AM', '09:18 AM', '08:56 AM', '08:44 AM', '08:21 AM'][i]}</td>
                <td className="whitespace-nowrap px-3 py-2 font-medium text-slate-700">{t.member}</td>
                <td className="whitespace-nowrap px-3 py-2 text-slate-500">{t.type}</td>
                <td className="whitespace-nowrap px-3 py-2 font-mono text-[10px] text-slate-400">{t.reference}</td>
                <td className="num whitespace-nowrap px-3 py-2 text-right font-medium text-slate-700">{peso(t.amount)}</td>
                <td className="whitespace-nowrap px-3 py-2 text-slate-400">{t.branch}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const roleTasks: Record<string, { title: string; meta: string; badge: string; tone: 'positive' | 'warning' | 'danger' | 'info' | 'neutral' }[]> = {
  'super-admin': [
    { title: 'Review approval queue', meta: '5 pending · 2 high priority', badge: 'Action', tone: 'warning' },
    { title: 'Nightly backup completed', meta: 'Dec 19, 2025 · 01:00 AM', badge: 'OK', tone: 'positive' },
    { title: '2 flagged audit events', meta: 'Role change on AP module', badge: 'Review', tone: 'danger' },
  ],
  gm: [
    { title: 'Approve loan restructuring', meta: 'LN-2025-0469 · ₱45,000', badge: 'Approve', tone: 'warning' },
    { title: 'Board pack for Dec 5', meta: 'Due in 2 days', badge: 'Prepare', tone: 'info' },
    { title: 'Branch performance review', meta: 'Bauang collection efficiency 97.8%', badge: 'Insight', tone: 'positive' },
  ],
  accounting: [
    { title: 'Journal entries to post', meta: '3 drafts · JE-2025-0446', badge: 'Post', tone: 'warning' },
    { title: 'Bank reconciliation', meta: 'BDO Main · as of Nov 30', badge: 'Due', tone: 'info' },
    { title: 'Period closing checklist', meta: '8 of 12 tasks complete', badge: 'In progress', tone: 'neutral' },
  ],
  'loan-officer': [
    { title: 'Credit investigation due', meta: 'LN-2025-0465 · C. Villanueva', badge: 'Due', tone: 'warning' },
    { title: 'Past due follow-ups', meta: '23 accounts · ₱2.50M', badge: 'Priority', tone: 'danger' },
    { title: 'Renewal requests', meta: '4 eligible borrowers', badge: 'Review', tone: 'info' },
  ],
  cashier: [
    { title: 'Open teller session', meta: 'Cash on hand ₱250,000', badge: 'Ready', tone: 'positive' },
    { title: 'Withdrawal requests', meta: '2 awaiting release', badge: 'Process', tone: 'warning' },
    { title: 'POS shift started', meta: 'Terminal 01 · 08:00 AM', badge: 'Active', tone: 'info' },
  ],
  membership: [
    { title: 'Membership applications', meta: '4 pending committee review', badge: 'Review', tone: 'warning' },
    { title: 'Certificates for signature', meta: '3 released · 1 for signature', badge: 'Docs', tone: 'info' },
    { title: 'KYC expiring IDs', meta: '27 within 60 days', badge: 'Follow up', tone: 'danger' },
  ],
  inventory: [
    { title: 'Low stock items', meta: '4 products below reorder point', badge: 'Reorder', tone: 'warning' },
    { title: 'PO to receive', meta: 'PO-2025-0190 · partially delivered', badge: 'Receive', tone: 'info' },
    { title: 'Physical count variance', meta: '6 SKUs over tolerance', badge: 'Investigate', tone: 'danger' },
  ],
  board: [
    { title: 'Board meeting Dec 5', meta: '11 attendees expected · 2:00 PM', badge: 'Upcoming', tone: 'info' },
    { title: 'Audit findings for review', meta: '4 open findings', badge: 'Oversight', tone: 'warning' },
    { title: '2026 budget draft', meta: 'For board approval', badge: 'Read', tone: 'neutral' },
  ],
  member: [
    { title: 'Loan amortization due', meta: 'Dec 20 · ₱6,643.81', badge: 'Pay', tone: 'warning' },
    { title: 'Dividend posted', meta: '₱25,220 · Oct 30', badge: 'Credit', tone: 'positive' },
    { title: 'General Assembly', meta: 'Jan 24, 2026 · 9:00 AM', badge: 'Attend', tone: 'info' },
  ],
}

/* ------------------------------- Executive -------------------------------- */

export function ExecutiveDashboard() {
  const { role } = useRole()
  const tasks = (roleTasks[role.id] ?? roleTasks.gm).map((t) => ({ ...t }))
  const lowStock = PRODUCTS.filter((p) => p.stock <= p.reorder).slice(0, 4)
  const upcoming = MEETINGS.filter((m) => m.status === 'Scheduled')

  const kpis = [
    { label: 'Registered members', value: EXEC_KPIS.members.toLocaleString(), delta: '18 this month', hint: '3 branches', icon: <Users size={14} />, tone: 'default' as const, trend: 'up' as const },
    { label: 'Active members', value: EXEC_KPIS.activeMembers.toLocaleString(), delta: '87.2%', hint: 'of registered', icon: <CheckCircle2 size={14} />, tone: 'positive' as const, trend: 'up' as const },
    { label: 'Paid-up share capital', value: peso(EXEC_KPIS.shareCapital, { compact: true }), delta: '4.2% YTD', hint: '₱38.20M subscribed', icon: <Landmark size={14} />, tone: 'positive' as const, trend: 'up' as const },
    { label: 'Savings deposits', value: peso(EXEC_KPIS.savings, { compact: true }), delta: '2.4% MoM', hint: '2,140 depositors', icon: <PiggyBank size={14} />, tone: 'default' as const, trend: 'up' as const },
    { label: 'Loan portfolio', value: peso(EXEC_KPIS.loans, { compact: true }), delta: '3.1% MoM', hint: '1,047 borrowers', icon: <HandCoins size={14} />, tone: 'default' as const, trend: 'up' as const },
    { label: 'Monthly collections', value: peso(EXEC_KPIS.collections, { compact: true }), delta: '96.4% eff.', hint: 'Target ₱8.80M', icon: <Receipt size={14} />, tone: 'positive' as const, trend: 'up' as const },
    { label: 'Past due loans', value: peso(EXEC_KPIS.pastDue, { compact: true }), delta: '5.95% PAR', hint: 'Policy cap 8%', icon: <AlertTriangle size={14} />, tone: 'warning' as const, trend: 'down' as const },
    { label: 'Branches', value: '3', delta: 'All operational', hint: 'Main · Bauang · Agoo', icon: <Building2 size={14} />, tone: 'default' as const, trend: 'flat' as const },
  ]

  return (
    <div>
      <DashHeader title="Executive Overview" description="Consolidated cooperative performance across membership, capital, savings, loans and collections." />

      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-brand-100 bg-gradient-to-r from-brand-50/80 to-white px-4 py-2.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">{role.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-semibold text-slate-800">Good morning, {role.person.split(' ')[0]} · {role.name}</p>
          <p className="text-[10.5px] text-slate-500">Your workspace shows {role.scope.toLowerCase()} widgets. Switch demo roles from the top bar to see other perspectives.</p>
        </div>
        <Badge tone="info">Role-aware dashboard</Badge>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {kpis.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>

      <div className="mb-3 grid gap-3 lg:grid-cols-2">
        <DashChart spec={{ type: 'area', title: 'Membership growth', subtitle: 'Registered members · Jan–Dec 2025', data: MONTHLY_SERIES, series: [{ key: 'members', label: 'Registered members', color: '#2557d8' }] }} />
        <DashChart spec={{ type: 'area', title: 'Savings deposits', subtitle: 'Total member savings', currency: true, data: MONTHLY_SERIES.map((d) => ({ ...d, savings: d.savings * M })), series: [{ key: 'savings', label: 'Savings deposits', color: '#10b981' }] }} />
        <DashChart spec={{ type: 'bar', title: 'Loan portfolio', subtitle: 'Outstanding balance by month', currency: true, data: MONTHLY_SERIES.map((d) => ({ ...d, loans: d.loans * M })), series: [{ key: 'loans', label: 'Loan portfolio', color: '#0ea5e9' }] }} />
        <DashChart spec={{ type: 'line', title: 'Monthly collections', subtitle: 'Cash collected vs. past due', currency: true, data: MONTHLY_SERIES.map((d) => ({ ...d, collections: d.collections * M, pastDue: d.pastDue * M })), series: [{ key: 'collections', label: 'Collections', color: '#2557d8' }, { key: 'pastDue', label: 'Past due', color: '#f43f5e' }], legend: true }} />
      </div>

      <div className="mb-3 grid gap-3 xl:grid-cols-3">
        <div className="xl:col-span-2"><CompactTxnTable /></div>
        <ListPanel
          title="Pending approvals"
          icon={<ClipboardCheckIcon />}
          items={APPROVALS.slice(0, 4).map((a) => ({ title: a.title, meta: `${a.type} · ${peso(a.amount)} · ${a.requester}`, badge: a.priority, tone: a.priority === 'High' ? 'danger' : a.priority === 'Normal' ? 'warning' : 'neutral' }))}
          footer={<Link to="/loans/approvals" className="text-[10.5px] font-medium text-brand-600 hover:underline">Open approval queue →</Link>}
        />
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <ListPanel title="Your priority queue" icon={<TrendingUp size={12} />} items={tasks} footer={<span className="text-[10px] text-slate-400">Widgets adapt to the active demo role.</span>} />
        <ListPanel title="Upcoming meetings" icon={<CalendarClock size={12} />} items={upcoming.map((m) => ({ title: m.title, meta: `${shortDate(m.date)} · ${m.attendees.toLocaleString()} attendees`, badge: m.type === 'General Assembly' ? 'GA' : 'Board', tone: 'info' }))} footer={<Link to="/governance/meetings" className="text-[10.5px] font-medium text-brand-600 hover:underline">Meeting calendar →</Link>} />
        <ListPanel title="Low stock alerts" icon={<AlertTriangle size={12} />} items={lowStock.map((p) => ({ title: p.name, meta: `${p.stock} ${p.unit} left · reorder at ${p.reorder}`, badge: p.stock === 0 ? 'Out' : 'Low', tone: p.stock === 0 ? 'danger' : 'warning' }))} footer={<Link to="/inventory/reorder" className="text-[10.5px] font-medium text-brand-600 hover:underline">Manage reorders →</Link>} />
        <ListPanel
          title="Branch snapshot"
          icon={<Building2 size={12} />}
          items={BRANCHES.map((b) => ({ title: `${b.name} – ${b.city}`, meta: `${b.members.toLocaleString()} members · ${peso(b.loans, { compact: true })} loans`, badge: b.code, tone: 'neutral' }))}
          footer={<Link to="/dashboard/branches" className="text-[10.5px] font-medium text-brand-600 hover:underline">Branch performance →</Link>}
        />
      </div>
    </div>
  )
}

const ClipboardCheckIcon = () => <CheckCircle2 size={12} />

/* -------------------------------- Financial ------------------------------- */

export function FinancialDashboard() {
  return (
    <div>
      <DashHeader title="Financial Overview" description="Balance sheet position, income performance and liquidity indicators for the cooperative." />
      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Total assets" value="₱71.94M" delta="3.4% YTD" hint="As of Dec 31, 2025" icon={<Wallet size={14} />} tone="default" trend="up" />
        <KpiCard label="Total liabilities" value="₱32.50M" delta="Deposits-driven" hint="45.2% of assets" icon={<Banknote size={14} />} tone="default" trend="flat" />
        <KpiCard label="Total equity" value="₱39.44M" delta="1.8% YTD" hint="Share capital ₱35.00M" icon={<Landmark size={14} />} tone="positive" trend="up" />
        <KpiCard label="Net surplus (FY2025)" value="₱1.24M" delta="+12.4%" hint="Net margin 17.7%" icon={<TrendingUp size={14} />} tone="positive" trend="up" />
        <KpiCard label="Cash position" value="₱8.42M" delta="Stable" hint="3 bank accounts" icon={<CircleDollarSign size={14} />} tone="default" trend="flat" />
        <KpiCard label="Liquidity ratio" value="132.4%" delta="Above 100%" hint="Policy minimum 110%" icon={<Receipt size={14} />} tone="positive" trend="up" />
      </div>
      <div className="mb-3 grid gap-3 lg:grid-cols-2">
        <DashChart spec={{ type: 'bar', title: 'Revenue vs. expenses', subtitle: 'Monthly, in ₱ millions', data: [{ month: 'Jul', revenue: 0.52, expenses: 0.44 }, { month: 'Aug', revenue: 0.55, expenses: 0.46 }, { month: 'Sep', revenue: 0.57, expenses: 0.47 }, { month: 'Oct', revenue: 0.59, expenses: 0.48 }, { month: 'Nov', revenue: 0.61, expenses: 0.49 }, { month: 'Dec', revenue: 0.64, expenses: 0.52 }], series: [{ key: 'revenue', label: 'Revenue', color: '#2557d8' }, { key: 'expenses', label: 'Expenses', color: '#f59e0b' }], legend: true }} />
        <DashChart spec={{ type: 'donut', title: 'Revenue mix', subtitle: 'Where the cooperative earns', data: [{ name: 'Loan interest', value: 4850000 }, { name: 'Store sales', value: 1560000 }, { name: 'Service fees', value: 380000 }, { name: 'Investments', value: 210000 }], xKey: 'name', series: [{ key: 'value', label: 'Revenue' }], currency: true }} />
        <DashChart spec={{ type: 'line', title: 'Net surplus trend', subtitle: 'Monthly surplus, ₱ thousands', data: [{ month: 'Jul', surplus: 82 }, { month: 'Aug', surplus: 91 }, { month: 'Sep', surplus: 96 }, { month: 'Oct', surplus: 104 }, { month: 'Nov', surplus: 111 }, { month: 'Dec', surplus: 124 }], series: [{ key: 'surplus', label: 'Net surplus', color: '#10b981' }] }} />
        <div className="card p-4">
          <h3 className="text-[13px] font-semibold text-slate-900">Financial health indicators</h3>
          <p className="text-[11px] text-slate-500">Draft ratios · demo values</p>
          <div className="mt-3 space-y-3">
            {[{ label: 'Capital adequacy ratio', value: 21.4, target: '≥ 10%', cap: 40 }, { label: 'Loan-to-deposit ratio', value: 84.2, target: '≤ 90%', cap: 100 }, { label: 'Delinquency rate', value: 5.95, target: '≤ 8%', cap: 12 }, { label: 'Liquidity ratio', value: 132.4, target: '≥ 110%', cap: 160 }].map((r) => (
              <div key={r.label}>
                <div className="mb-1 flex justify-between text-[11px]"><span className="text-slate-600">{r.label}</span><span className="num font-medium text-slate-800">{r.value}% <span className="text-[9.5px] font-normal text-slate-400">({r.target})</span></span></div>
                <Progress value={(r.value / r.cap) * 100} tone={r.label === 'Delinquency rate' ? 'bg-amber-500' : 'bg-brand-500'} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="card p-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-[13px] font-semibold text-slate-900">Financial statement quick links</h3>
          <Badge tone="neutral">FY 2025</Badge>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[{ label: 'Trial Balance', path: '/accounting/trial-balance', note: 'Debits = Credits' }, { label: 'Income Statement', path: '/accounting/income-statement', note: 'Net surplus ₱1.24M' }, { label: 'Balance Sheet', path: '/accounting/balance-sheet', note: 'Total assets ₱69.50M' }, { label: 'Cash Flow Statement', path: '/accounting/cash-flow', note: 'Net change -₱310K' }].map((s) => (
            <Link key={s.path} to={s.path} className="group rounded-lg border border-slate-200 p-3 transition hover:border-brand-300 hover:shadow-sm">
              <div className="flex items-center justify-between"><span className="text-[12px] font-medium text-slate-800">{s.label}</span><ArrowUpRight size={13} className="text-slate-300 group-hover:text-brand-500" /></div>
              <p className="mt-0.5 text-[10.5px] text-slate-400">{s.note}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------- Membership -------------------------------- */

export function MembershipDashboard() {
  return (
    <div>
      <DashHeader title="Membership Overview" description="Member growth, category mix, branch distribution and engagement across the cooperative." />
      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-5">
        <KpiCard label="Registered members" value="2,500" delta="18 this month" icon={<Users size={14} />} tone="default" trend="up" />
        <KpiCard label="Active members" value="2,180" delta="87.2%" icon={<CheckCircle2 size={14} />} tone="positive" trend="up" />
        <KpiCard label="Retention rate" value="94.6%" delta="+1.2 pts" hint="Rolling 12 months" icon={<TrendingUp size={14} />} tone="positive" trend="up" />
        <KpiCard label="Avg. share capital" value="₱14,000" hint="Per member" icon={<Landmark size={14} />} tone="default" trend="up" />
        <KpiCard label="Portal enrollees" value="1,684" delta="67.4%" hint="Of active members" icon={<Wallet size={14} />} tone="default" trend="up" />
      </div>
      <div className="mb-3 grid gap-3 lg:grid-cols-2">
        <DashChart spec={{ type: 'area', title: 'Member growth', subtitle: 'Rolling 12 months', data: MONTHLY_SERIES, series: [{ key: 'members', label: 'Members', color: '#2557d8' }] }} />
        <DashChart spec={{ type: 'bar', title: 'Members by branch', subtitle: 'Registered members', data: BRANCHES.map((b) => ({ branch: b.city, members: b.members })), series: [{ key: 'members', label: 'Members', color: '#0ea5e9' }] }} />
        <DashChart spec={{ type: 'donut', title: 'Membership category mix', subtitle: 'By type', data: [{ name: 'Regular', value: 2106 }, { name: 'Associate', value: 358 }, { name: 'Institutional', value: 36 }], xKey: 'name', series: [{ key: 'value', label: 'Members' }] }} />
        <DashChart spec={{ type: 'line', title: 'New members per month', subtitle: 'Net additions', data: [{ month: 'Jul', added: 26 }, { month: 'Aug', added: 33 }, { month: 'Sep', added: 26 }, { month: 'Oct', added: 25 }, { month: 'Nov', added: 26 }, { month: 'Dec', added: 18 }], series: [{ key: 'added', label: 'New members', color: '#10b981' }] }} />
      </div>
      <div className="grid gap-3 xl:grid-cols-3">
        <div className="card overflow-hidden xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
            <h3 className="text-[12.5px] font-semibold text-slate-900">Newest members</h3>
            <Link to="/membership/directory" className="text-[10.5px] font-medium text-brand-600 hover:underline">Member directory →</Link>
          </div>
          <table className="w-full text-left text-[11.5px]">
            <thead className="table-head"><tr><th className="px-4 py-1.5">Member</th><th className="px-3 py-1.5">Branch</th><th className="px-3 py-1.5">Joined</th><th className="px-3 py-1.5">Share capital</th><th className="px-3 py-1.5">Status</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {[['Mark Anthony V. Soriano', 'Main Office', '2024-10-12', '₱8,000.00', 'Pending'], ['Teresita Q. Abad', 'Branch 3 – Agoo', '2023-01-25', '₱186,000.00', 'Active'], ['Rowena A. Marquez', 'Branch 2 – Bauang', '2021-03-08', '₱128,000.00', 'Active'], ['Cristina M. Villanueva', 'Main Office', '2020-02-14', '₱158,000.00', 'Active']].map((r) => (
                <tr key={r[0]}><td className="px-4 py-2 font-medium text-slate-700">{r[0]}</td><td className="px-3 py-2 text-slate-500">{r[1]}</td><td className="px-3 py-2 text-slate-500">{shortDate(r[2])}</td><td className="num px-3 py-2">{r[3]}</td><td className="px-3 py-2"><Badge>{r[4]}</Badge></td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <ListPanel title="Membership watchlist" icon={<Users size={12} />} items={[{ title: 'Unverified KYC documents', meta: '331 documents pending', badge: 'Follow up', tone: 'warning' }, { title: 'Dormant savings members', meta: '236 members inactive', badge: 'Reactivate', tone: 'danger' }, { title: 'Beneficiaries missing', meta: '84 active members', badge: 'Update', tone: 'warning' }, { title: 'Portal invitations', meta: '816 not yet enrolled', badge: 'Invite', tone: 'info' }]} />
      </div>
    </div>
  )
}

/* ------------------------------- Loan portfolio ---------------------------- */

export function LoanPortfolioDashboard() {
  return (
    <div>
      <DashHeader title="Loan Portfolio" description="Portfolio quality, product mix, disbursements and delinquency position of the cooperative." />
      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Outstanding portfolio" value="₱42.00M" delta="3.1% MoM" icon={<HandCoins size={14} />} tone="default" trend="up" />
        <KpiCard label="Active borrowers" value="1,047" hint="41.9% of members" icon={<Users size={14} />} tone="default" trend="up" />
        <KpiCard label="Past due" value="₱2.50M" delta="5.95% PAR" icon={<AlertTriangle size={14} />} tone="warning" trend="down" />
        <KpiCard label="Released this month" value="₱3.24M" delta="68 loans" icon={<Banknote size={14} />} tone="positive" trend="up" />
        <KpiCard label="Collections" value="₱8.50M" delta="96.4%" hint="Collection efficiency" icon={<Receipt size={14} />} tone="positive" trend="up" />
        <KpiCard label="Allowance for losses" value="₱750K" hint="1.79% of portfolio" icon={<Landmark size={14} />} tone="default" trend="flat" />
      </div>
      <div className="mb-3 grid gap-3 lg:grid-cols-2">
        <DashChart spec={{ type: 'area', title: 'Portfolio trend', subtitle: 'Outstanding balance', currency: true, data: MONTHLY_SERIES.map((d) => ({ ...d, loans: d.loans * M })), series: [{ key: 'loans', label: 'Portfolio', color: '#0ea5e9' }] }} />
        <DashChart spec={{ type: 'pie', title: 'Portfolio by product', subtitle: 'Outstanding balance', currency: true, data: LOAN_PRODUCTS.map((p) => ({ name: p.name, value: p.portfolio })), xKey: 'name', series: [{ key: 'value', label: 'Portfolio' }] }} />
        <DashChart spec={{ type: 'bar', title: 'Aging of receivables', subtitle: 'Outstanding by bucket, ₱ millions', data: [{ bucket: 'Current', amount: 34.8 }, { bucket: '1–30', amount: 4.2 }, { bucket: '31–60', amount: 1.6 }, { bucket: '61–90', amount: 0.9 }, { bucket: '90+', amount: 0.5 }], series: [{ key: 'amount', label: 'Outstanding (₱M)', color: '#f59e0b' }] }} />
        <DashChart spec={{ type: 'line', title: 'Collection efficiency', subtitle: 'Collected vs. collectibles', data: [{ month: 'Jul', rate: 94.2 }, { month: 'Aug', rate: 94.8 }, { month: 'Sep', rate: 95.1 }, { month: 'Oct', rate: 95.6 }, { month: 'Nov', rate: 96.1 }, { month: 'Dec', rate: 96.4 }], series: [{ key: 'rate', label: 'Efficiency %', color: '#10b981' }] }} />
      </div>
      <div className="grid gap-3 xl:grid-cols-3">
        <div className="card overflow-hidden xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
            <h3 className="text-[12.5px] font-semibold text-slate-900">For approval · priority loans</h3>
            <Link to="/loans/applications" className="text-[10.5px] font-medium text-brand-600 hover:underline">Loan applications →</Link>
          </div>
          <table className="w-full text-left text-[11.5px]">
            <thead className="table-head"><tr><th className="px-4 py-1.5">Application</th><th className="px-3 py-1.5">Member</th><th className="px-3 py-1.5">Product</th><th className="px-3 py-1.5 text-right">Amount</th><th className="px-3 py-1.5">Status</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {[['LN-2025-0462', 'Teresita Q. Abad', 'Multipurpose', '₱220,000.00', 'In Review'], ['LN-2025-0465', 'Cristina M. Villanueva', 'Regular', '₱60,000.00', 'For Evaluation'], ['LN-2025-0484', 'Maria Elena B. Dela Cruz', 'Salary', '₱90,000.00', 'Submitted']].map((r) => (
                <tr key={r[0]}><td className="px-4 py-2 font-mono text-[10.5px] text-slate-500">{r[0]}</td><td className="px-3 py-2 font-medium text-slate-700">{r[1]}</td><td className="px-3 py-2 text-slate-500">{r[2]}</td><td className="num px-3 py-2 text-right">{r[3]}</td><td className="px-3 py-2"><Badge>{r[4]}</Badge></td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <ListPanel title="Delinquency watch" icon={<AlertTriangle size={12} />} items={[{ title: 'Florante G. Estrada', meta: '90+ days · ₱78,500', badge: 'Critical', tone: 'danger' }, { title: 'Ricardo S. Agustin', meta: '45 days · ₱45,000', badge: 'Past due', tone: 'warning' }, { title: '4 accounts due this week', meta: 'Total ₱86,200', badge: 'Follow up', tone: 'info' }]} footer={<span className="text-[10px] text-slate-400">PAR 5.95% · within 8% policy cap</span>} />
      </div>
    </div>
  )
}

/* -------------------------------- Branch ---------------------------------- */

export function BranchDashboard() {
  const toast = useToast()
  return (
    <div>
      <DashHeader title="Branch Performance" description="Comparative performance of the three branches across member growth, capital, savings, loans and collections." />
      <div className="mb-4 grid gap-3 md:grid-cols-3">
        {BRANCHES.map((b, i) => (
          <div key={b.code} className="card p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[12.5px] font-semibold text-slate-800">{b.name}</p>
                <p className="text-[10.5px] text-slate-400">{b.city} · Manager: {b.manager}</p>
              </div>
              <span className={`rounded-md px-1.5 py-0.5 text-[9.5px] font-bold ${i === 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{i === 0 ? 'TOP' : b.code}</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
              <div><p className="text-[9.5px] uppercase tracking-wide text-slate-400">Members</p><p className="num font-semibold text-slate-800">{b.members.toLocaleString()}</p></div>
              <div><p className="text-[9.5px] uppercase tracking-wide text-slate-400">Savings</p><p className="num font-semibold text-slate-800">{peso(b.savings, { compact: true })}</p></div>
              <div><p className="text-[9.5px] uppercase tracking-wide text-slate-400">Loans</p><p className="num font-semibold text-slate-800">{peso(b.loans, { compact: true })}</p></div>
              <div><p className="text-[9.5px] uppercase tracking-wide text-slate-400">Efficiency</p><p className="num font-semibold text-slate-800">{['97.2%', '96.1%', '94.8%'][i]}</p></div>
            </div>
            <Progress value={[97.2, 96.1, 94.8][i]} tone={i === 0 ? 'bg-emerald-500' : 'bg-brand-500'} className="mt-3" />
            <Button size="xs" className="mt-2.5 w-full" onClick={() => toast({ tone: 'info', title: `${b.name} branch report`, message: 'Branch detail is simulated in this demo.' })}>Open branch detail</Button>
          </div>
        ))}
      </div>
      <div className="mb-3 grid gap-3 lg:grid-cols-2">
        <DashChart spec={{ type: 'bar', title: 'Branch comparison', subtitle: 'Members, savings and loans (₱M)', data: BRANCHES.map((b) => ({ branch: b.city, Members: b.members, 'Savings (₱M)': +(b.savings / M).toFixed(2), 'Loans (₱M)': +(b.loans / M).toFixed(2) })), series: [{ key: 'Members', label: 'Members', color: '#2557d8' }, { key: 'Savings (₱M)', label: 'Savings (₱M)', color: '#10b981' }, { key: 'Loans (₱M)', label: 'Loans (₱M)', color: '#f59e0b' }], legend: true }} />
        <DashChart spec={{ type: 'line', title: 'Collection efficiency by branch', subtitle: 'Last 6 months', data: [{ month: 'Jul', main: 96.2, bauang: 94.8, agoo: 93.1 }, { month: 'Aug', main: 96.6, bauang: 95.2, agoo: 93.6 }, { month: 'Sep', main: 96.8, bauang: 95.6, agoo: 94.0 }, { month: 'Oct', main: 97.0, bauang: 95.9, agoo: 94.3 }, { month: 'Nov', main: 97.1, bauang: 96.0, agoo: 94.6 }, { month: 'Dec', main: 97.2, bauang: 96.1, agoo: 94.8 }], series: [{ key: 'main', label: 'Main Office', color: '#2557d8' }, { key: 'bauang', label: 'Bauang', color: '#10b981' }, { key: 'agoo', label: 'Agoo', color: '#f59e0b' }], legend: true }} />
      </div>
      <div className="card overflow-hidden">
        <div className="border-b border-slate-200 px-4 py-2.5"><h3 className="text-[12.5px] font-semibold text-slate-900">Branch scoreboard</h3><p className="text-[10.5px] text-slate-400">Dec 2025 · targets in parentheses</p></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11.5px]">
            <thead className="table-head"><tr><th className="px-4 py-1.5">Branch</th><th className="px-3 py-1.5">Manager</th><th className="px-3 py-1.5 text-right">Members</th><th className="px-3 py-1.5 text-right">Share capital</th><th className="px-3 py-1.5 text-right">Savings</th><th className="px-3 py-1.5 text-right">Loans</th><th className="px-3 py-1.5">Collection</th><th className="px-3 py-1.5">Rating</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {BRANCHES.map((b, i) => (
                <tr key={b.code}><td className="px-4 py-2 font-medium text-slate-700">{b.name}<span className="block text-[10px] font-normal text-slate-400">{b.city}</span></td><td className="px-3 py-2 text-slate-500">{b.manager}</td><td className="num px-3 py-2 text-right">{b.members.toLocaleString()}</td><td className="num px-3 py-2 text-right">{peso([14.8, 6.2, 4.0][i] * M, { compact: true })}</td><td className="num px-3 py-2 text-right">{peso(b.savings, { compact: true })}</td><td className="num px-3 py-2 text-right">{peso(b.loans, { compact: true })}</td><td className="px-3 py-2"><Badge tone={i === 0 ? 'positive' : 'info'}>{['97.2%', '96.1%', '94.8%'][i]}</Badge></td><td className="px-3 py-2"><span className="text-amber-500">{'★'.repeat(4 - i)}{'☆'.repeat(i + 1)}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export const BRANCH_SCOREBOARD_NOTE = 'Branch targets are reviewed quarterly by the Board Operations Committee.'
