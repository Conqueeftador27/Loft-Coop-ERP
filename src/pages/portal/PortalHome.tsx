import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  CalendarClock,
  ChevronRight,
  CircleDollarSign,
  Download,
  FileText,
  HandCoins,
  Landmark,
  Mail,
  MapPin,
  Megaphone,
  Pencil,
  Phone,
  PiggyBank,
  Plus,
  Receipt,
  Sparkles,
  Wallet,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChartCard } from '../../components/Charts'
import { Avatar, Badge, Button, Field, Modal, Progress, useToast } from '../../components/ui'
import { ANNOUNCEMENTS, COOP, LOANS, MEMBERS, SAVINGS } from '../../data/demo'
import { peso, shortDate } from '../../lib/format'

export const member = MEMBERS[0]
export const memberSavings = SAVINGS.filter((s) => s.member === member.name)
export const activeLoan = LOANS.find((l) => l.memberId === member.id && l.balance > 0)!
export const nextDue = '2025-12-20'

export const portalTxns = [
  { id: 'TX-20251205-0041', date: '2025-12-05', desc: 'Loan payment – LN-2025-0418', type: 'Loan', ref: 'OR-448201', amount: -6643.81, balance: 262400 },
  { id: 'TX-20251201-0022', date: '2025-12-01', desc: 'Cash deposit – Regular savings', type: 'Savings', ref: 'OR-448112', amount: 5000, balance: 269043.81 },
  { id: 'TX-20251128-0198', date: '2025-11-28', desc: 'Share capital contribution', type: 'Shares', ref: 'OR-447890', amount: -10000, balance: 264043.81 },
  { id: 'TX-20251125-0176', date: '2025-11-25', desc: 'Savings deposit – payroll', type: 'Savings', ref: 'OR-447712', amount: 2500, balance: 274043.81 },
  { id: 'TX-20251115-0154', date: '2025-11-15', desc: 'Loan amortization', type: 'Loan', ref: 'OR-447521', amount: -6643.81, balance: 271543.81 },
  { id: 'TX-20251110-0132', date: '2025-11-10', desc: 'Loan proceeds – LN-2025-0418', type: 'Loan', ref: 'CV-220089', amount: 200000, balance: 278187.62 },
  { id: 'TX-20251105-0117', date: '2025-11-05', desc: 'Store purchase – Main Office', type: 'Store', ref: 'POS-091744', amount: -1245.5, balance: 78187.62 },
  { id: 'TX-20251030-0098', date: '2025-10-30', desc: 'Dividend credit – 2025', type: 'Shares', ref: 'DV-2025-0041', amount: 25220, balance: 79433.12 },
]

export const amortSchedule = (() => {
  const r = activeLoan.rate / 100 / 12
  const amort = activeLoan.amortization
  let balance = activeLoan.principal
  return Array.from({ length: 12 }, (_, i) => {
    const interest = balance * r
    const principal = amort - interest
    balance = Math.max(0, balance - principal)
    const d = new Date('2025-11-10T00:00:00')
    d.setMonth(d.getMonth() + i + 1)
    return { no: i + 1, due: d.toISOString().slice(0, 10), amort, interest, principal, balance, status: i === 0 ? 'Paid' : i === 1 ? 'Due' : 'Upcoming' }
  })
})()

export function PortalCard({ title, subtitle, action, children, className = '' }: { title?: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${className}`}>
      {(title || action) && (
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            {title && <h3 className="text-[12.5px] font-semibold text-slate-800">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-[10.5px] text-slate-400">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  )
}

export function PortalStat({ label, value, hint, icon, tone = 'bg-brand-50 text-brand-600' }: { label: string; value: string; hint?: string; icon: ReactNode; tone?: string }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-start justify-between">
        <p className="text-[10.5px] font-medium uppercase tracking-wide text-slate-400">{label}</p>
        <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${tone}`}>{icon}</span>
      </div>
      <p className="num mt-1.5 text-[19px] font-semibold tracking-tight text-slate-900">{value}</p>
      {hint && <p className="mt-0.5 text-[10.5px] text-slate-400">{hint}</p>}
    </div>
  )
}

export function PortalTxnList({ rows, limit }: { rows: typeof portalTxns; limit?: number }) {
  return (
    <div className="divide-y divide-slate-100">
      {(limit ? rows.slice(0, limit) : rows).map((t) => (
        <div key={t.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${t.amount < 0 ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-600'}`}>
            {t.amount < 0 ? <ArrowUpRight size={14} /> : <ArrowDownLeft size={14} />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11.5px] font-medium text-slate-700">{t.desc}</p>
            <p className="text-[9.5px] text-slate-400">{shortDate(t.date)} · {t.ref} · {t.type}</p>
          </div>
          <div className="text-right">
            <p className={`num text-[11.5px] font-semibold ${t.amount < 0 ? 'text-slate-700' : 'text-emerald-600'}`}>{t.amount < 0 ? '−' : '+'}{peso(Math.abs(t.amount))}</p>
            <p className="num text-[9px] text-slate-400">bal {peso(t.balance)}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

const quickActions = [
  { label: 'Deposit', icon: ArrowDownLeft, tone: 'bg-emerald-50 text-emerald-600' },
  { label: 'Pay loan', icon: Banknote, tone: 'bg-brand-50 text-brand-600' },
  { label: 'Apply loan', icon: HandCoins, tone: 'bg-violet-50 text-violet-600' },
  { label: 'Statement', icon: FileText, tone: 'bg-amber-50 text-amber-600' },
]

/* ------------------------------- Dashboard -------------------------------- */

export function PortalDashboard() {
  const toast = useToast()
  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-brand-800 p-5 text-white sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand-500/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-sky-400/10 blur-2xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-[11px] text-slate-300"><Sparkles size={12} className="text-amber-300" /> Good morning, Maria Elena</p>
            <h1 className="mt-1 text-[22px] font-semibold tracking-tight">Your cooperative, at your fingertips.</h1>
            <p className="mt-0.5 text-[11px] text-slate-400">{member.id} · {member.branch} · Member since {new Date(member.joined).getFullYear()}</p>
            <div className="mt-4 flex flex-wrap items-end gap-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-slate-400">Total savings</p>
                <p className="num text-[27px] font-semibold leading-none">{peso(member.savings)}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-slate-400">Share capital</p>
                <p className="num text-[16px] font-semibold leading-none text-slate-200">{peso(member.shareCapital)}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-slate-400">Loan balance</p>
                <p className="num text-[16px] font-semibold leading-none text-amber-300">{peso(activeLoan.balance)}</p>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            {quickActions.map((a) => (
              <button key={a.label} onClick={() => toast({ tone: 'info', title: a.label, message: 'This quick action is simulated in the portal demo.' })} className="flex w-[62px] flex-col items-center gap-1 rounded-xl bg-white/10 px-2 py-2.5 text-[9.5px] font-medium text-white ring-1 ring-inset ring-white/15 backdrop-blur transition hover:bg-white/15">
                <a.icon size={15} /> {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <PortalStat label="Regular savings" value={peso(112400)} hint="SA-0001-018 · 2.5% p.a." icon={<PiggyBank size={14} />} tone="bg-emerald-50 text-emerald-600" />
        <PortalStat label="Time deposit" value={peso(150000)} hint="SA-0001-019 · matures Jun 2026" icon={<Landmark size={14} />} tone="bg-sky-50 text-sky-600" />
        <PortalStat label="Next amortization" value={peso(activeLoan.amortization)} hint={`Due ${shortDate(nextDue)}`} icon={<CalendarClock size={14} />} tone="bg-amber-50 text-amber-600" />
        <PortalStat label="Dividends (2025)" value={peso(25220)} hint="Posted Oct 30, 2025" icon={<CircleDollarSign size={14} />} tone="bg-violet-50 text-violet-600" />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <PortalCard title="Active loan" subtitle={`${activeLoan.product} · ${activeLoan.id}`} action={<Link to="/portal/loans" className="text-[10.5px] font-medium text-brand-600 hover:underline">View loan →</Link>}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
                {[['Outstanding balance', peso(activeLoan.balance)], ['Monthly amortization', peso(activeLoan.amortization)], ['Interest rate', `${activeLoan.rate}% p.a.`], ['Term', `${activeLoan.term} months`]].map(([a, b]) => (
                  <div key={a}><p className="text-[9px] uppercase tracking-wide text-slate-400">{a}</p><p className="num text-[12px] font-semibold text-slate-800">{b}</p></div>
                ))}
              </div>
              <Link to="/portal/amortization" className="inline-flex h-8 items-center gap-1 rounded-lg bg-brand-600 px-3 text-[11px] font-medium text-white hover:bg-brand-700">Pay amortization <ArrowRight size={12} /></Link>
            </div>
            <div className="mt-3">
              <div className="mb-1 flex justify-between text-[9.5px] text-slate-400"><span>Repayment progress</span><span>{Math.round(((activeLoan.principal - activeLoan.balance) / activeLoan.principal) * 100)}% paid · 1 of 36 months</span></div>
              <Progress value={((activeLoan.principal - activeLoan.balance) / activeLoan.principal) * 100} tone="bg-brand-500" className="h-2" />
            </div>
          </PortalCard>

          <PortalCard title="Recent transactions" subtitle="Last 8 entries across all accounts" action={<Link to="/portal/transactions" className="text-[10.5px] font-medium text-brand-600 hover:underline">View all →</Link>}>
            <PortalTxnList rows={portalTxns} limit={5} />
          </PortalCard>

          <ChartCard spec={{ type: 'area', title: 'Savings growth', subtitle: 'Your total savings, Jul–Dec 2025', data: [{ month: 'Jul', savings: 186000 }, { month: 'Aug', savings: 198500 }, { month: 'Sep', savings: 214200 }, { month: 'Oct', savings: 231800 }, { month: 'Nov', savings: 249400 }, { month: 'Dec', savings: 262400 }], series: [{ key: 'savings', label: 'Total savings', color: '#10b981' }], currency: true, height: 180 }} />
        </div>

        <div className="space-y-3">
          <PortalCard title="Announcements" subtitle="From your cooperative" action={<Link to="/portal/announcements" className="text-[10.5px] font-medium text-brand-600 hover:underline">All →</Link>}>
            <div className="space-y-2.5">
              {ANNOUNCEMENTS.slice(0, 3).map((a) => (
                <Link to="/portal/announcements" key={a.id} className="block rounded-xl border border-slate-100 p-2.5 transition hover:border-brand-200 hover:bg-brand-50/30">
                  <div className="flex items-center gap-1.5">
                    <Megaphone size={11} className="text-brand-500" />
                    <p className="line-clamp-1 text-[11px] font-medium text-slate-700">{a.title}</p>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-slate-400">{a.body}</p>
                  <p className="mt-1 text-[9px] text-slate-300">{shortDate(a.date)} · {a.category}</p>
                </Link>
              ))}
            </div>
          </PortalCard>

          <PortalCard title="Your benefits" subtitle="Member in good standing">
            <div className="space-y-2 text-[11px]">
              {[['Voting rights', 'Eligible for 2026 AGM', true], ['Dividend share', `₱25,220 credited 2025`, true], ['Patronage refund', '₱18,420 credited 2025', true], ['Loan eligibility', `${peso(350000)} available`, true]].map(([a, b, ok]) => (
                <div key={a as string} className="flex items-start justify-between gap-2 border-b border-slate-50 pb-2 last:border-0 last:pb-0">
                  <div><p className="font-medium text-slate-600">{a}</p><p className="text-[9.5px] text-slate-400">{b}</p></div>
                  {ok && <BadgeCheck size={14} className="mt-0.5 shrink-0 text-emerald-500" />}
                </div>
              ))}
            </div>
          </PortalCard>

          <PortalCard title="Need help?">
            <div className="space-y-2 text-[11px] text-slate-500">
              <p className="flex items-center gap-1.5"><Phone size={11} /> {COOP.phone}</p>
              <p className="flex items-center gap-1.5"><Mail size={11} /> {COOP.email}</p>
              <p className="flex items-center gap-1.5"><MapPin size={11} /> {COOP.location}</p>
              <Link to="/portal/service-requests" className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-medium text-brand-600 hover:underline">Submit a service request <ChevronRight size={11} /></Link>
            </div>
          </PortalCard>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------- Profile --------------------------------- */

export function PortalProfile() {
  const toast = useToast()
  const [editOpen, setEditOpen] = useState(false)
  return (
    <div>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={member.name} size="xl" className="ring-4 ring-brand-50" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[18px] font-semibold text-slate-900">{member.name}</h1>
              <Badge tone="positive" dot>Active member</Badge>
              <Badge tone="info">Regular</Badge>
            </div>
            <p className="mt-0.5 text-[11.5px] text-slate-500">{member.id} · {member.branch} · Member since {shortDate(member.joined)}</p>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[10.5px] text-slate-400">
              <span className="flex items-center gap-1"><Phone size={10} /> {member.phone}</span>
              <span className="flex items-center gap-1"><Mail size={10} /> {member.email}</span>
              <span className="flex items-center gap-1"><MapPin size={10} /> San Fernando City, La Union</span>
            </div>
          </div>
          <Button size="sm" icon={<Pencil size={13} />} onClick={() => setEditOpen(true)}>Edit details</Button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 sm:grid-cols-4">
          {[['Share capital', peso(member.shareCapital)], ['Savings', peso(member.savings)], ['Loan balance', peso(activeLoan.balance)], ['Standing', 'Good']].map(([a, b]) => (
            <div key={a}><p className="text-[9px] uppercase tracking-wide text-slate-400">{a}</p><p className="num text-[13px] font-semibold text-slate-800">{b}</p></div>
          ))}
        </div>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <PortalCard title="Personal information" action={<button onClick={() => setEditOpen(true)} className="text-[10.5px] font-medium text-brand-600 hover:underline">Edit</button>}>
          {[['Full name', member.name], ['Date of birth', shortDate(member.birthdate)], ['Civil status', member.civilStatus], ['Occupation', member.occupation], ['TIN', member.tin], ['Complete address', member.address]].map(([a, b]) => (
            <div key={a} className="flex items-start justify-between gap-6 border-b border-slate-100 py-2 text-[11.5px] last:border-0"><span className="text-slate-400">{a}</span><span className="text-right font-medium text-slate-700">{b}</span></div>
          ))}
        </PortalCard>
        <div className="space-y-3">
          <PortalCard title="Membership">
            {[['Membership type', 'Regular Member'], ['Status', 'Active · good standing'], ['Home branch', member.branch], ['Voting eligibility', 'Eligible'], ['Beneficiaries on file', '3 registered'], ['KYC verification', 'Verified · complete']].map(([a, b]) => (
              <div key={a} className="flex items-center justify-between border-b border-slate-100 py-2 text-[11.5px] last:border-0"><span className="text-slate-400">{a}</span><span className="font-medium text-slate-700">{b}</span></div>
            ))}
          </PortalCard>
          <PortalCard title="Security" subtitle="Portal access">
            <div className="space-y-2 text-[11.5px]">
              {[['Password', 'Last changed 45 days ago'], ['Mobile OTP', 'Enabled · ends in ••31'], ['Trusted devices', '2 devices'], ['Portal enrollment', 'Since Jan 2022']].map(([a, b]) => (
                <div key={a} className="flex items-center justify-between border-b border-slate-50 pb-2 last:border-0 last:pb-0"><span className="text-slate-400">{a}</span><span className="font-medium text-slate-600">{b}</span></div>
              ))}
              <Button size="xs" onClick={() => toast({ tone: 'info', title: 'Security settings', message: 'Password and OTP changes are simulated in this demo.' })}>Manage security</Button>
            </div>
          </PortalCard>
        </div>
      </div>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit my details" description="Some fields require branch verification in production." footer={<><Button onClick={() => setEditOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => { setEditOpen(false); toast({ tone: 'success', title: 'Request submitted (demo)', message: 'Changes to personal details require branch approval.' }) }}>Submit for review</Button></>}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Mobile number"><input className="field-input" defaultValue={member.phone} /></Field>
          <Field label="Email address"><input className="field-input" defaultValue={member.email} /></Field>
          <Field label="Complete address" ><input className="field-input sm:col-span-2" defaultValue={member.address} /></Field>
          <Field label="Occupation"><input className="field-input" defaultValue={member.occupation} /></Field>
          <Field label="Civil status"><select className="field-input" defaultValue={member.civilStatus}><option>Single</option><option>Married</option><option>Widowed</option><option>Separated</option></select></Field>
        </div>
        <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-[10.5px] text-slate-500">Name, birthdate and TIN changes require a branch visit with valid ID.</p>
      </Modal>
    </div>
  )
}

/* ------------------------------ Share capital ------------------------------ */

export function PortalShareCapital() {
  const toast = useToast()
  const certificates = [
    { id: 'SC-0001-012', date: '2025-11-28', amount: 10000, status: 'Posted' },
    { id: 'SC-0001-011', date: '2025-08-14', amount: 10000, status: 'Posted' },
    { id: 'SC-0001-010', date: '2025-05-02', amount: 12000, status: 'Posted' },
    { id: 'SC-0001-009', date: '2025-01-19', amount: 8000, status: 'Posted' },
    { id: 'SC-0001-008', date: '2024-10-08', amount: 6000, status: 'Posted' },
  ]
  return (
    <div>
      <div className="rounded-2xl bg-gradient-to-r from-navy-900 to-brand-800 p-5 text-white">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">My share capital</p>
            <p className="num mt-1 text-[28px] font-semibold leading-none">{peso(member.shareCapital)}</p>
            <p className="mt-1 text-[10.5px] text-slate-400">Paid-up capital · 12 certificates · earns dividends annually</p>
          </div>
          <div className="w-full max-w-[260px]">
            <div className="mb-1 flex justify-between text-[10px] text-slate-300"><span>Subscription progress</span><span>97.0%</span></div>
            <Progress value={97} tone="bg-emerald-400" className="h-2 bg-white/15" />
            <p className="mt-1 text-[9.5px] text-slate-400">₱485,000 paid of ₱500,000 subscribed</p>
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <PortalStat label="Subscribed" value={peso(500000)} hint="Total commitment" icon={<Landmark size={14} />} />
        <PortalStat label="Paid-up" value={peso(member.shareCapital)} hint="97.0% complete" icon={<BadgeCheck size={14} />} tone="bg-emerald-50 text-emerald-600" />
        <PortalStat label="Dividends (2025)" value={peso(25220)} hint="5.2% rate · credited" icon={<CircleDollarSign size={14} />} tone="bg-violet-50 text-violet-600" />
        <PortalStat label="Patronage refund" value={peso(18420)} hint="Credited Oct 2025" icon={<Wallet size={14} />} tone="bg-amber-50 text-amber-600" />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_320px]">
        <PortalCard title="Share certificates" subtitle="Latest contributions" action={<Button size="xs" icon={<Download size={11} />} onClick={() => toast({ tone: 'info', title: 'Certificate PDF', message: 'Download is simulated in this demo.' })}>Download</Button>}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11.5px]">
              <thead><tr className="border-b border-slate-200 text-[9px] uppercase tracking-wide text-slate-400"><th className="py-1.5">Certificate</th><th className="py-1.5">Date issued</th><th className="py-1.5 text-right">Amount</th><th className="py-1.5 text-right">Status</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {certificates.map((c) => (
                  <tr key={c.id}><td className="py-2 font-mono text-[10.5px] text-slate-500">{c.id}</td><td className="py-2 text-slate-500">{shortDate(c.date)}</td><td className="num py-2 text-right font-medium">{peso(c.amount)}</td><td className="py-2 text-right"><Badge tone="positive">{c.status}</Badge></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </PortalCard>
        <div className="space-y-3">
          <PortalCard title="How share capital works">
            <ul className="space-y-2 text-[10.5px] leading-relaxed text-slate-500">
              <li className="flex gap-1.5"><span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-brand-400" /> Share capital makes you a part-owner of the cooperative.</li>
              <li className="flex gap-1.5"><span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-brand-400" /> Dividends are declared by the Board from net surplus.</li>
              <li className="flex gap-1.5"><span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-brand-400" /> Shares may be redeemed subject to policy and board approval.</li>
            </ul>
          </PortalCard>
          <PortalCard title="Add to my share capital">
            <Field label="Contribution amount (₱)"><input className="field-input" defaultValue="5000" /></Field>
            <Button variant="primary" className="mt-2 w-full" icon={<Plus size={13} />} onClick={() => toast({ tone: 'success', title: 'Contribution queued (demo)', message: 'Pay at the branch or via salary deduction.' })}>Make contribution</Button>
          </PortalCard>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------- Savings --------------------------------- */

export function PortalSavings() {
  const [account, setAccount] = useState(memberSavings[0]?.id ?? '')
  const savingsTx = portalTxns.filter((t) => t.type === 'Savings')
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold text-slate-900">My Savings</h1>
          <p className="text-[11.5px] text-slate-500">Regular savings and time deposit accounts · interest-bearing</p>
        </div>
        <Button size="sm" variant="primary" icon={<Plus size={13} />}>Open deposit</Button>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {memberSavings.map((s, i) => (
          <button key={s.id} onClick={() => setAccount(s.id)} className={`rounded-2xl border p-4 text-left transition ${account === s.id ? 'border-brand-300 bg-brand-50/40 ring-2 ring-brand-500/10' : 'border-slate-200/80 bg-white hover:border-slate-300'}`}>
            <div className="flex items-center justify-between">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${i === 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-sky-50 text-sky-600'}`}>{i === 0 ? <PiggyBank size={15} /> : <Landmark size={15} />}</span>
              <Badge tone={s.status === 'Active' ? 'positive' : 'warning'}>{s.status}</Badge>
            </div>
            <p className="mt-2 text-[10.5px] font-medium uppercase tracking-wide text-slate-400">{s.type}</p>
            <p className="num text-[20px] font-semibold text-slate-900">{peso(s.balance)}</p>
            <p className="font-mono text-[9.5px] text-slate-400">{s.id} · {s.rate}% p.a.</p>
          </button>
        ))}
        <button className="flex min-h-[136px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 text-[11px] text-slate-400 transition hover:border-brand-300 hover:text-brand-600">
          <Plus size={18} /> Open another deposit account
        </button>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PortalCard title="Deposit transactions" subtitle={`Account ${account}`} action={<Button size="xs" icon={<Download size={11} />}>Export</Button>}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11.5px]">
                <thead><tr className="border-b border-slate-200 text-[9px] uppercase tracking-wide text-slate-400"><th className="py-1.5">Date</th><th className="py-1.5">Description</th><th className="py-1.5">Reference</th><th className="py-1.5 text-right">Amount</th><th className="py-1.5 text-right">Balance</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {savingsTx.map((t) => (
                    <tr key={t.id}><td className="py-2 text-slate-400">{shortDate(t.date)}</td><td className="py-2 text-slate-600">{t.desc}</td><td className="py-2 font-mono text-[10px] text-slate-400">{t.ref}</td><td className={`num py-2 text-right ${t.amount < 0 ? 'text-rose-500' : 'text-emerald-600'}`}>{peso(t.amount)}</td><td className="num py-2 text-right text-slate-600">{peso(t.balance)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PortalCard>
        </div>
        <div className="space-y-3">
          <PortalCard title="Interest summary" subtitle="Year to date">
            {[['Regular savings interest', 3245.8], ['Time deposit interest', 9750], ['Less: 20% final tax', -2599.16], ['Net interest credited', 10396.64]].map(([a, b], i) => (
              <div key={a as string} className={`flex justify-between py-1.5 text-[11.5px] ${i === 3 ? 'border-t border-slate-200 font-semibold' : 'border-b border-slate-50'}`}><span className={i === 3 ? 'text-slate-800' : 'text-slate-500'}>{a}</span><span className="num text-slate-700">{peso(b as number)}</span></div>
            ))}
          </PortalCard>
          <PortalCard title="Deposit quick actions">
            <div className="grid grid-cols-2 gap-2">
              {[{ label: 'Deposit', icon: ArrowDownLeft }, { label: 'Withdraw', icon: ArrowUpRight }, { label: 'Transfer', icon: Receipt }, { label: 'Statement', icon: FileText }].map((a) => (
                <button key={a.label} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-[10.5px] font-medium text-slate-600 hover:border-brand-300 hover:text-brand-700"><a.icon size={12} /> {a.label}</button>
              ))}
            </div>
          </PortalCard>
        </div>
      </div>
    </div>
  )
}
