import { Check, Lock, RotateCcw, Save, ShieldCheck, UserRound, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageHeader } from '../components/ModulePage'
import { Avatar, Badge, Button, Progress, useToast } from '../components/ui'
import { DEMO_ROLES } from '../data/demo'
import { useRole } from '../lib/role'
import { shortDate } from '../lib/format'

const MODULES = [
  'Dashboard', 'Membership', 'Share Capital', 'Savings & Deposits', 'Loan Management', 'Collection',
  'Accounting & Finance', 'Procurement', 'Inventory & Warehouse', 'Consumer Store / POS', 'Human Resources',
  'Fixed Assets', 'Governance & Compliance', 'Member Portal', 'Reports & Analytics', 'System Administration',
]
const PERMS = ['View', 'Create', 'Edit', 'Approve', 'Delete'] as const
type Perm = (typeof PERMS)[number]

type Matrix = Record<string, Record<Perm, boolean>>
type Matrices = Record<string, Matrix>

const allow = (modules: string[], perms: Perm[], base: Partial<Record<string, Perm[]>> = {}) => {
  const m: Matrix = {}
  MODULES.forEach((mod) => {
    m[mod] = { View: false, Create: false, Edit: false, Approve: false, Delete: false }
    if (modules.includes(mod)) perms.forEach((p) => (m[mod][p] = true))
    if (base[mod]) base[mod]!.forEach((p) => (m[mod][p] = true))
    if (modules.includes('Dashboard')) m.Dashboard.View = true
  })
  return m
}

const defaults: Matrices = {
  'super-admin': allow(MODULES, [...PERMS]),
  gm: allow(MODULES, ['View', 'Create', 'Edit', 'Approve'], { 'System Administration': ['View'] }),
  accounting: allow(['Dashboard', 'Share Capital', 'Savings & Deposits', 'Loan Management', 'Accounting & Finance', 'Procurement', 'Fixed Assets', 'Reports & Analytics', 'Member Portal'], ['View', 'Create', 'Edit', 'Approve']),
  'loan-officer': allow(['Dashboard', 'Membership', 'Loan Management', 'Collection', 'Reports & Analytics', 'Member Portal'], ['View', 'Create', 'Edit']),
  cashier: allow(['Dashboard', 'Membership', 'Savings & Deposits', 'Collection', 'Consumer Store / POS', 'Member Portal'], ['View', 'Create']),
  membership: allow(['Dashboard', 'Membership', 'Share Capital', 'Savings & Deposits', 'Member Portal', 'Reports & Analytics'], ['View', 'Create', 'Edit']),
  inventory: allow(['Dashboard', 'Procurement', 'Inventory & Warehouse', 'Consumer Store / POS', 'Fixed Assets'], ['View', 'Create', 'Edit']),
  board: allow(['Dashboard', 'Governance & Compliance', 'Reports & Analytics', 'Member Portal'], ['View', 'Approve']),
  member: allow(['Member Portal'], ['View', 'Create']),
}

const permissionUsers: Record<string, { name: string; detail: string; lastLogin: string; status: string }[]> = {
  'super-admin': [{ name: 'Rebecca V. Tolentino', detail: 'General Manager / System Owner', lastLogin: '2025-12-19 08:02 AM', status: 'Active' }],
  gm: [{ name: 'Rebecca V. Tolentino', detail: 'General Manager', lastLogin: '2025-12-19 08:02 AM', status: 'Active' }],
  accounting: [
    { name: 'Arnel P. Bautista', detail: 'Finance & Accounting Head', lastLogin: '2025-12-19 07:45 AM', status: 'Active' },
    { name: 'Mercy G. Salazar', detail: 'Accounting Staff', lastLogin: '2025-12-18 04:12 PM', status: 'Active' },
  ],
  'loan-officer': [
    { name: 'Jocelyn R. Fernandez', detail: 'Loan Officer', lastLogin: '2025-12-19 08:11 AM', status: 'Active' },
    { name: 'Paolo J. Reyes', detail: 'Field Collector', lastLogin: '2025-12-18 03:40 PM', status: 'Active' },
  ],
  cashier: [
    { name: 'Marlon T. Cabrera', detail: 'Cashier · Main', lastLogin: '2025-12-19 08:00 AM', status: 'Active' },
    { name: 'Liza M. Ocampo', detail: 'Cashier · Bauang', lastLogin: '2025-12-19 08:05 AM', status: 'Active' },
  ],
  membership: [{ name: 'Kevin A. Mercado', detail: 'Membership Officer', lastLogin: '2025-12-18 02:20 PM', status: 'Active' }],
  inventory: [{ name: 'Sheila M. Ramos', detail: 'Inventory Officer', lastLogin: '2025-12-19 07:30 AM', status: 'Active' }],
  board: [
    { name: 'Hon. Alfonso R. Valdez', detail: 'Board Chairperson', lastLogin: '2025-12-17 10:05 AM', status: 'Active' },
    { name: 'Lourdes T. Bacani', detail: 'Treasurer', lastLogin: '2025-12-16 03:22 PM', status: 'Active' },
  ],
  member: [{ name: 'Maria Elena B. Dela Cruz', detail: 'Member · M-2016-0001', lastLogin: '2025-12-18 07:15 PM', status: 'Active' }],
}

export function RolesPermissions() {
  const toast = useToast()
  const { roleId } = useRole()
  const [selected, setSelected] = useState(roleId === 'member' ? 'member' : roleId)
  const [matrices, setMatrices] = useState<Matrices>(defaults)
  const [dirty, setDirty] = useState(false)

  const role = DEMO_ROLES.find((r) => r.id === selected)!
  const matrix = matrices[selected]
  const granted = useMemo(() => Object.values(matrix).reduce((s, row) => s + Object.values(row).filter(Boolean).length, 0), [matrix])
  const total = MODULES.length * PERMS.length

  const toggle = (mod: string, perm: Perm) => {
    setMatrices((prev) => ({ ...prev, [selected]: { ...prev[selected], [mod]: { ...prev[selected][mod], [perm]: !prev[selected][mod][perm] } } }))
    setDirty(true)
  }

  return (
    <div>
      <PageHeader
        title="Roles & Permissions"
        description="Configure module-level access for each cooperative role. Demo changes apply to this session only."
        badge={<Badge tone="info">Access control</Badge>}
        actions={
          <>
            <Button size="sm" icon={<RotateCcw size={13} />} onClick={() => { setMatrices(defaults); setDirty(false); toast({ tone: 'info', title: 'Defaults restored', message: 'Permission matrix reset for all roles.' }) }}>Reset to defaults</Button>
            <Button size="sm" variant="primary" icon={<Save size={13} />} onClick={() => { setDirty(false); toast({ tone: 'success', title: 'Permissions saved (demo)', message: `${role.name}: ${granted} permissions granted. Nothing was sent to a server.` }) }}>Save changes</Button>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {[{ label: 'Roles configured', value: '9', hint: '1 system owner' }, { label: 'Modules controlled', value: String(MODULES.length), hint: '5 permission types' }, { label: 'Users with access', value: '11', hint: 'Across all roles' }, { label: 'Last permission change', value: 'Dec 12', hint: 'By Super Administrator' }].map((k) => (
          <div key={k.label} className="card p-3.5"><p className="text-[10.5px] text-slate-500">{k.label}</p><p className="num mt-1 text-[18px] font-semibold text-slate-900">{k.value}</p><p className="text-[10px] text-slate-400">{k.hint}</p></div>
        ))}
      </div>

      <div className="grid gap-3 xl:grid-cols-[280px_1fr]">
        <div className="card flex h-fit flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-3.5 py-2.5">
            <p className="text-[12px] font-semibold text-slate-800">Demo roles</p>
            <Badge tone="neutral">{DEMO_ROLES.length}</Badge>
          </div>
          <div className="divide-y divide-slate-50">
            {DEMO_ROLES.map((r) => {
              const count = Object.values(matrices[r.id]).reduce((s, row) => s + Object.values(row).filter(Boolean).length, 0)
              return (
                <button key={r.id} onClick={() => setSelected(r.id)} className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left transition hover:bg-slate-50 ${selected === r.id ? 'bg-brand-50/60' : ''}`}>
                  <Avatar name={r.person} size="xs" />
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-[11.5px] ${selected === r.id ? 'font-semibold text-brand-800' : 'font-medium text-slate-700'}`}>{r.name}</span>
                    <span className="block truncate text-[9.5px] text-slate-400">{r.person}</span>
                  </span>
                  <span className="text-[9px] text-slate-400">{count} perm</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="space-y-3">
          <div className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded bg-brand-50 text-brand-600"><ShieldCheck size={13} /></span>
                <div>
                  <p className="text-[12px] font-semibold text-slate-800">{role.name} · permission matrix</p>
                  <p className="text-[9.5px] text-slate-400">Scope: {role.scope} · person: {role.person}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {dirty && <Badge tone="warning">Unsaved changes</Badge>}
                <span className="text-[10px] text-slate-400">{granted} of {total} permissions</span>
                <Progress value={(granted / total) * 100} className="w-24" />
              </div>
            </div>
            <div className="max-h-[560px] overflow-auto">
              <table className="w-full border-collapse text-left">
                <thead className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur">
                  <tr className="text-[10px] uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-2 font-semibold">Module</th>
                    {PERMS.map((p) => <th key={p} className="px-2 py-2 text-center font-semibold">{p}</th>)}
                    <th className="px-3 py-2 text-center font-semibold">Granted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {MODULES.map((mod) => {
                    const row = matrix[mod]
                    const count = Object.values(row).filter(Boolean).length
                    return (
                      <tr key={mod} className="hover:bg-slate-50/60">
                        <td className="px-4 py-1.5 text-[11.5px] font-medium text-slate-700">{mod}</td>
                        {PERMS.map((p) => (
                          <td key={p} className="px-2 py-1.5 text-center">
                            <button
                              role="checkbox"
                              aria-checked={row[p]}
                              aria-label={`${p} ${mod}`}
                              onClick={() => toggle(mod, p)}
                              className={`inline-flex h-4.5 w-4.5 items-center justify-center rounded border transition ${row[p] ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white text-transparent hover:border-brand-400'}`}
                            >
                              <Check size={11} />
                            </button>
                          </td>
                        ))}
                        <td className="px-3 py-1.5 text-center">
                          <span className={`rounded px-1.5 py-0.5 text-[9.5px] font-medium ${count === 0 ? 'bg-slate-100 text-slate-400' : count === 5 ? 'bg-emerald-50 text-emerald-700' : 'bg-sky-50 text-sky-700'}`}>{count}/5</span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex items-center gap-2 border-t border-slate-200 bg-slate-50/60 px-4 py-2 text-[10px] text-slate-400">
              <Lock size={11} /> Approve and Delete permissions are logged to the audit trail in production. Changes are not persisted in this demo.
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-2.5">
              <Users size={13} className="text-brand-600" />
              <p className="text-[12px] font-semibold text-slate-800">Users with this role</p>
              <Badge tone="neutral">{permissionUsers[selected].length}</Badge>
            </div>
            <div className="divide-y divide-slate-100">
              {(permissionUsers[selected] ?? []).map((u) => (
                <div key={u.name} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
                  <Avatar name={u.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-medium text-slate-700">{u.name}</p>
                    <p className="text-[10px] text-slate-400">{u.detail}</p>
                  </div>
                  <span className="text-[10px] text-slate-400">Last login: {u.lastLogin}</span>
                  <Badge tone="positive">{u.status}</Badge>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-4">
            <div className="flex items-start gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600"><UserRound size={14} /></span>
              <div>
                <p className="text-[11.5px] font-semibold text-slate-800">Access is applied live in this demo</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                  Switch the demo role from the top bar to see the sidebar and available actions change. For example, the Cashier only sees teller, POS and collections modules. As of {shortDate('2025-12-12')}, all role changes are recorded in the demo audit log.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
