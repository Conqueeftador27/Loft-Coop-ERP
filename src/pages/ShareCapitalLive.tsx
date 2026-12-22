import { Coins, Landmark, Plus, Users, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { DataTable } from '../components/DataTable'
import { PageHeader } from '../components/ModulePage'
import { Badge, Button, Field, KpiCard, Modal, useToast } from '../components/ui'
import { peso, shortDate } from '../lib/format'
import { nextDemoRef, useDemo } from '../store/demoStore'

const TABS = [
  { label: 'Overview', path: '/shares' },
  { label: 'Share Accounts', path: '/shares/accounts' },
  { label: 'Contributions', path: '/shares/contributions' },
]

export function ShareCapitalLive() {
  const { state, dispatch } = useDemo()
  const location = useLocation()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [memberId, setMemberId] = useState(state.members[0]?.id ?? '')
  const [amount, setAmount] = useState('5000')
  const [method, setMethod] = useState('Cash')

  const paidUp = state.shares.reduce((s, x) => s + x.paidUp, 0)
  const subscribed = state.shares.reduce((s, x) => s + x.subscribed, 0)
  const contributions = state.ledger.filter((l) => l.type === 'Share Capital' || l.type === 'Dividend')
  const memberName = (id: string) => state.members.find((m) => m.id === id)?.name ?? 'Member'
  const journalFor = (ref: string) => state.journal.find((j) => j.sourceRef === ref)

  const shareRows = state.shares.map((s) => ({ id: s.id, member: s.member, subscribed: s.subscribed, paidUp: s.paidUp, certificates: s.certificates, status: s.status, lastPayment: s.lastPayment }))
  const contributionRows = contributions.map((c) => ({
    id: c.id,
    date: c.date,
    member: memberName(c.memberId),
    description: c.description,
    ref: c.ref,
    amount: c.type === 'Share Capital' ? Math.abs(c.amount) : c.amount,
    source: c.source,
    journal: journalFor(c.ref)?.id ?? 'Seed entry',
    status: 'Posted',
  }))

  const submit = () => {
    const member = state.members.find((m) => m.id === memberId)
    const value = Number(amount) || 0
    if (!member || value <= 0) {
      toast({ tone: 'error', title: 'Invalid contribution', message: 'Select a member and enter an amount greater than zero.' })
      return
    }
    dispatch({ type: 'SHARE_CONTRIBUTION', memberId: member.id, amount: value, method, ref: nextDemoRef('SC') })
    toast({ tone: 'success', title: 'Contribution posted', message: `${peso(value)} added to ${member.name}'s share capital · journal entry created.` })
    setOpen(false)
  }

  return (
    <div>
      <PageHeader
        title="Share Capital"
        description="Live share capital balances and contributions from across the cooperative – including the Member Portal."
        badge={<Badge tone="positive" dot>Live shared data</Badge>}
        meta={<><span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">Cooperative Operations</span><span>·</span><span>{state.shares.length} share accounts</span><span>·</span><span>Main Office, San Fernando City</span></>}
        actions={<Button size="sm" variant="primary" icon={<Plus size={13} />} onClick={() => setOpen(true)}>Record Contribution</Button>}
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        <KpiCard label="Paid-up share capital" value={peso(paidUp, { compact: true })} delta="Live balance" hint="All share accounts" icon={<Landmark size={14} />} tone="default" />
        <KpiCard label="Subscribed capital" value={peso(subscribed, { compact: true })} hint={`${((paidUp / subscribed) * 100).toFixed(1)}% paid`} icon={<Coins size={14} />} tone="info" />
        <KpiCard label="Members with shares" value={String(state.shares.length)} hint="Unique share accounts" icon={<Users size={14} />} tone="positive" />
        <KpiCard label="Ledger entries" value={String(contributions.length)} hint="Contributions + dividends" icon={<Wallet size={14} />} tone="default" />
      </div>

      <div className="mb-3 flex gap-1 rounded-xl bg-white p-1 ring-1 ring-slate-200">
        {TABS.map((t) => (
          <Link key={t.path} to={t.path} className={`rounded-lg px-3 py-1.5 text-[11px] font-medium transition ${location.pathname === t.path ? 'bg-brand-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>{t.label}</Link>
        ))}
        <span className="ml-auto flex items-center gap-1 pr-2 text-[9px] text-slate-400">Members → Portal → ERP shared records</span>
      </div>

      {location.pathname === '/shares/accounts' ? (
        <DataTable
          config={{
            columns: [
              { key: 'id', label: 'Share account', type: 'mono' },
              { key: 'member', label: 'Member', type: 'member' },
              { key: 'subscribed', label: 'Subscribed', type: 'money', align: 'right' },
              { key: 'paidUp', label: 'Paid-up', type: 'money', align: 'right' },
              { key: 'certificates', label: 'Certificates', type: 'number', align: 'right' },
              { key: 'lastPayment', label: 'Last payment', type: 'date' },
              { key: 'status', label: 'Status', type: 'status' },
            ],
            rows: shareRows,
            hideAdd: true,
            readOnly: true,
            filters: [{ key: 'status', label: 'Status', options: ['Active', 'Restricted'] }],
            searchKeys: ['id', 'member'],
            exportName: 'share-accounts-live',
          }}
        />
      ) : location.pathname === '/shares/contributions' ? (
        <DataTable
          config={{
            columns: [
              { key: 'id', label: 'Entry', type: 'mono' },
              { key: 'date', label: 'Date', type: 'date' },
              { key: 'member', label: 'Member', type: 'member' },
              { key: 'description', label: 'Description' },
              { key: 'ref', label: 'Reference', type: 'mono' },
              { key: 'amount', label: 'Amount', type: 'money', align: 'right' },
              { key: 'source', label: 'Source app', render: (r) => <Badge tone={r.source === 'Member Portal' ? 'info' : 'neutral'}>{String(r.source)}</Badge> },
              { key: 'journal', label: 'Journal entry', type: 'mono' },
              { key: 'status', label: 'Status', type: 'status' },
            ],
            rows: contributionRows,
            hideAdd: true,
            readOnly: true,
            filters: [{ key: 'source', label: 'Source', options: ['Member Portal', 'ERP'] }, { key: 'description', label: 'Type', options: ['Share capital contribution (demo)', '2025 dividend credit (5.2%)'] }],
            searchKeys: ['member', 'ref', 'journal', 'id'],
            exportName: 'share-contributions-live',
          }}
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-[1fr_320px]">
          <div className="space-y-3">
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5"><div><p className="text-[12px] font-semibold text-slate-800">Top share accounts</p><p className="text-[10px] text-slate-400">By paid-up balance · synced from the member database</p></div><Link to="/shares/accounts" className="text-[10px] font-medium text-brand-600 hover:underline">All accounts →</Link></div>
              <table className="w-full text-left text-[11px]">
                <thead className="table-head"><tr><th className="px-4 py-1.5">Member</th><th className="px-3 py-1.5 text-right">Subscribed</th><th className="px-3 py-1.5 text-right">Paid-up</th><th className="px-3 py-1.5">Status</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {[...shareRows].sort((a, b) => b.paidUp - a.paidUp).slice(0, 6).map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/60"><td className="px-4 py-1.5 font-medium text-slate-700">{r.member}</td><td className="num px-3 py-1.5 text-right">{peso(r.subscribed)}</td><td className="num px-3 py-1.5 text-right font-medium">{peso(r.paidUp)}</td><td className="px-3 py-1.5"><Badge>{r.status}</Badge></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5"><div><p className="text-[12px] font-semibold text-slate-800">Recent contributions</p><p className="text-[10px] text-slate-400">Latest share capital activity across applications</p></div><Link to="/shares/contributions" className="text-[10px] font-medium text-brand-600 hover:underline">Full history →</Link></div>
              <table className="w-full text-left text-[11px]">
                <thead className="table-head"><tr><th className="px-4 py-1.5">Date</th><th className="px-3 py-1.5">Member</th><th className="px-3 py-1.5">Reference</th><th className="px-3 py-1.5">Journal</th><th className="px-3 py-1.5 text-right">Amount</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {contributionRows.slice(0, 6).map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/60"><td className="px-4 py-1.5 text-slate-400">{shortDate(r.date)}</td><td className="px-3 py-1.5 text-slate-600">{r.member}</td><td className="px-3 py-1.5 font-mono text-[9.5px] text-slate-500">{r.ref}</td><td className="px-3 py-1.5 font-mono text-[9.5px] text-slate-400">{r.journal}</td><td className="num px-3 py-1.5 text-right font-medium">{peso(r.amount)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="space-y-3">
            <div className="card p-4">
              <h3 className="text-[12px] font-semibold text-slate-800">Capital position</h3>
              {[['Paid-up share capital', paidUp], ['Subscribed capital', subscribed], ['Unpaid subscription', subscribed - paidUp], ['Average per account', Math.round(paidUp / (state.shares.length || 1))]].map(([a, b]) => (
                <p key={a as string} className="flex justify-between border-b border-slate-50 py-1.5 text-[10.5px] last:border-0"><span className="text-slate-400">{a}</span><span className="num font-medium text-slate-700">{peso(b as number)}</span></p>
              ))}
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-500" style={{ width: `${(paidUp / subscribed) * 100}%` }} /></div>
              <p className="mt-1 text-[9px] text-slate-400">Subscription payment progress</p>
            </div>
            <div className="card p-4">
              <h3 className="text-[12px] font-semibold text-slate-800">Why this is live</h3>
              <p className="mt-1 text-[10px] leading-relaxed text-slate-500">Member Portal contributions update the same share records shown here, and post a balanced journal entry to the accounting engine. A recent contribution appears above with its source app and journal reference.</p>
              <Link to="/accounting/journal" className="mt-1.5 inline-block text-[10px] font-medium text-brand-600 hover:underline">Open the general journal →</Link>
            </div>
          </div>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Record share capital contribution" description="Posts to the shared member record and the accounting engine." size="sm" footer={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" onClick={submit}>Post contribution</Button></>}>
        <div className="space-y-3">
          <Field label="Member" required>
            <select className="field-input" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
              {state.members.slice(0, 12).map((m) => <option key={m.id} value={m.id}>{m.memberNo} · {m.name}</option>)}
            </select>
          </Field>
          <Field label="Amount (₱)" required><input className="field-input num" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
          <Field label="Payment method"><select className="field-input" value={method} onChange={(e) => setMethod(e.target.value)}><option>Cash</option><option>Salary deduction</option><option>Bank transfer</option></select></Field>
          <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[10px] text-amber-800">DEMO: no real money is accepted. The entry is reversible from the Demo Environment.</p>
        </div>
      </Modal>
    </div>
  )
}
