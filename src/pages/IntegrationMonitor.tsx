import { Activity, ArrowRight, CheckCircle2, Clock3, Database, GitBranch, Layers, RefreshCcw, ShieldCheck, XCircle } from 'lucide-react'
import { DataTable } from '../components/DataTable'
import { PageHeader } from '../components/ModulePage'
import { Badge, Button, KpiCard, Tabs, useToast } from '../components/ui'
import { shortDate } from '../lib/format'
import { useDemo } from '../store/demoStore'

const PIPELINES = [
  { name: 'Member registration', flow: ['Membership', 'Share Capital', 'Savings', 'Loans', 'Member Portal', 'Accounting'] },
  { name: 'Loan lifecycle', flow: ['Loan Application', 'Approval', 'Disbursement', 'Collections', 'Accounting', 'Member Portal'] },
  { name: 'POS sale', flow: ['POS', 'Inventory', 'Accounting', 'Member Credit'] },
  { name: 'Procurement receiving', flow: ['Procurement', 'Inventory', 'Accounts Payable', 'Accounting'] },
  { name: 'Savings transaction', flow: ['Savings', 'Accounting', 'Member Portal'] },
  { name: 'Payroll & assets', flow: ['HR / Assets', 'Payroll / Depreciation', 'Accounting'] },
]

export function IntegrationMonitor() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const successful = state.syncLogs.filter((l) => l.status === 'Success').length
  const pending = state.syncLogs.filter((l) => l.status === 'Pending').length
  const failed = state.syncLogs.filter((l) => l.status === 'Failed').length
  const last = state.syncLogs[0]

  return (
    <div>
      <PageHeader
        title="Cross-Module Integration Monitor"
        description="Live view of every event exchanged between the cooperative's modules and connected applications."
        badge={<Badge tone="positive" dot>Event bus online</Badge>}
        meta={<><span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">System Administration</span><span>·</span><span>{state.syncLogs.length} events recorded</span></>}
        actions={<Button size="sm" icon={<RefreshCcw size={13} />} onClick={() => { dispatch({ type: 'UPDATE_APP', id: 'member-portal', patch: { lastSync: '2025-12-19T10:42:00' } }); dispatch({ type: 'UPDATE_APP', id: 'consumer-store', patch: { lastSync: '2025-12-19T10:42:00' } }); toast({ tone: 'success', title: 'Re-check complete', message: 'All module connections responded (demo).' }) }}>Re-check connections</Button>}
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Connected modules" value="12" delta="All online" hint="ERP + 2 apps" icon={<Layers size={14} />} tone="positive" />
        <KpiCard label="Processed events" value={String(state.syncLogs.length)} hint="In this demo session" icon={<Activity size={14} />} tone="default" />
        <KpiCard label="Successful" value={String(successful)} hint="Posted downstream" icon={<CheckCircle2 size={14} />} tone="positive" />
        <KpiCard label="Pending" value={String(pending)} hint="Awaiting processing" icon={<Clock3 size={14} />} tone="warning" />
        <KpiCard label="Failed" value={String(failed)} hint={failed ? 'Retry available' : 'None'} icon={<XCircle size={14} />} tone={failed ? 'danger' : 'positive'} />
        <KpiCard label="Last synchronization" value={last ? last.timestamp.slice(11, 16) : '—'} hint={last ? shortDate(last.timestamp.slice(0, 10)) : ''} icon={<RefreshCcw size={14} />} tone="info" />
      </div>

      <div className="mb-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {PIPELINES.map((p) => (
          <div key={p.name} className="card p-3">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold text-slate-700">{p.name}</p>
              <span className="flex items-center gap-1 text-[9px] font-medium text-emerald-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Connected</span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1">
              {p.flow.map((f, i) => (
                <span key={f} className="flex items-center gap-1">
                  <span className="rounded bg-slate-50 px-1.5 py-0.5 text-[8.5px] font-medium text-slate-500 ring-1 ring-inset ring-slate-200">{f}</span>
                  {i < p.flow.length - 1 && <ArrowRight size={8} className="text-slate-300" />}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Tabs
        tabs={[
          {
            id: 'events',
            label: 'Integration events',
            count: state.syncLogs.length,
            content: (
              <DataTable
                config={{
                  columns: [
                    { key: 'id', label: 'Event', type: 'mono' },
                    { key: 'timestamp', label: 'Timestamp', render: (r) => <span className="whitespace-nowrap text-[10.5px] text-slate-500">{String(r.timestamp).replace('T', ' ').slice(0, 16)}</span> },
                    { key: 'source', label: 'Source module', render: (r) => <Badge tone="info">{String(r.source)}</Badge> },
                    { key: 'target', label: 'Destination' },
                    { key: 'event', label: 'Transaction / event' },
                    { key: 'records', label: 'Records', type: 'number', align: 'right' },
                    { key: 'status', label: 'Processing status', type: 'status' },
                  ],
                  rows: state.syncLogs.map((l) => ({ ...l })),
                  hideAdd: true,
                  readOnly: true,
                  pageSize: 10,
                  searchKeys: ['id', 'source', 'target', 'event'],
                  filters: [
                    { key: 'status', label: 'Status', options: ['Success', 'Pending', 'Failed'] },
                    { key: 'source', label: 'Source', options: ['ERP', 'Member Portal', 'Consumer Store'] },
                  ],
                  extraActions: [{ label: 'Retry failed event', onClick: (row) => { if (row.status === 'Failed') { dispatch({ type: 'RETRY_SYNC', logId: String(row.id) }); toast({ tone: 'success', title: 'Event retried', message: `${row.id} reprocessed successfully (demo).` }) } else { toast({ tone: 'info', title: 'Nothing to retry', message: 'Only failed events can be retried.' }) } } }],
                  exportName: 'integration-events',
                }}
              />
            ),
          },
          {
            id: 'audit',
            label: 'Audit trail',
            count: state.auditLog.length,
            content: (
              <div className="card overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
                  <div><p className="text-[12px] font-semibold text-slate-800">Centralized audit trail</p><p className="text-[10px] text-slate-400">Who changed what, when, and the before/after values</p></div>
                  <Badge tone="neutral">{state.auditLog.length} entries</Badge>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11px]">
                    <thead className="table-head"><tr><th className="px-3 py-1.5">ID</th><th className="px-3 py-1.5">Timestamp</th><th className="px-3 py-1.5">User</th><th className="px-3 py-1.5">Module</th><th className="px-3 py-1.5">Reference</th><th className="px-3 py-1.5">Previous value</th><th className="px-3 py-1.5">New value</th><th className="px-3 py-1.5">Status</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {state.auditLog.map((a) => (
                        <tr key={a.id} className="hover:bg-slate-50/60">
                          <td className="px-3 py-1.5 font-mono text-[9.5px] text-slate-400">{a.id}</td>
                          <td className="whitespace-nowrap px-3 py-1.5 text-slate-400">{a.timestamp.replace('T', ' ').slice(0, 16)}</td>
                          <td className="px-3 py-1.5 text-slate-600">{a.user}</td>
                          <td className="px-3 py-1.5"><Badge tone="neutral">{a.module}</Badge></td>
                          <td className="px-3 py-1.5 font-mono text-[9.5px] text-slate-500">{a.reference}</td>
                          <td className="max-w-[190px] truncate px-3 py-1.5 text-slate-400" title={a.previous}>{a.previous}</td>
                          <td className="max-w-[190px] truncate px-3 py-1.5 font-medium text-slate-600" title={a.next}>{a.next}</td>
                          <td className="px-3 py-1.5"><Badge>{a.status}</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ),
          },
          {
            id: 'modules',
            label: 'Module map',
            content: (
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {['Membership', 'Share Capital', 'Savings & Deposits', 'Loan Management', 'Collection Management', 'Accounting & Finance', 'Procurement', 'Inventory & Warehouse', 'Consumer Store / POS', 'Human Resources', 'Fixed Asset Management', 'Member Portal', 'Reports & Analytics', 'Governance & Compliance'].map((m) => (
                  <div key={m} className="card flex items-center justify-between p-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-50 text-slate-400 ring-1 ring-inset ring-slate-200"><Database size={12} /></span>
                      <div><p className="text-[11px] font-medium text-slate-700">{m}</p><p className="text-[9px] text-slate-400">Connected to central demo database</p></div>
                    </div>
                    <span className="flex items-center gap-1 text-[9px] font-medium text-emerald-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Online</span>
                  </div>
                ))}
              </div>
            ),
          },
        ]}
      />

      <div className="mt-3 card flex flex-wrap items-center justify-between gap-2 p-3 text-[10px] text-slate-500">
        <span className="flex items-center gap-1.5"><GitBranch size={11} /> Event-driven architecture · idempotent postings · source-linked accounting</span>
        <span className="flex items-center gap-1.5"><ShieldCheck size={11} className="text-emerald-500" /> All events are simulated for the client demonstration</span>
      </div>
    </div>
  )
}
