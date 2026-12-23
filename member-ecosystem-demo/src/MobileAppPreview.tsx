import { ExternalLink, Monitor, Smartphone, Store, Tablet, Wallet } from 'lucide-react'
import { useState } from 'react'

const APPS = [
  { id: 'member' as const, label: 'Member Portal', hash: '#/member-portal/shop', icon: Wallet, tone: 'text-brand-600 bg-brand-50' },
  { id: 'store' as const, label: 'Consumer Store / POS', hash: '#/consumer-store', icon: Store, tone: 'text-emerald-600 bg-emerald-50' },
]

const documentBase = () => (typeof window === 'undefined' ? '' : window.location.href.split('#')[0])

export function MobileAppPreview() {
  const [app, setApp] = useState<'member' | 'store'>('member')
  const [device, setDevice] = useState<'phone' | 'tablet'>('phone')
  const active = APPS.find((a) => a.id === app)!
  const src = `${documentBase()}${active.hash}`
  const embedded = typeof window !== 'undefined' && window.self !== window.top

  if (embedded) {
    return (
      <div className="p-6">
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center">
          <Smartphone size={24} className="mx-auto text-brand-600" />
          <p className="mt-2 text-[13px] font-semibold text-slate-800">Mobile preview opened inside another preview</p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">Use the app switcher in the outer demo bar to choose an application. Nested previews are disabled to avoid recursion.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-34px)] bg-slate-100">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-navy-900 text-[11px] font-black text-white">L</span>
          <div className="mr-2">
            <p className="text-[12px] font-bold tracking-tight text-navy-900">Mobile App Preview</p>
            <p className="text-[9px] text-slate-400">Smartphone &amp; tablet layouts · live inside the frame</p>
          </div>
          <div className="flex gap-1">
            {APPS.map((a) => (
              <button key={a.id} onClick={() => setApp(a.id)} className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10.5px] font-medium transition ${app === a.id ? 'bg-navy-900 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>
                <a.icon size={12} /> {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-4">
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
            <a href={src} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 font-medium text-slate-600 hover:bg-slate-50">
              Open full screen <ExternalLink size={10} />
            </a>
          </div>
        </div>

        <div className="flex justify-center">
          {device === 'phone' ? (
            <div className="relative max-w-full overflow-hidden rounded-[44px] border-[10px] border-slate-900 bg-slate-900 shadow-2xl">
              <div className="flex h-8 items-center justify-center">
                <div className="h-4 w-24 rounded-full bg-slate-800 ring-1 ring-inset ring-white/5" />
              </div>
              <iframe src={src} title={`${active.label} phone preview`} className="block rounded-b-[30px] bg-white" style={{ width: 'min(390px, calc(100vw - 90px))', height: 772 }} />
            </div>
          ) : (
            <div className="w-full max-w-[1050px] rounded-[28px] border-[12px] border-slate-900 bg-slate-900 shadow-2xl">
              <iframe src={src} title={`${active.label} tablet preview`} className="block w-full rounded-[16px] bg-white" style={{ height: 700 }} />
            </div>
          )}
        </div>

        <div className="mx-auto mt-5 max-w-2xl rounded-xl border border-slate-200 bg-white p-3 text-[10.5px] leading-relaxed text-slate-500">
          <p className="font-semibold text-slate-700">About this preview</p>
          <p className="mt-0.5">The frames render the real application, so navigation, forms and shared data work exactly as in the full app. At phone width the Member Portal switches to its bottom-tab mobile layout; the Consumer Store uses its tablet-friendly cashier layout. If a frame shows a login screen, use the demo accounts there.</p>
          <p className="mt-1 flex items-center gap-1 text-[9.5px] text-slate-400"><Smartphone size={10} /> UI/UX demo only · no backend · isolated demo data</p>
        </div>
      </div>
    </div>
  )
}
