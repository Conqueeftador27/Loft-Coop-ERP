import { Check, Database, FlaskConical, Laptop, MonitorPlay, RefreshCcw, RotateCcw, ShieldCheck, Sparkles, UserCog } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../components/ModulePage'
import { Avatar, Badge, Button, ConfirmDialog, useToast } from '../components/ui'
import { DEMO_ROLES } from '../data/demo'
import { visibleGroups } from '../nav'
import { useRole } from '../lib/role'

const SEEDED = [
  { module: 'Membership', records: '2,500 members', detail: '12 detailed profiles in the demo table' },
  { module: 'Share Capital', records: '₱35.00M paid-up', detail: '10 share accounts + certificates' },
  { module: 'Savings & Deposits', records: '₱18.50M deposits', detail: '12 accounts across 3 types' },
  { module: 'Loan Management', records: '₱42.00M portfolio', detail: '12 loan records + schedules' },
  { module: 'Accounting', records: 'Balanced ledgers', detail: 'TB, IS, BS and CF reconcile in the demo' },
  { module: 'Inventory & POS', records: '12 SKUs', detail: '3 warehouses + consumer store' },
  { module: 'Governance', records: '9 directors', detail: 'Board, meetings, audit findings' },
  { module: 'Human Resources', records: '10 employees', detail: 'Payroll register for the period' },
]

const OPTIONS = [
  { key: 'roleWidgets', label: 'Role-aware dashboard widgets', desc: 'Change the Executive Overview priority queue when the demo role changes.', on: true },
  { key: 'demoTags', label: 'Show DEMO indicators', desc: 'Display the amber DEMO badges on simulated pages.', on: true },
  { key: 'rowLinks', label: 'Deep links from tables', desc: 'Member Directory opens member profiles; Loan Applications opens loan details.', on: true },
  { key: 'animations', label: 'Reduced motion', desc: 'Minimize hover and transition animations for slower projectors.', on: false },
]

export function DemoConfiguration() {
  const toast = useToast()
  const navigate = useNavigate()
  const { roleId, role, setRoleId } = useRole()
  const [branch, setBranch] = useState('Main Office – San Fernando City')
  const [options, setOptions] = useState<Record<string, boolean>>(Object.fromEntries(OPTIONS.map((o) => [o.key, o.on])))
  const [resetOpen, setResetOpen] = useState(false)

  return (
    <div>
      <PageHeader
        title="Demo Configuration"
        description="Presentation control center: switch the demo role, set the default branch and review the seeded dataset."
        badge={<Badge tone="warning">DEMO ENVIRONMENT</Badge>}
        meta={<><span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">System Administration</span><span>·</span><span>Build v1.0 · The Loft I.T. Solutions</span></>}
        actions={
          <>
            <Button size="sm" icon={<RotateCcw size={13} />} onClick={() => setResetOpen(true)}>Reset demo</Button>
            <Button size="sm" variant="primary" icon={<MonitorPlay size={13} />} onClick={() => navigate('/dashboard/executive')}>Start presentation</Button>
          </>
        }
      />

      <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-[11.5px] leading-relaxed text-amber-900">
        <span className="font-semibold">Presentation mode.</span> This build runs entirely in the browser with sample data. Role changes, records and payments affect this session only and are never sent to a server.
      </div>

      <div className="grid gap-3 xl:grid-cols-[1fr_340px]">
        <div className="space-y-3">
          {/* Role switcher */}
          <div className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded bg-brand-50 text-brand-600"><UserCog size={13} /></span>
                <div>
                  <p className="text-[12px] font-semibold text-slate-800">Active demo role</p>
                  <p className="text-[9.5px] text-slate-400">Controls identity, sidebar access, actions and dashboard widgets</p>
                </div>
              </div>
              <Badge tone="info">{role.name}</Badge>
            </div>
            <div className="grid gap-1.5 p-3 sm:grid-cols-2 lg:grid-cols-3">
              {DEMO_ROLES.map((r) => {
                const active = r.id === roleId
                const groups = visibleGroups(r.id).length
                return (
                  <button
                    key={r.id}
                    onClick={() => {
                      setRoleId(r.id)
                      toast({ tone: 'info', title: `Demo role: ${r.name}`, message: r.id === 'member' ? 'Open the Member Portal from the sidebar.' : `${groups} module groups are now available.` })
                    }}
                    className={`flex items-start gap-2 rounded-lg border p-2 text-left transition ${active ? 'border-brand-300 bg-brand-50/60 ring-1 ring-brand-500/10' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}
                  >
                    <Avatar name={r.person} size="xs" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11px] font-semibold text-slate-700">{r.name}</span>
                      <span className="block truncate text-[9px] text-slate-400">{r.person}</span>
                      <span className="mt-0.5 block text-[8.5px] text-slate-400">{groups} module groups</span>
                    </span>
                    {active && <Check size={12} className="mt-0.5 shrink-0 text-brand-600" />}
                  </button>
                )
              })}
            </div>
            <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/50 px-4 py-2 text-[10px] text-slate-400">
              <ShieldCheck size={11} /> Permission scope: {role.scope} · no authentication required in demo
            </div>
          </div>

          {/* Seeded data */}
          <div className="card overflow-hidden">
            <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded bg-emerald-50 text-emerald-600"><Database size={13} /></span>
              <div>
                <p className="text-[12px] font-semibold text-slate-800">Seeded demo dataset</p>
                <p className="text-[9.5px] text-slate-400">Consistent sample records shared across all modules</p>
              </div>
              <Badge tone="positive" className="ml-auto">Loaded</Badge>
            </div>
            <div className="grid gap-x-6 gap-y-0 p-3 sm:grid-cols-2">
              {SEEDED.map((s) => (
                <div key={s.module} className="flex items-start justify-between gap-2 border-b border-slate-50 py-1.5 text-[11px] last:border-0">
                  <div>
                    <p className="font-medium text-slate-700">{s.module}</p>
                    <p className="text-[9.5px] text-slate-400">{s.detail}</p>
                  </div>
                  <span className="whitespace-nowrap text-[10px] font-medium text-slate-500">{s.records}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Presentation options */}
          <div className="card overflow-hidden">
            <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded bg-violet-50 text-violet-600"><FlaskConical size={13} /></span>
              <p className="text-[12px] font-semibold text-slate-800">Presentation options</p>
            </div>
            <div className="divide-y divide-slate-50">
              {OPTIONS.map((o) => (
                <div key={o.key} className="flex items-center gap-3 px-4 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11.5px] font-medium text-slate-700">{o.label}</p>
                    <p className="text-[9.5px] text-slate-400">{o.desc}</p>
                  </div>
                  <button
                    role="switch"
                    aria-checked={options[o.key]}
                    onClick={() => setOptions((prev) => ({ ...prev, [o.key]: !prev[o.key] }))}
                    className={`relative h-4.5 w-8 rounded-full transition ${options[o.key] ? 'bg-brand-600' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white shadow transition-all ${options[o.key] ? 'left-4' : 'left-0.5'}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="card p-4">
            <h3 className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-800"><Laptop size={13} className="text-brand-600" /> Presentation setup</h3>
            <div className="mt-2 space-y-2.5">
              <label className="block">
                <span className="field-label">Default branch</span>
                <select className="field-input" value={branch} onChange={(e) => { setBranch(e.target.value); toast({ tone: 'info', title: 'Default branch updated', message: e.target.value }) }}>
                  <option>Main Office – San Fernando City</option>
                  <option>Branch 2 – Bauang</option>
                  <option>Branch 3 – Agoo</option>
                </select>
              </label>
              <label className="block">
                <span className="field-label">Demo period</span>
                <select className="field-input"><option>December 2025</option><option>November 2025</option><option>FY 2025</option></select>
              </label>
              <label className="block">
                <span className="field-label">Currency format</span>
                <select className="field-input"><option>Philippine peso · ₱1,234,567.89</option><option>Philippine peso · compact (₱1.23M)</option></select>
              </label>
              <label className="block">
                <span className="field-label">Presenter</span>
                <input className="field-input" defaultValue="The Loft I.T. Solutions" />
              </label>
            </div>
            <Button size="sm" variant="primary" className="mt-3 w-full" onClick={() => toast({ tone: 'success', title: 'Presentation settings saved (demo)', message: 'Settings apply to this session only.' })}>Save presentation settings</Button>
          </div>

          <div className="card p-4">
            <h3 className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-800"><Sparkles size={13} className="text-amber-500" /> Demo tips</h3>
            <ul className="mt-2 space-y-2 text-[10.5px] leading-relaxed text-slate-500">
              <li className="flex gap-1.5"><span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-brand-400" /> Use the <span className="font-medium text-slate-600">presentation guide</span> (question mark in the top bar) for a suggested 5-minute walkthrough.</li>
              <li className="flex gap-1.5"><span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-brand-400" /> Switch roles in the top-right menu to demonstrate access control.</li>
              <li className="flex gap-1.5"><span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-brand-400" /> Try a POS sale and a loan approval for the most interactive moments.</li>
              <li className="flex gap-1.5"><span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-brand-400" /> The Member Portal opens with the <span className="font-medium text-slate-600">Cooperative Member</span> role or from the sidebar.</li>
            </ul>
          </div>

          <div className="card border-rose-100 p-4">
            <h3 className="text-[12px] font-semibold text-rose-800">Reset demo</h3>
            <p className="mt-1 text-[10.5px] leading-relaxed text-slate-500">Restore the default role, filters, carts and demo records by reloading the application.</p>
            <div className="mt-2 flex gap-1.5">
              <Button size="sm" variant="danger" icon={<RefreshCcw size={12} />} onClick={() => setResetOpen(true)}>Reset all demo data</Button>
            </div>
          </div>

          <div className="card p-4">
            <h3 className="text-[12px] font-semibold text-slate-800">Environment</h3>
            <div className="mt-2 space-y-1.5 text-[10.5px]">
              {[['Product', 'LOFT COOP ERP'], ['Version', '1.0.0 · Demo build'], ['Provider', 'The Loft I.T. Solutions'], ['Frontend', 'React 19 · Vite · Tailwind 4'], ['Screens', '178 render-tested screens'], ['Applications', 'ERP · Member Portal · Store / POS'], ['Data', 'Fictional sample records'], ['API / database', 'Not connected (demo)']].map(([a, b]) => (
                <p key={a} className="flex justify-between border-b border-slate-50 pb-1 last:border-0"><span className="text-slate-400">{a}</span><span className="font-medium text-slate-600">{b}</span></p>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          toast({ tone: 'info', title: 'Demo data reset', message: 'The application is reloading with the default demo state.' })
          window.setTimeout(() => window.location.reload(), 600)
        }}
        title="Reset all demo data?"
        message="This reloads the application with the default demo role (Super Administrator) and clears any records you added or edited in this session. Nothing outside the browser is affected."
        confirmLabel="Reset demo"
        tone="danger"
      />
    </div>
  )
}
