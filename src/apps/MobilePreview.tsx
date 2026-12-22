import { ExternalLink, Monitor, Smartphone, Store, Tablet, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

const APPS = [
  { id: 'member' as const, label: 'Member Portal', path: '/member-portal', icon: Wallet, tone: 'text-brand-600 bg-brand-50' },
  { id: 'store' as const, label: 'Consumer Store / POS', path: '/consumer-store', icon: Store, tone: 'text-emerald-600 bg-emerald-50' },
]

export function MobilePreview() {
  const [app, setApp] = useState<'member' | 'store'>('member')
  const [device, setDevice] = useState<'phone' | 'tablet'>('phone')
  const active = APPS.find((a) => a.id === app)!

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-navy-900 text-[13px] font-black text-white">L</span>
          <div>
            <p className="text-[13px] font-bold tracking-tight text-navy-900">LOFT Mobile App Preview</p>
            <p className="text-[9.5px] text-slate-400">Smartphone & tablet layouts for the connected applications</p>
          </div>
          <div className="ml-auto flex flex-wrap gap-1">
            {APPS.map((a) => (
              <button key={a.id} onClick={() => setApp(a.id)} className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10.5px] font-medium transition ${app === a.id ? 'bg-navy-900 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>
                <a.icon size={12} /> {a.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-white p-1 ring-1 ring-slate-200">
            {[{ id: 'phone' as const, label: 'Smartphone', icon: Smartphone }, { id: 'tablet' as const, label: 'Tablet', icon: Tablet }].map((d) => (
              <button key={d.id} onClick={() => setDevice(d.id)} className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[10.5px] font-medium ${device === d.id ? 'bg-brand-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>
                <d.icon size={12} /> {d.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 text-[10px] text-slate-400">
            <Monitor size={12} /> Live app inside the frame · same demo session
            <Link to={active.path} className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 font-medium text-slate-600 hover:bg-slate-50">
              Open full screen <ExternalLink size={10} />
            </Link>
          </div>
        </div>

        <div className="flex justify-center">
          {device === 'phone' ? (
            <div className="relative rounded-[44px] border-[10px] border-slate-900 bg-slate-900 shadow-2xl">
              <div className="absolute left-1/2 top-2 z-10 h-5 w-28 -translate-x-1/2 rounded-full bg-slate-900" />
              <iframe src={active.path} title={`${active.label} phone preview`} className="block rounded-[34px] bg-white" style={{ width: 390, height: 800 }} />
            </div>
          ) : (
            <div className="w-full max-w-[1050px] rounded-[28px] border-[12px] border-slate-900 bg-slate-900 shadow-2xl">
              <iframe src={active.path} title={`${active.label} tablet preview`} className="block w-full rounded-[16px] bg-white" style={{ height: 700 }} />
            </div>
          )}
        </div>

        <div className="mx-auto mt-5 max-w-2xl rounded-xl border border-slate-200 bg-white p-3 text-[10.5px] leading-relaxed text-slate-500">
          <p className="font-semibold text-slate-700">About this preview</p>
          <p className="mt-0.5">The frames render the real applications, so navigation, forms and shared data work exactly as in the full app. If you are signed out, use the demo accounts on the login screen inside the frame. On a phone, the Member Portal switches to a bottom-tab layout; the store uses a compact cashier layout on tablets.</p>
          <p className="mt-1 flex items-center gap-1 text-[9.5px] text-slate-400"><Smartphone size={10} /> The Member Portal is also installable as a PWA from its header (manifest + offline cache).</p>
        </div>
      </main>
    </div>
  )
}
