import { CornerDownLeft, FileText, Search, Store, UserRound, Wallet } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useRole } from '../lib/role'
import { visibleGroups } from '../nav'
import { useDemo } from '../store/demoStore'
import { Modal } from './ui'

type Result = { key: string; label: string; sub: string; path: string; kind: 'screen' | 'member' | 'loan' | 'receipt' }

const KIND_META = {
  screen: { icon: Search, label: 'Screen' },
  member: { icon: UserRound, label: 'Member' },
  loan: { icon: Wallet, label: 'Loan' },
  receipt: { icon: Store, label: 'POS receipt' },
}

export function GlobalSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { roleId } = useRole()
  const { state } = useDemo()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const groups = visibleGroups(roleId)
  const q = query.trim().toLowerCase()

  const results = useMemo<Result[]>(() => {
    const navResults: Result[] = groups
      .flatMap((g) => g.items.map((i) => ({ key: i.path, label: i.label, sub: g.label, path: i.path, kind: 'screen' as const })))
      .filter((r) => !q || r.label.toLowerCase().includes(q) || r.sub.toLowerCase().includes(q))
      .slice(0, 8)
    const can = (id: string) => groups.some((g) => g.id === id)
    const members: Result[] =
      q && can('membership')
        ? state.members.filter((m) => m.name.toLowerCase().includes(q) || m.memberNo.includes(q)).slice(0, 4).map((m) => ({ key: m.id, label: m.name, sub: `${m.memberNo} · ${m.branch}`, path: `/membership/members/${m.id}`, kind: 'member' as const }))
        : []
    const loans: Result[] =
      q && can('loans') ? state.loans.filter((l) => l.id.toLowerCase().includes(q)).slice(0, 3).map((l) => ({ key: l.id, label: l.id, sub: `${l.member} · ${l.status}`, path: `/loans/applications/${l.id}`, kind: 'loan' as const })) : []
    const receipts: Result[] =
      q && can('retail') ? state.posSales.filter((s) => s.receiptNo.toLowerCase().includes(q)).slice(0, 3).map((s) => ({ key: s.receiptNo, label: s.receiptNo, sub: `${s.memberName ?? 'Walk-in'} · ${s.status}`, path: '/consumer-store/sales', kind: 'receipt' as const })) : []
    return [...navResults, ...members, ...loans, ...receipts]
  }, [groups, q, state])

  useEffect(() => setActive(0), [query, open])
  useEffect(() => {
    if (!open) setQuery('')
  }, [open])

  const choose = (r: Result) => {
    navigate(r.path)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Search LOFT COOP ERP" description="Jump to an authorized screen, member, loan or receipt." size="md">
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActive((a) => Math.min(results.length - 1, a + 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActive((a) => Math.max(0, a - 1))
            } else if (e.key === 'Enter' && results[active]) {
              e.preventDefault()
              choose(results[active])
            }
          }}
          placeholder="Type a module, page, member name, member number, loan or receipt…"
          className="h-10 w-full rounded-lg border border-slate-300 pl-9 pr-3 text-[13px] outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
        />
      </div>

      <div className="mt-3 max-h-[380px] overflow-y-auto" role="listbox">
        {results.length === 0 && <p className="px-2 py-6 text-center text-[11.5px] text-slate-400">No authorized results match “{query}”.</p>}
        {results.map((r, i) => {
          const meta = KIND_META[r.kind]
          const Icon = meta.icon
          return (
            <button
              key={`${r.kind}-${r.key}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(r)}
              className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition ${i === active ? 'bg-brand-50 ring-1 ring-inset ring-brand-200' : 'hover:bg-slate-50'}`}
            >
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded ${i === active ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                <Icon size={12} />
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block truncate text-[12px] ${i === active ? 'font-medium text-brand-900' : 'text-slate-700'}`}>{r.label}</span>
                <span className="block truncate text-[9.5px] text-slate-400">{meta.label} · {r.sub}</span>
              </span>
              {i === active && <CornerDownLeft size={11} className="shrink-0 text-brand-400" />}
            </button>
          )
        })}
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-[9.5px] text-slate-400">
        <span>↑ ↓ navigate · Enter open · Esc close</span>
        <span className="flex items-center gap-1"><FileText size={9} /> Only records your role can access are shown</span>
      </div>
    </Modal>
  )
}
