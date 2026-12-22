import { ArrowUpRight, CheckCircle2, Clock3, Database, RefreshCcw, ShieldCheck, Store, Users, Wallet, XCircle } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../../components/ModulePage'
import { Badge, Button, Tabs, useToast } from '../../components/ui'
import { DEMO_NOW, useDemo } from '../../store/demoStore'
import type { ConnectedApp } from '../../store/demoStore'
import { peso, shortDate } from '../../lib/format'

const DOMAINS: { name: string; count: (s: ReturnType<typeof useDemo>['state']) => number; owner: string }[] = [
  { name: 'core_users', count: (s) => 9 + (s.storeSession ? 1 : 0) + (s.memberSessionId ? 1 : 0), owner: 'Shared' },
  { name: 'members', count: (s) => s.members.length, owner: 'ERP (authoritative)' },
  { name: 'membership_records', count: (s) => s.members.length + s.requests.length, owner: 'ERP' },
  { name: 'share_capital', count: (s) => s.shares.length, owner: 'ERP' },
  { name: 'savings_accounts', count: (s) => s.savings.length, owner: 'ERP' },
  { name: 'loan_accounts', count: (s) => s.loans.length, owner: 'ERP' },
  { name: 'payments', count: (s) => s.ledger.length, owner: 'ERP' },
  { name: 'products', count: (s) => s.products.length, owner: 'Shared catalog' },
  { name: 'inventory', count: (s) => s.products.length, owner: 'ERP warehouse' },
  { name: 'pos_transactions', count: (s) => s.posSales.length, owner: 'Consumer Store' },
  { name: 'pos_transaction_items', count: (s) => s.posSales.reduce((t, x) => t + x.lines.length, 0), owner: 'Consumer Store' },
  { name: 'cashier_shifts', count: (s) => s.shifts.length, owner: 'Consumer Store' },
  { name: 'application_settings', count: () => 2, owner: 'Shared' },
  { name: 'audit_logs', count: (s) => s.syncLogs.length + s.requests.length, owner: 'Shared' },
  { name: 'synchronization_logs', count: (s) => s.syncLogs.length, owner: 'Shared' },
]

function AppCard({ app }: { app: ConnectedApp }) {
  const { dispatch } = useDemo()
  const toast = useToast()
  const navigate = useNavigate()
  const isMember = app.id === 'member-portal'
  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${isMember ? 'bg-sky-50 text-sky-600' : 'bg-emerald-50 text-emerald-600'}`}>{isMember ? <Wallet size={17} /> : <Store size={17} />}</span>
          <div>
            <p className="text-[12.5px] font-semibold text-slate-800">{app.name}</p>
            <p className="text-[9.5px] text-slate-400">{app.description}</p>
          </div>
        </div>
        <Badge tone={app.enabled ? 'positive' : 'neutral'} dot>{app.enabled ? 'Connected' : 'Disabled'}</Badge>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-[10px]">
        {[['Status', app.status], ['Active users', app.activeUsers.toLocaleString()], ['Last sync', '10:40 AM'], ['Version', app.version], ['API base', app.apiBase], ['Data owner', isMember ? 'ERP (financials)' : 'ERP (products)']].map(([a, b]) => (
          <p key={a} className="flex justify-between gap-2 border-b border-slate-50 pb-1"><span className="text-slate-400">{a}</span><span className="truncate font-medium text-slate-600">{b}</span></p>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Button size="xs" variant="primary" icon={<ArrowUpRight size={11} />} onClick={() => navigate(app.url)}>Launch application</Button>
        <Button size="xs" icon={<RefreshCcw size={11} />} onClick={() => { dispatch({ type: 'UPDATE_APP', id: app.id, patch: { lastSync: DEMO_NOW, status: 'Operational' } }); toast({ tone: 'success', title: 'Synchronization started', message: `${app.name} master data refreshed (demo).` }) }}>Sync now</Button>
        <Button size="xs" onClick={() => { dispatch({ type: 'UPDATE_APP', id: app.id, patch: { enabled: !app.enabled } }); toast({ tone: app.enabled ? 'warning' : 'success', title: app.enabled ? 'Application access disabled' : 'Application access enabled', message: app.name }) }}>{app.enabled ? 'Disable' : 'Enable'}</Button>
      </div>
    </div>
  )
}

export function ConnectedApplications() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const navigate = useNavigate()
  const failed = state.syncLogs.filter((l) => l.status === 'Failed').length
  const successRate = state.syncLogs.length ? ((state.syncLogs.filter((l) => l.status === 'Success').length / state.syncLogs.length) * 100).toFixed(1) : '100.0'
  const [logFilter, setLogFilter] = useState('All')

  return (
    <div>
      <PageHeader
        title="Connected Applications"
        description="Manage the standalone Member Portal and Consumer Store / POS applications connected to this ERP."
        badge={<Badge tone="info">Application management</Badge>}
        meta={<><span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">System Administration</span><span>·</span><span>Shared data architecture · demo</span></>}
        actions={<Button size="sm" icon={<RefreshCcw size={13} />} onClick={() => { dispatch({ type: 'UPDATE_APP', id: 'member-portal', patch: { lastSync: DEMO_NOW } }); dispatch({ type: 'UPDATE_APP', id: 'consumer-store', patch: { lastSync: DEMO_NOW } }); toast({ tone: 'success', title: 'Master data synchronized', message: 'Both connected applications were refreshed (demo).' }) }}>Synchronize all</Button>}
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {[{ label: 'Connected applications', value: `${state.apps.filter((a) => a.enabled).length} of 2`, hint: 'Member Portal · Store / POS', icon: <Database size={14} />, tone: 'bg-brand-50 text-brand-600' }, { label: 'Connected users', value: state.apps.reduce((s, a) => s + a.activeUsers, 0).toLocaleString(), hint: 'Active in last 30 days', icon: <Users size={14} />, tone: 'bg-sky-50 text-sky-600' }, { label: 'Sync success rate', value: `${successRate}%`, hint: `${state.syncLogs.length} events logged`, icon: <CheckCircle2 size={14} />, tone: 'bg-emerald-50 text-emerald-600' }, { label: 'Failed syncs', value: String(failed), hint: failed ? 'Retry required' : 'All clear', icon: <XCircle size={14} />, tone: failed ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600' }].map((k) => (
          <div key={k.label} className="card p-3.5"><div className="flex items-start justify-between"><p className="text-[10.5px] text-slate-500">{k.label}</p><span className={`flex h-7 w-7 items-center justify-center rounded-lg ${k.tone}`}>{k.icon}</span></div><p className="num mt-1 text-[18px] font-semibold text-slate-900">{k.value}</p><p className="text-[9.5px] text-slate-400">{k.hint}</p></div>
        ))}
      </div>

      <div className="mb-4 grid gap-3 lg:grid-cols-2">{state.apps.map((a) => <AppCard key={a.id} app={a} />)}</div>

      <Tabs
        tabs={[
          {
            id: 'overview',
            label: 'Architecture overview',
            content: (
              <div className="grid gap-3 lg:grid-cols-[1fr_300px]">
                <div className="card overflow-hidden">
                  <div className="border-b border-slate-200 px-4 py-2.5"><p className="text-[12px] font-semibold text-slate-800">Shared database domains</p><p className="text-[10px] text-slate-400">One logical database · modules separated by domain · no duplicate member or product records</p></div>
                  <div className="grid gap-x-6 p-3 sm:grid-cols-2 lg:grid-cols-3">
                    {DOMAINS.map((d) => (
                      <div key={d.name} className="flex items-center justify-between border-b border-slate-50 py-1.5 text-[10.5px] last:border-0">
                        <span className="font-mono text-[10px] text-slate-600">{d.name}</span>
                        <span className="flex items-center gap-2"><span className="text-[9px] text-slate-400">{d.owner}</span><span className="rounded bg-slate-100 px-1.5 text-[9px] font-medium text-slate-500">{d.count(state)}</span></span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="card p-4">
                    <h3 className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-800"><ShieldCheck size={13} className="text-emerald-600" /> Integration model</h3>
                    <ul className="mt-2 space-y-1.5 text-[10px] leading-relaxed text-slate-500">
                      <li>• <b className="text-slate-600">ERP</b> is authoritative for balances, approvals and accounting.</li>
                      <li>• <b className="text-slate-600">Member Portal</b> reads member data and submits applications/payments back to the ERP.</li>
                      <li>• <b className="text-slate-600">Consumer Store</b> reads the product catalog and posts sales, stock and member credit to the ERP.</li>
                      <li>• All apps share the same member IDs, product codes and transaction references.</li>
                    </ul>
                  </div>
                  <div className="card p-4">
                    <h3 className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-800"><Clock3 size={13} className="text-amber-500" /> Synchronization policy</h3>
                    <p className="mt-1 text-[10px] text-slate-500">Automatic · every 5 minutes</p>
                    <p className="text-[10px] text-slate-500">Retry failed events · manual retry available</p>
                    <Button size="xs" className="mt-2" onClick={() => toast({ tone: 'info', title: 'Sync policy', message: 'Configured in System Settings · demo.' })}>Edit policy</Button>
                  </div>
                </div>
              </div>
            ),
          },
          {
            id: 'logs',
            label: 'Synchronization logs',
            count: state.syncLogs.length,
            content: (
              <div className="card overflow-hidden">
                <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-3.5 py-2.5">
                  <p className="text-[11.5px] font-semibold text-slate-700">Recent synchronization events</p>
                  {['All', 'Success', 'Failed'].map((f) => <button key={f} onClick={() => setLogFilter(f)} className={`rounded-full px-2 py-0.5 text-[10px] ${logFilter === f ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-500'}`}>{f}</button>)}
                  <span className="ml-auto text-[9.5px] text-slate-400">Latest first · demo timestamps</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11px]">
                    <thead className="table-head"><tr><th className="px-3 py-1.5">Log</th><th className="px-3 py-1.5">Time</th><th className="px-3 py-1.5">Source</th><th className="px-3 py-1.5">Target</th><th className="px-3 py-1.5">Event</th><th className="px-3 py-1.5 text-right">Records</th><th className="px-3 py-1.5">Status</th><th className="px-3 py-1.5 text-right">Action</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {state.syncLogs.filter((l) => logFilter === 'All' || l.status === logFilter).map((l) => (
                        <tr key={l.id} className="hover:bg-slate-50/60">
                          <td className="px-3 py-1.5 font-mono text-[9.5px] text-slate-400">{l.id}</td>
                          <td className="whitespace-nowrap px-3 py-1.5 text-slate-400">{l.timestamp.replace('T', ' ').slice(5, 16)}</td>
                          <td className="whitespace-nowrap px-3 py-1.5 text-slate-600">{l.source}</td>
                          <td className="whitespace-nowrap px-3 py-1.5 text-slate-500">{l.target}</td>
                          <td className="px-3 py-1.5 text-slate-600">{l.event}{l.message && <span className="block text-[9px] text-rose-500">{l.message}</span>}</td>
                          <td className="num px-3 py-1.5 text-right">{l.records.toLocaleString()}</td>
                          <td className="px-3 py-1.5"><Badge>{l.status}</Badge></td>
                          <td className="px-3 py-1.5 text-right">{l.status === 'Failed' ? <Button size="xs" onClick={() => { dispatch({ type: 'RETRY_SYNC', logId: l.id }); toast({ tone: 'success', title: 'Retry queued', message: `${l.id} re-sent to the ERP (demo).` }) }}>Retry</Button> : <span className="text-[9.5px] text-slate-300">—</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ),
          },
          {
            id: 'member',
            label: 'Member Portal activity',
            content: (
              <div className="grid gap-3 lg:grid-cols-2">
                <div className="card overflow-hidden lg:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5">
                    <div>
                      <p className="text-[12px] font-semibold text-slate-800">Member Portal transactions</p>
                      <p className="text-[10px] text-slate-400">Payments, deposits and applications posted from the member app into the shared ledger</p>
                    </div>
                    <Button size="xs" onClick={() => navigate('/membership/transactions')}>Open in ERP →</Button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[11px]">
                      <thead className="table-head"><tr><th className="px-3 py-1.5">Date</th><th className="px-3 py-1.5">Member</th><th className="px-3 py-1.5">Type</th><th className="px-3 py-1.5">Description</th><th className="px-3 py-1.5">Reference</th><th className="px-3 py-1.5 text-right">Amount</th><th className="px-3 py-1.5">Sync</th></tr></thead>
                      <tbody className="divide-y divide-slate-100">
                        {state.ledger.filter((l) => l.source === 'Member Portal').slice(0, 6).map((l) => (
                          <tr key={l.id}>
                            <td className="px-3 py-1.5 text-slate-400">{shortDate(l.date)}</td>
                            <td className="px-3 py-1.5 text-slate-600">{state.members.find((m) => m.id === l.memberId)?.name ?? 'Member'}</td>
                            <td className="px-3 py-1.5"><Badge tone="info">{l.type}</Badge></td>
                            <td className="px-3 py-1.5 text-slate-500">{l.description}</td>
                            <td className="px-3 py-1.5 font-mono text-[9.5px] text-slate-400">{l.ref}</td>
                            <td className="num px-3 py-1.5 text-right font-medium text-slate-700">{peso(l.amount)}</td>
                            <td className="px-3 py-1.5"><Badge tone="positive">Synced</Badge></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div className="card overflow-hidden">
                  <div className="border-b border-slate-200 px-4 py-2.5"><p className="text-[12px] font-semibold text-slate-800">Loan applications from the portal</p><p className="text-[10px] text-slate-400">Received into the ERP loan workflow</p></div>
                  <table className="w-full text-left text-[11px]"><thead className="table-head"><tr><th className="px-3 py-1.5">Loan</th><th className="px-3 py-1.5">Member</th><th className="px-3 py-1.5 text-right">Amount</th><th className="px-3 py-1.5">Status</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">{state.loans.filter((l) => ['Submitted', 'In Review', 'For Evaluation'].includes(l.status)).slice(0, 6).map((l) => <tr key={l.id}><td className="px-3 py-1.5 font-mono text-[9.5px] text-slate-500">{l.id}</td><td className="px-3 py-1.5 text-slate-600">{l.member}</td><td className="num px-3 py-1.5 text-right">{peso(l.principal)}</td><td className="px-3 py-1.5"><Badge>{l.status}</Badge></td></tr>)}</tbody></table>
                </div>
                <div className="space-y-3">
                  <div className="card p-4"><h3 className="text-[12px] font-semibold text-slate-800">Member requests</h3>{state.requests.slice(0, 4).map((r) => <div key={r.id} className="flex items-center justify-between border-b border-slate-50 py-1.5 text-[10.5px] last:border-0"><div><p className="font-medium text-slate-600">{r.field}</p><p className="text-[9px] text-slate-400">{r.id} · {shortDate(r.date)}</p></div><Badge>{r.status}</Badge></div>)}</div>
                  <div className="card p-4"><h3 className="text-[12px] font-semibold text-slate-800">Service requests</h3>{state.tickets.slice(0, 3).map((t) => <div key={t.id} className="flex items-center justify-between border-b border-slate-50 py-1.5 text-[10.5px] last:border-0"><div><p className="font-medium text-slate-600">{t.subject}</p><p className="text-[9px] text-slate-400">{t.id} · {t.type}</p></div><Badge>{t.status}</Badge></div>)}</div>
                </div>
              </div>
            ),
          },
          {
            id: 'store',
            label: 'Store activity',
            content: (
              <div className="card overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5"><div><p className="text-[12px] font-semibold text-slate-800">POS sales posted to the ERP</p><p className="text-[10px] text-slate-400">Sales, member credit and inventory movements</p></div><Button size="xs" onClick={() => toast({ tone: 'info', title: 'Export', message: 'Sales journal export is simulated.' })}>Export journal</Button></div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11px]"><thead className="table-head"><tr><th className="px-3 py-1.5">Receipt</th><th className="px-3 py-1.5">Date</th><th className="px-3 py-1.5">Customer</th><th className="px-3 py-1.5">Cashier</th><th className="px-3 py-1.5">Payment</th><th className="px-3 py-1.5 text-right">Total</th><th className="px-3 py-1.5">Status</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">{state.posSales.slice(0, 8).map((s) => <tr key={s.id}><td className="px-3 py-1.5 font-mono text-[9.5px] text-slate-500">{s.receiptNo}</td><td className="px-3 py-1.5 text-slate-400">{shortDate(s.datetime.slice(0, 10))}</td><td className="px-3 py-1.5 text-slate-600">{s.memberName ?? 'Walk-in'}</td><td className="px-3 py-1.5 text-slate-500">{s.cashier}</td><td className="px-3 py-1.5"><Badge tone={s.payment === 'Cash' ? 'positive' : 'warning'}>{s.payment}</Badge></td><td className="num px-3 py-1.5 text-right">{peso(s.total)}</td><td className="px-3 py-1.5"><Badge>{s.status}</Badge></td></tr>)}</tbody></table>
                </div>
              </div>
            ),
          },
          {
            id: 'online',
            label: 'Online Orders',
            count: state.onlineOrders.length,
            content: (
              <div className="space-y-3">
                <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-[10.5px] text-amber-900">
                  <ShieldCheck size={13} className="shrink-0" /> <span><b>SIMULATED ERP DATA.</b> Online grocery orders are shown for demonstration only – no accounting entries are posted to the ERP ledger from this view.</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
                  {[
                    ['Online orders', String(state.onlineOrders.length)],
                    ['Gross online sales', peso(state.onlineOrders.reduce((s, o) => s + o.total, 0), { compact: true })],
                    ['Paid / approved', String(state.onlineOrders.filter((o) => ['Paid', 'Approved'].includes(o.paymentStatus)).length)],
                    ['For credit approval', String(state.onlineOrders.filter((o) => o.paymentStatus === 'For Approval').length)],
                  ].map(([a, b]) => (
                    <div key={a} className="card p-3"><p className="text-[9.5px] text-slate-400">{a}</p><p className="num text-[16px] font-semibold text-slate-800">{b}</p></div>
                  ))}
                </div>
                <div className="grid gap-3 lg:grid-cols-2">
                  <div className="card p-4">
                    <h3 className="text-[11.5px] font-semibold text-slate-800">Payment summary</h3>
                    {Object.entries(state.onlineOrders.reduce<Record<string, number>>((acc, o) => { acc[o.payment] = (acc[o.payment] ?? 0) + o.total; return acc }, {})).map(([m, v]) => (
                      <p key={m} className="flex justify-between border-b border-slate-50 py-1 text-[10px] last:border-0"><span className="text-slate-500">{m}</span><span className="num text-slate-700">{peso(v)}</span></p>
                    ))}
                  </div>
                  <div className="card p-4">
                    <h3 className="text-[11.5px] font-semibold text-slate-800">Inventory summary</h3>
                    <p className="flex justify-between border-b border-slate-50 py-1 text-[10px]"><span className="text-slate-500">Reserved units (accepted orders)</span><span className="num text-slate-700">{state.onlineOrders.filter((o) => ['Accepted', 'Preparing', 'Ready for Pickup', 'Out for Delivery'].includes(o.status)).flatMap((o) => o.items).reduce((s, i) => s + i.qty, 0)}</span></p>
                    <p className="flex justify-between border-b border-slate-50 py-1 text-[10px]"><span className="text-slate-500">Low-stock products</span><span className="num text-slate-700">{state.products.filter((p) => p.stock <= p.reorder).length}</span></p>
                    <p className="flex justify-between border-b border-slate-50 py-1 text-[10px]"><span className="text-slate-500">Deducted on completion</span><span className="num text-slate-700">{state.onlineOrders.filter((o) => o.status === 'Completed').reduce((s, o) => s + o.items.reduce((t, i) => t + i.qty, 0), 0)}</span></p>
                  </div>
                  <div className="card p-4">
                    <h3 className="text-[11.5px] font-semibold text-slate-800">Branch / fulfillment sales</h3>
                    {Object.entries(state.onlineOrders.reduce<Record<string, number>>((acc, o) => { const k = o.fulfillment === 'Pickup' ? o.branch ?? 'Pickup' : 'Home delivery'; acc[k] = (acc[k] ?? 0) + o.total; return acc }, {})).map(([b, v]) => (
                      <p key={b} className="flex justify-between border-b border-slate-50 py-1 text-[10px] last:border-0"><span className="text-slate-500">{b}</span><span className="num text-slate-700">{peso(v)}</span></p>
                    ))}
                  </div>
                  <div className="card p-4">
                    <h3 className="text-[11.5px] font-semibold text-slate-800">Accounting posting status</h3>
                    <p className="mt-1 flex items-center justify-between text-[10px]"><span className="text-slate-500">Posting to ERP ledger</span><Badge tone="warning">Simulated only</Badge></p>
                    <p className="text-[9px] leading-relaxed text-slate-400">Per the demo specification, online orders do not generate actual accounting entries in the ERP. The Member Hub and Store keep their own simulated records.</p>
                  </div>
                </div>
                <div className="card overflow-hidden">
                  <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5"><p className="text-[11.5px] font-semibold text-slate-800">Online order register</p><Badge tone="neutral">{state.onlineOrders.length} orders</Badge></div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[10.5px]">
                      <thead className="table-head"><tr><th className="px-3 py-1.5">Reference</th><th className="px-3 py-1.5">Member</th><th className="px-3 py-1.5">Items</th><th className="px-3 py-1.5">Payment</th><th className="px-3 py-1.5">Fulfillment</th><th className="px-3 py-1.5 text-right">Total</th><th className="px-3 py-1.5">Status</th></tr></thead>
                      <tbody className="divide-y divide-slate-100">
                        {state.onlineOrders.map((o) => (
                          <tr key={o.id}><td className="px-3 py-1.5 font-mono text-[9.5px] text-slate-500">{o.ref}</td><td className="px-3 py-1.5 text-slate-600">{o.memberName}</td><td className="px-3 py-1.5 text-slate-400">{o.items.length}</td><td className="px-3 py-1.5 text-slate-500">{o.payment}</td><td className="px-3 py-1.5 text-slate-500">{o.fulfillment}</td><td className="num px-3 py-1.5 text-right">{peso(o.total)}</td><td className="px-3 py-1.5"><Badge>{o.status}</Badge></td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ),
          },
          {
            id: 'access',
            label: 'Access management',
            content: (
              <div className="card overflow-hidden">
                <div className="border-b border-slate-200 px-4 py-2.5"><p className="text-[12px] font-semibold text-slate-800">Application access by role</p><p className="text-[10px] text-slate-400">Members only see their own records; cashiers cannot access ERP finances or cooperative-wide member data.</p></div>
                <table className="w-full text-left text-[11px]">
                  <thead className="table-head"><tr><th className="px-4 py-1.5">Application</th><th className="px-3 py-1.5">Role</th><th className="px-3 py-1.5">Users</th><th className="px-3 py-1.5">Access scope</th><th className="px-3 py-1.5">Permissions</th><th className="px-3 py-1.5 text-right">Status</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      ['LOFT Member Portal', 'Member', '1,684', 'Own records only', 'View · submit requests', 'Enabled'],
                      ['LOFT Member Portal', 'Membership Officer', '3', 'Member records', 'View · update requests', 'Enabled'],
                      ['LOFT Consumer Store / POS', 'Cashier', '4', 'POS · own shift', 'Sell · receive cash', 'Enabled'],
                      ['LOFT Consumer Store / POS', 'Store Supervisor', '2', 'Store operations', 'Void · authorize credit', 'Enabled'],
                      ['LOFT Consumer Store / POS', 'Store Manager', '1', 'Store administration', 'Full store access', 'Enabled'],
                      ['LOFT COOP ERP', 'Super Administrator', '1', 'All modules', 'Full access', 'Enabled'],
                    ].map((r, i) => (
                      <tr key={i}><td className="px-4 py-1.5 font-medium text-slate-600">{r[0]}</td><td className="px-3 py-1.5 text-slate-500">{r[1]}</td><td className="num px-3 py-1.5">{r[2]}</td><td className="px-3 py-1.5 text-slate-500">{r[3]}</td><td className="px-3 py-1.5 text-slate-400">{r[4]}</td><td className="px-3 py-1.5 text-right"><Badge tone="positive">{r[5]}</Badge></td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ),
          },
        ]}
      />
    </div>
  )
}
