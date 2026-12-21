import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Button, Field } from '../../components/ui'
import { DEMO_ROLES } from '../../data/demo'
import { useRole } from '../../lib/role'
import { HOME_BY_ROLE } from '../../nav'
import { ERP_DEMO_PIN, useDemo } from '../../store/demoStore'
import { DemoAccountCard, LoginLayout } from '../shared/LoginLayout'

const QUICK = ['super-admin', 'gm', 'accounting']

export function ErpLogin() {
  const { state, dispatch } = useDemo()
  const { setRoleId } = useRole()
  const navigate = useNavigate()
  const [selected, setSelected] = useState('super-admin')
  const [pin, setPin] = useState(ERP_DEMO_PIN)
  const [error, setError] = useState('')

  if (state.erpSession) return <Navigate to={HOME_BY_ROLE[state.erpSession.roleId] ?? '/dashboard/executive'} replace />

  const role = DEMO_ROLES.find((r) => r.id === selected) ?? DEMO_ROLES[0]

  const signIn = (id: string) => {
    if (pin.trim().length < 4) {
      setError(`Enter the demo PIN (${ERP_DEMO_PIN}).`)
      return
    }
    const next = DEMO_ROLES.find((r) => r.id === id) ?? DEMO_ROLES[0]
    setRoleId(id)
    dispatch({ type: 'ERP_LOGIN', user: { roleId: id, name: next.person } })
    navigate(id === 'member' ? '/member-portal' : HOME_BY_ROLE[id] ?? '/dashboard/executive')
  }

  return (
    <LoginLayout
      theme="erp"
      appName="LOFT COOP ERP"
      appSubtitle="Cooperative administration system"
      headline="One cooperative. One source of truth."
      description="The administration system for Loft Community MPC – membership, finance, loans, operations and governance, connected to the Member Portal and Consumer Store."
      features={['Role-based access for 9 cooperative profiles', 'Centralized accounting and approvals', 'Connected applications with shared data', 'Reports for management and the board']}
      stats={[{ label: 'Members', value: '2,500' }, { label: 'Modules', value: '16' }, { label: 'Screens', value: '160+' }]}
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-600">ERP sign in</p>
          <h2 className="mt-1 text-[19px] font-semibold tracking-tight text-slate-900">Welcome to the admin workspace</h2>
          <p className="mt-0.5 text-[11.5px] text-slate-500">Choose a demo role to explore its permissions.</p>
        </div>

        <div className="space-y-1.5">
          {QUICK.map((id, i) => {
            const r = DEMO_ROLES.find((x) => x.id === id)!
            return <DemoAccountCard key={id} title={r.name} subtitle={`${r.person} · ${r.scope}`} active={selected === id} tone={i === 0 ? 'brand' : i === 1 ? 'emerald' : 'amber'} onClick={() => { setSelected(id); setError('') }} />
          })}
        </div>

        <div className="mt-2.5 space-y-2.5">
          <Field label="All demo roles">
            <select className="field-input" value={selected} onChange={(e) => { setSelected(e.target.value); setError('') }}>
              {DEMO_ROLES.map((r) => <option key={r.id} value={r.id}>{r.name} · {r.person}</option>)}
            </select>
          </Field>
          <Field label="Demo PIN" required hint={`Demo PIN: ${ERP_DEMO_PIN}`}>
            <input type="password" className="field-input" value={pin} onChange={(e) => { setPin(e.target.value); setError('') }} />
          </Field>
          {error && <p className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-[10.5px] text-rose-600">{error}</p>}
          <Button variant="primary" size="md" className="w-full" onClick={() => signIn(selected)}>Sign in as {role.name}</Button>
          <p className="text-center text-[9.5px] text-slate-400">No real authentication · permissions follow the selected role.</p>
        </div>
      </div>
    </LoginLayout>
  )
}
