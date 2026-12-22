import { ArrowUpRight, Check, LayoutGrid, Settings2, Smartphone, Store, Wallet } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useRole } from '../lib/role'
import { Dropdown } from './ui'

const APPS = [
  { id: 'erp', name: 'LOFT COOP ERP', desc: 'Cooperative administration', path: '/dashboard/executive', icon: LayoutGrid, tone: 'bg-brand-50 text-brand-600', status: 'Current' },
  { id: 'member', name: 'LOFT Member Portal', desc: 'Member self-service banking', path: '/member-portal', icon: Wallet, tone: 'bg-sky-50 text-sky-600', status: 'Operational' },
  { id: 'store', name: 'LOFT Consumer Store / POS', desc: 'Retail store and point of sale', path: '/consumer-store', icon: Store, tone: 'bg-emerald-50 text-emerald-600', status: 'Operational' },
  { id: 'mobile', name: 'LOFT Mobile Apps', desc: 'Phone & tablet previews · installable PWA', path: '/mobile-apps', icon: Smartphone, tone: 'bg-violet-50 text-violet-600', status: 'Preview' },
]

export function AppSwitcher() {
  const navigate = useNavigate()
  const { roleId } = useRole()
  if (!['super-admin', 'gm'].includes(roleId)) return null

  return (
    <Dropdown
      width="w-[310px]"
      trigger={
        <button className="flex items-center gap-1 rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100" aria-label="Switch application" title="Switch application">
          <LayoutGrid size={17} />
        </button>
      }
    >
      {(close) => (
        <div>
          <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
            <div>
              <p className="text-[11px] font-semibold text-slate-800">LOFT COOP applications</p>
              <p className="text-[9px] text-slate-400">Independent apps · one shared data layer</p>
            </div>
            <span className="rounded bg-amber-50 px-1 py-px text-[8px] font-bold text-amber-700">DEMO</span>
          </div>
          <div className="py-1">
            {APPS.map((app) => (
              <button
                key={app.id}
                onClick={() => {
                  navigate(app.path)
                  close()
                }}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-left transition hover:bg-slate-50"
              >
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${app.tone}`}><app.icon size={15} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11.5px] font-medium text-slate-700">{app.name}</span>
                  <span className="block truncate text-[9.5px] text-slate-400">{app.desc}</span>
                </span>
                {app.status === 'Current' ? <Check size={13} className="text-brand-600" /> : <ArrowUpRight size={12} className="text-slate-300" />}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              navigate('/admin/connected-apps')
              close()
            }}
            className="flex w-full items-center gap-1.5 border-t border-slate-100 px-3 py-2 text-[10.5px] font-medium text-brand-600 hover:bg-slate-50"
          >
            <Settings2 size={11} /> Manage connected applications
          </button>
        </div>
      )}
    </Dropdown>
  )
}
