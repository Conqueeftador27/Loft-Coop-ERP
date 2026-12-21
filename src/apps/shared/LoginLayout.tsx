import { ArrowUpRight, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

const THEMES = {
  member: {
    panel: 'from-navy-900 via-brand-900 to-sky-800',
    badge: 'bg-sky-400/15 text-sky-200 ring-sky-300/25',
    accent: 'text-sky-300',
    dot: 'bg-sky-400',
    button: 'bg-brand-600 hover:bg-brand-700',
  },
  store: {
    panel: 'from-navy-950 via-navy-900 to-emerald-950',
    badge: 'bg-amber-400/15 text-amber-200 ring-amber-300/25',
    accent: 'text-amber-300',
    dot: 'bg-amber-400',
    button: 'bg-emerald-600 hover:bg-emerald-700',
  },
  erp: {
    panel: 'from-navy-950 via-navy-900 to-brand-900',
    badge: 'bg-brand-400/15 text-brand-200 ring-brand-300/25',
    accent: 'text-brand-300',
    dot: 'bg-brand-400',
    button: 'bg-brand-600 hover:bg-brand-700',
  },
}

export type LoginTheme = keyof typeof THEMES

export function LoginLayout({
  theme,
  appName,
  appSubtitle,
  headline,
  description,
  features,
  stats,
  children,
}: {
  theme: LoginTheme
  appName: string
  appSubtitle: string
  headline: string
  description: string
  features: string[]
  stats?: { label: string; value: string }[]
  children: ReactNode
}) {
  const t = THEMES[theme]
  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className={`relative hidden w-[45%] flex-col justify-between overflow-hidden bg-gradient-to-br ${t.panel} p-9 text-white lg:flex`}>
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/5 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-28 left-10 h-72 w-72 rounded-full bg-white/5 blur-2xl" />
        <div className="relative">
          <Link to="/dashboard/executive" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-[15px] font-black ring-1 ring-inset ring-white/15">L</span>
            <span>
              <span className="block text-[14px] font-bold tracking-tight">LOFT COOP</span>
              <span className="block text-[8.5px] uppercase tracking-[0.18em] text-white/50">Multi-Purpose Cooperative</span>
            </span>
          </Link>
        </div>

        <div className="relative max-w-md">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium ring-1 ring-inset ${t.badge}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${t.dot}`} /> {appName}
          </span>
          <h1 className="mt-4 text-[30px] font-semibold leading-[1.15] tracking-tight">{headline}</h1>
          <p className="mt-3 text-[12.5px] leading-relaxed text-white/60">{description}</p>
          <ul className="mt-6 space-y-2.5">
            {features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-[11.5px] text-white/75">
                <span className={`flex h-4 w-4 items-center justify-center rounded-full bg-white/10 text-[9px] ${t.accent}`}>✓</span>
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          {stats && (
            <div className="mb-4 flex gap-6">
              {stats.map((s) => (
                <div key={s.label}>
                  <p className="num text-[16px] font-semibold">{s.value}</p>
                  <p className="text-[9px] uppercase tracking-wide text-white/40">{s.label}</p>
                </div>
              ))}
            </div>
          )}
          <p className="text-[9px] leading-relaxed text-white/30">
            {appSubtitle} · Demonstration environment with fictional sample data. Not a real financial institution.
          </p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex h-14 items-center justify-between gap-3 px-5">
          <Link to="/dashboard/executive" className="flex items-center gap-2 text-[11.5px] font-medium text-slate-500 hover:text-brand-700 lg:text-slate-400">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-navy-900 text-[10px] font-black text-white lg:hidden">L</span>
            LOFT COOP ERP
          </Link>
          <div className="flex items-center gap-1">
            {[{ label: 'ERP', to: '/dashboard/executive' }, { label: 'Member Portal', to: '/member-portal' }, { label: 'Store / POS', to: '/consumer-store' }].map((a) => (
              <Link key={a.label} to={a.to} className="rounded-md px-2 py-1 text-[10.5px] font-medium text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
                {a.label}
              </Link>
            ))}
          </div>
        </header>
        <main className="flex flex-1 items-center justify-center px-4 py-6">
          <div className="w-full max-w-[420px]">{children}</div>
        </main>
        <footer className="flex items-center justify-center gap-1.5 px-5 pb-4 text-[9.5px] text-slate-400">
          <ShieldCheck size={10} /> Demo environment · no real credentials required · The Loft I.T. Solutions
        </footer>
      </div>
    </div>
  )
}

export function DemoAccountCard({ title, subtitle, meta, active, onClick, tone = 'brand' }: { title: string; subtitle: string; meta?: string; active?: boolean; onClick: () => void; tone?: 'brand' | 'emerald' | 'amber' }) {
  const tones = {
    brand: 'text-brand-600 bg-brand-50',
    emerald: 'text-emerald-600 bg-emerald-50',
    amber: 'text-amber-600 bg-amber-50',
  }
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition ${active ? 'border-brand-300 bg-brand-50/50 ring-1 ring-brand-500/10' : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'}`}
    >
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${tones[tone]}`}>{title.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[11.5px] font-semibold text-slate-700">{title}</span>
        <span className="block truncate text-[9.5px] text-slate-400">{subtitle}</span>
      </span>
      {meta && <span className="shrink-0 text-[9px] font-medium text-slate-400">{meta}</span>}
      <ArrowUpRight size={12} className="shrink-0 text-slate-300" />
    </button>
  )
}
