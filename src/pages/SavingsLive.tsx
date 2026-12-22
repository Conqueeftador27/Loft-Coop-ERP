import { ArrowDownLeft, Banknote, PiggyBank, Plus, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { DataTable } from '../components/DataTable'
import { PageHeader } from '../components/ModulePage'
import { Badge, Button, Field, KpiCard, Modal, useToast } from '../components/ui'
import { peso, shortDate } from '../lib/format'
import { nextDemoRef, useDemo } from '../store/demoStore'

const TABS = [
  { label: 'Overview', path: '/savings' },
  { label: 'Accounts', path: '/savings/accounts' },
  { label: 'Transactions', path: '/savings/transactions' },
  { label: 'Withdrawal Requests', path: '/savings/withdrawals' },
]

export function SavingsLive() {
  const { state, dispatch } = useDemo()
  const location = useLocation()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [memberId, setMemberId] = useState(state.members[0]?.id ?? '')
  const [accountId, setAccountId] = useState('')
  const [amount, setAmount] = useState('1000')

  const memberName = (id: string) => state.members.find((m) => m.id === id)?.name ?? 'Member'
  const total = state.savings.reduce((s, a) => s + a.balance, 0)
  const timeDeposits = state.savings.filter((a) => a.type === 'Time Deposit').reduce((s, a) => s + a.balance, 0)
  const txns = state.ledger.filter((l) => l.type === 'Savings Deposit' || l.type === 'Savings Withdrawal')
  const withdrawals = state.requests.filter((r) => r.field.toLowerCase().includes('withdrawal'))
  const memberAccounts = state.savings.filter((a) => a.member === memberName(memberId))
  const effectiveAccountId = memberAccounts.some((a) => a.id === accountId) ? accountId : memberAccounts[0]?.id ?? state.savings[0]?.id ?? ''

  const accountRows = state.savings.map((a) => ({ id: a.id, member: a.member, type: a.type, balance: a.balance, rate: a.rate, branch: a.branch, status: a.status, opened: a.opened }))
  const txnRows = txns.map((t) => ({ id: t.id, date: t.date, member: memberName(t.memberId), type: t.type, ref: t.ref, description: t.description, amount: t.amount, source: t.source, status: 'Posted' }))
  const withdrawalRows = withdrawals.map((r) => ({ id: r.id, member: memberName(r.memberId), requested: r.requested, date: r.date, status: r.status, current: peso(state.savings.find((a) => a.member === memberName(r.memberId))?.balance ?? 0) }))

  const deposit = () => {
    const value = Number(amount) || 0
    if (!effectiveAccountId || value <= 0) {
      toast({ tone: 'error', title: 'Invalid deposit', message: 'Choose an account and enter an amount.' })
      return
    }
    dispatch({ type: 'SAVINGS_DEPOSIT', memberId, accountId: effectiveAccountId, amount: value, orNo: nextDemoRef('OR'), method: 'Cash' })
    toast({ tone: 'success', title: 'Deposit posted', message: `${peso(value)} credited · journal entry created.` })
    setOpen(false)
  }

  return (
    <div>
      <PageHeader
        title="Savings & Deposits"
        description="Live member savings and deposit accounts, transactions and withdrawal requests shared with the Member Portal."
        badge={<Badge tone="positive" dot>Live shared data</Badge>}
        meta={<><span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">Cooperative Operations</span><span>·</span><span>{state.savings.length} accounts</span><span>·</span><span>Main Office, San Fernando City</span></>}
        actions={<Button size="sm" variant="primary" icon={<Plus size={13} />} onClick={() => setOpen(true)}>Post Deposit</Button>}
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        <KpiCard label="Total savings deposits" value={peso(total, { compact: true })} delta="Live balance" hint="All account types" icon={<PiggyBank size={14} />} tone="default" />
        <KpiCard label="Savings accounts" value={String(state.savings.length)} hint="Regular · special · time" icon={<Wallet size={14} />} tone="info" />
        <KpiCard label="Time deposits" value={peso(timeDeposits, { compact: true })} hint="Locked until maturity" icon={<Banknote size={14} />} tone="positive" />
        <KpiCard label="Withdrawal requests" value={String(withdrawals.filter((w) => w.status === 'Pending').length)} hint="Awaiting branch action" icon={<ArrowDownLeft size={14} />} tone="warning" />
      </div>

      <div className="mb-3 flex gap-1 overflow-x-auto rounded-xl bg-white p-1 ring-1 ring-slate-200">
        {TABS.map((t) => (
          <Link key={t.path} to={t.path} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-[11px] font-medium transition ${location.pathname === t.path ? 'bg-brand-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>{t.label}</Link>
        ))}
      </div>

      {location.pathname === '/savings/accounts' ? (
        <DataTable
          config={{
            columns: [
              { key: 'id', label: 'Account no.', type: 'mono' },
              { key: 'member', label: 'Member', type: 'member' },
              { key: 'type', label: 'Account type' },
              { key: 'balance', label: 'Current balance', type: 'money', align: 'right' },
              { key: 'rate', label: 'Interest rate', type: 'percent', align: 'right' },
              { key: 'branch', label: 'Branch' },
              { key: 'opened', label: 'Opened', type: 'date' },
              { key: 'status', label: 'Status', type: 'status' },
            ],
            rows: accountRows,
            hideAdd: true,
            readOnly: true,
            filters: [{ key: 'type', label: 'Type', options: ['Regular Savings', 'Special Savings', 'Time Deposit'] }, { key: 'status', label: 'Status', options: ['Active', 'Dormant'] }],
            exportName: 'savings-accounts-live',
          }}
        />
      ) : location.pathname === '/savings/transactions' ? (
        <DataTable
          config={{
            columns: [
              { key: 'id', label: 'Entry', type: 'mono' },
              { key: 'date', label: 'Date', type: 'date' },
              { key: 'member', label: 'Member', type: 'member' },
              { key: 'type', label: 'Transaction' },
              { key: 'ref', label: 'Reference', type: 'mono' },
              { key: 'description', label: 'Description' },
              { key: 'amount', label: 'Amount', type: 'money', align: 'right' },
              { key: 'source', label: 'Source app', render: (r) => <Badge tone={r.source === 'Member Portal' ? 'info' : 'neutral'}>{String(r.source)}</Badge> },
              { key: 'status', label: 'Status', type: 'status' },
            ],
            rows: txnRows,
            hideAdd: true,
            readOnly: true,
            filters: [{ key: 'type', label: 'Type', options: ['Savings Deposit', 'Savings Withdrawal'] }, { key: 'source', label: 'Source', options: ['Member Portal', 'ERP'] }],
            searchKeys: ['member', 'ref', 'description'],
            exportName: 'savings-transactions-live',
          }}
        />
      ) : location.pathname === '/savings/withdrawals' ? (
        <div className="grid gap-3 lg:grid-cols-[1fr_300px]">
          <DataTable
            config={{
              columns: [
                { key: 'id', label: 'Request', type: 'mono' },
                { key: 'member', label: 'Member', type: 'member' },
                { key: 'requested', label: 'Requested amount', align: 'right' },
                { key: 'current', label: 'Current savings', align: 'right' },
                { key: 'date', label: 'Requested on', type: 'date' },
                { key: 'status', label: 'Status', type: 'status' },
              ],
              rows: withdrawalRows,
              hideAdd: true,
              readOnly: true,
              pageSize: 6,
              exportName: 'withdrawal-requests-live',
            }}
          />
          <div className="card h-fit p-4">
            <h3 className="text-[12px] font-semibold text-slate-800">Processing policy</h3>
            <ul className="mt-1.5 space-y-1.5 text-[10px] leading-relaxed text-slate-500">
              <li>• Withdrawals are validated against the available balance.</li>
              <li>• Requests above the teller limit require accounting approval.</li>
              <li>• Time deposit withdrawals before maturity may incur a penalty.</li>
              <li>• Approved withdrawals post a journal entry (Dr Savings Payable / Cr Cash).</li>
            </ul>
            <p className="mt-2 rounded-lg bg-slate-50 px-2 py-1.5 text-[9px] text-slate-400">Demo: requests are shown for review; processing is simulated at the branch.</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-[1fr_300px]">
          <div className="space-y-3">
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5"><div><p className="text-[12px] font-semibold text-slate-800">Recent savings activity</p><p className="text-[10px] text-slate-400">Deposits and withdrawals across applications</p></div><Link to="/savings/transactions" className="text-[10px] font-medium text-brand-600 hover:underline">All transactions →</Link></div>
              <table className="w-full text-left text-[11px]">
                <thead className="table-head"><tr><th className="px-4 py-1.5">Date</th><th className="px-3 py-1.5">Member</th><th className="px-3 py-1.5">Type</th><th className="px-3 py-1.5">Reference</th><th className="px-3 py-1.5 text-right">Amount</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {txnRows.slice(0, 6).map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/60"><td className="px-4 py-1.5 text-slate-400">{shortDate(t.date)}</td><td className="px-3 py-1.5 text-slate-600">{t.member}</td><td className="px-3 py-1.5"><Badge tone={t.type === 'Savings Deposit' ? 'positive' : 'warning'}>{t.type}</Badge></td><td className="px-3 py-1.5 font-mono text-[9.5px] text-slate-500">{t.ref}</td><td className={`num px-3 py-1.5 text-right font-medium ${t.amount < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>{peso(t.amount)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {[{ label: 'Regular Savings', rate: '2.5% p.a.' }, { label: 'Special Savings', rate: '4.0% p.a.' }, { label: 'Time Deposit', rate: '6.5% p.a.' }].map((t) => (
                <div key={t.label} className="card p-3">
                  <p className="text-[10.5px] font-semibold text-slate-700">{t.label}</p>
                  <p className="text-[9px] text-slate-400">Interest rate</p>
                  <p className="num text-[15px] font-semibold text-brand-700">{t.rate}</p>
                  <p className="mt-1 text-[8.5px] text-slate-400">{state.savings.filter((a) => a.type === t.label).length} account(s) · {peso(state.savings.filter((a) => a.type === t.label).reduce((s, a) => s + a.balance, 0), { compact: true })}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <div className="card p-4">
              <h3 className="text-[12px] font-semibold text-slate-800">Deposit mix</h3>
              {['Regular Savings', 'Special Savings', 'Time Deposit'].map((t) => {
                const val = state.savings.filter((a) => a.type === t).reduce((s, a) => s + a.balance, 0)
                return (
                  <div key={t} className="mt-2">
                    <div className="flex justify-between text-[10px]"><span className="text-slate-500">{t}</span><span className="num font-medium text-slate-700">{peso(val)}</span></div>
                    <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-500" style={{ width: `${total ? (val / total) * 100 : 0}%` }} /></div>
                  </div>
                )
              })}
            </div>
            <div className="card p-4">
              <h3 className="text-[12px] font-semibold text-slate-800">Member Portal link</h3>
              <p className="mt-1 text-[10px] leading-relaxed text-slate-500">Deposits and withdrawal requests made in the Member Portal update these same records. Open the portal to try it.</p>
              <Link to="/member-portal/savings" className="mt-1.5 inline-block text-[10px] font-medium text-brand-600 hover:underline">Open Member Savings →</Link>
            </div>
          </div>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Post savings deposit" description="Simulated teller deposit." size="sm" footer={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" onClick={deposit}>Post deposit</Button></>}>
        <div className="space-y-3">
          <Field label="Member" required>
            <select className="field-input" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
              {state.members.slice(0, 12).map((m) => <option key={m.id} value={m.id}>{m.memberNo} · {m.name}</option>)}
            </select>
          </Field>
          <Field label="Account" required>
            <select className="field-input" value={effectiveAccountId} onChange={(e) => setAccountId(e.target.value)}>
              {(memberAccounts.length ? memberAccounts : state.savings).map((a) => <option key={a.id} value={a.id}>{a.type} · {a.id} · {peso(a.balance)}</option>)}
            </select>
          </Field>
          <Field label="Amount (₱)" required><input className="field-input num" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
          <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[10px] text-amber-800">DEMO: no real cash is received. A balanced journal entry is posted.</p>
        </div>
      </Modal>
    </div>
  )
}
