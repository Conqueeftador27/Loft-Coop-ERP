import { ArrowUpRight, CheckCircle2, Database, RefreshCcw, Store, Wallet } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { DataTable } from '../components/DataTable'
import { PageHeader } from '../components/ModulePage'
import { Badge, Button, KpiCard, useToast } from '../components/ui'
import { peso, shortDate } from '../lib/format'
import { creditLimit, creditUsed, memberById, useDemo } from '../store/demoStore'

export function MemberTransactions() {
  const { state, dispatch } = useDemo()
  const navigate = useNavigate()
  const toast = useToast()

  const memberName = (memberId: string) => state.members.find((m) => m.id === memberId)?.name ?? 'Member'
  const rows = [...state.ledger]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .map((l) => ({
      id: l.id,
      date: l.date,
      member: memberName(l.memberId),
      memberId: l.memberId,
      source: l.source,
      type: l.type,
      description: l.description,
      ref: l.ref,
      method: l.method ?? '—',
      amount: l.amount,
      status: 'Posted',
    }))

  const portalCount = rows.filter((r) => r.source === 'Member Portal').length
  const storeCount = rows.filter((r) => r.source === 'Consumer Store').length
  const erpCount = rows.filter((r) => r.source === 'ERP').length
  const totalValue = rows.reduce((s, r) => s + Math.abs(r.amount), 0)
  const lastSync = state.syncLogs[0]
  const portalMember = memberById(state, 'M-2016-0001')

  return (
    <div>
      <PageHeader
        title="Member Transaction History"
        description="Every member transaction from the ERP, the LOFT Member Portal and the Consumer Store – read from one shared data layer."
        badge={<Badge tone="positive" dot>Live demo data</Badge>}
        meta={<><span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">Membership Management</span><span>·</span><span>Main Office, San Fernando City</span><span>·</span><span>Shared by 3 applications</span></>}
        actions={
          <>
            <Button size="sm" icon={<RefreshCcw size={13} />} onClick={() => { dispatch({ type: 'UPDATE_APP', id: 'member-portal', patch: { lastSync: '2025-12-19T10:42:00' } }); toast({ tone: 'success', title: 'Member data refreshed', message: 'Balances pulled from the shared demo store.' }) }}>Refresh balances</Button>
            <Button size="sm" variant="primary" icon={<ArrowUpRight size={13} />} onClick={() => navigate('/member-portal')}>Open Member Portal</Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-start gap-2 rounded-xl border border-brand-100 bg-brand-50/50 px-4 py-2.5 text-[11px] leading-relaxed text-brand-900/80">
        <Database size={13} className="mt-0.5 shrink-0 text-brand-600" />
        <span>
          <b>Connected data:</b> transactions posted in the Member Portal (loan payments, savings deposits, loan applications) and the Consumer Store (member purchases) appear here automatically. The ERP remains the authoritative source for balances and approvals.
        </span>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-5">
        <KpiCard label="Total transactions" value={String(rows.length)} delta="+2 today" hint="All connected apps" icon={<Database size={14} />} tone="default" trend="up" />
        <KpiCard label="From Member Portal" value={String(portalCount)} hint="Payments · deposits · applications" icon={<Wallet size={14} />} tone="info" />
        <KpiCard label="From Consumer Store" value={String(storeCount)} hint="Member purchases" icon={<Store size={14} />} tone="positive" />
        <KpiCard label="Posted by ERP" value={String(erpCount)} hint="Shares · dividends" icon={<CheckCircle2 size={14} />} tone="neutral" />
        <KpiCard label="Total value" value={peso(totalValue, { compact: true })} hint="Absolute posted amount" icon={<Database size={14} />} tone="default" />
      </div>

      <div className="mb-4 grid gap-3 lg:grid-cols-[1fr_300px]">
        <DataTable
          config={{
            columns: [
              { key: 'id', label: 'Transaction', type: 'mono' },
              { key: 'date', label: 'Date', type: 'date' },
              { key: 'member', label: 'Member', type: 'member' },
              {
                key: 'source',
                label: 'Source app',
                render: (row) => <Badge tone={row.source === 'Member Portal' ? 'info' : row.source === 'Consumer Store' ? 'positive' : 'neutral'}>{String(row.source)}</Badge>,
              },
              { key: 'type', label: 'Type' },
              { key: 'description', label: 'Description' },
              { key: 'ref', label: 'Reference', type: 'mono' },
              { key: 'amount', label: 'Amount', type: 'money', align: 'right' },
              { key: 'status', label: 'Posting', type: 'status' },
            ],
            rows,
            hideAdd: true,
            readOnly: true,
            pageSize: 10,
            searchKeys: ['id', 'member', 'ref', 'description', 'source', 'type'],
            filters: [
              { key: 'source', label: 'Source', options: ['Member Portal', 'Consumer Store', 'ERP'] },
              { key: 'type', label: 'Type', options: ['Loan Payment', 'Savings Deposit', 'Share Capital', 'Store Purchase', 'Dividend', 'Loan Proceeds'] },
            ],
            rowLink: { label: 'Open member profile', to: (row) => `/membership/members/${String(row.memberId)}` },
            exportName: 'member-transaction-history',
          }}
        />
        <div className="space-y-3">
          <div className="card p-4">
            <h3 className="text-[12px] font-semibold text-slate-800">By source application</h3>
            <p className="text-[9.5px] text-slate-400">Share of {rows.length} transactions</p>
            {[{ label: 'Member Portal', count: portalCount, tone: 'bg-sky-500' }, { label: 'Consumer Store', count: storeCount, tone: 'bg-emerald-500' }, { label: 'ERP', count: erpCount, tone: 'bg-slate-400' }].map((s) => (
              <div key={s.label} className="mt-2">
                <div className="flex justify-between text-[10px]"><span className="text-slate-500">{s.label}</span><span className="font-medium text-slate-700">{s.count}</span></div>
                <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${s.tone}`} style={{ width: `${rows.length ? (s.count / rows.length) * 100 : 0}%` }} /></div>
              </div>
            ))}
          </div>
          <div className="card p-4">
            <h3 className="text-[12px] font-semibold text-slate-800">Latest synchronization</h3>
            {lastSync && (
              <div className="mt-1.5 rounded-lg border border-slate-100 p-2 text-[10px]">
                <div className="flex items-center justify-between"><Badge tone="positive">{lastSync.status}</Badge><span className="font-mono text-[9px] text-slate-400">{lastSync.id}</span></div>
                <p className="mt-1 font-medium text-slate-600">{lastSync.event}</p>
                <p className="text-[9px] text-slate-400">{lastSync.source} → {lastSync.target}</p>
                <p className="text-[9px] text-slate-400">{lastSync.records} record(s) · {shortDate(lastSync.timestamp.slice(0, 10))}</p>
              </div>
            )}
            <button onClick={() => navigate('/admin/connected-apps')} className="mt-2 text-[10px] font-medium text-brand-600 hover:underline">Open Connected Applications →</button>
          </div>
          {portalMember && (
            <div className="card p-4">
              <h3 className="text-[12px] font-semibold text-slate-800">Member credit snapshot</h3>
              <p className="mt-1 text-[10.5px] font-medium text-slate-600">{portalMember.name}</p>
              <p className="flex justify-between text-[10px] text-slate-400"><span>Credit limit</span><span className="text-slate-600">{peso(creditLimit(state, portalMember))}</span></p>
              <p className="flex justify-between text-[10px] text-slate-400"><span>Used</span><span className="text-slate-600">{peso(creditUsed(state, portalMember))}</span></p>
              <p className="flex justify-between text-[10px] font-medium"><span>Available</span><span className="text-emerald-600">{peso(Math.max(0, creditLimit(state, portalMember) - creditUsed(state, portalMember)))}</span></p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
