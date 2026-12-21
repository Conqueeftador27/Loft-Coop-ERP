import { CheckCircle2, FileText, Layers, Scale, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { DataTable } from '../components/DataTable'
import { PageHeader } from '../components/ModulePage'
import { Badge, Button, KpiCard, Modal, Tabs } from '../components/ui'
import { peso } from '../lib/format'
import { accountBalances, journalTotals, useDemo } from '../store/demoStore'
import type { JournalEntry } from '../store/demoStore'

export function AccountingJournal() {
  const { state } = useDemo()
  const [detail, setDetail] = useState<JournalEntry | null>(null)
  const totals = journalTotals(state.journal)
  const balances = accountBalances(state.journal)
  const debitTotal = balances.reduce((s, b) => s + b.debit, 0)
  const creditTotal = balances.reduce((s, b) => s + b.credit, 0)

  const rows = state.journal.map((j) => ({
    id: j.id,
    date: j.date,
    source: j.source,
    ref: j.sourceRef,
    description: j.description,
    debit: j.lines.reduce((s, l) => s + l.debit, 0),
    credit: j.lines.reduce((s, l) => s + l.credit, 0),
    status: j.status,
  }))

  return (
    <div>
      <PageHeader
        title="General Journal & Ledger"
        description="Central accounting engine: every financial event from the operational modules posts a balanced journal entry here, with a link back to its source transaction."
        badge={<Badge tone="positive" dot>Live accounting engine</Badge>}
        meta={<><span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">Accounting & Finance</span><span>·</span><span>Chart of accounts mapped</span><span>·</span><span>Double-entry validation enabled</span></>}
        actions={<Button size="sm" icon={<ShieldCheck size={13} />} onClick={() => setDetail(state.journal[0] ?? null)}>Inspect latest entry</Button>}
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        <KpiCard label="Posted journal entries" value={String(state.journal.length)} delta="Live" hint="From all modules" icon={<FileText size={14} />} tone="default" />
        <KpiCard label="Total debits" value={peso(totals.debit, { compact: true })} hint="All posted entries" icon={<Layers size={14} />} tone="info" />
        <KpiCard label="Total credits" value={peso(totals.credit, { compact: true })} hint="All posted entries" icon={<Layers size={14} />} tone="info" />
        <KpiCard label="Books balanced" value={totals.balanced ? 'Yes' : 'No'} delta={totals.balanced ? 'Debits = credits' : 'Review required'} hint={`${state.journal.length} entries validated`} icon={<Scale size={14} />} tone={totals.balanced ? 'positive' : 'danger'} />
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-2 text-[10.5px] text-emerald-900">
        <CheckCircle2 size={13} className="text-emerald-600" />
        <span><b>Double-entry control:</b> every entry is validated before posting; a retried event cannot create a duplicate journal entry because each entry is keyed to its unique source reference.</span>
      </div>

      <Tabs
        tabs={[
          {
            id: 'entries',
            label: 'Journal Entries',
            count: state.journal.length,
            content: (
              <DataTable
                config={{
                  columns: [
                    { key: 'id', label: 'Entry no.', type: 'mono' },
                    { key: 'date', label: 'Date', type: 'date' },
                    { key: 'source', label: 'Source module', render: (row) => <Badge tone="info">{String(row.source)}</Badge> },
                    { key: 'ref', label: 'Source reference', type: 'mono' },
                    { key: 'description', label: 'Description' },
                    { key: 'debit', label: 'Debit', type: 'money', align: 'right' },
                    { key: 'credit', label: 'Credit', type: 'money', align: 'right' },
                    { key: 'status', label: 'Status', type: 'status' },
                  ],
                  rows,
                  hideAdd: true,
                  readOnly: true,
                  pageSize: 10,
                  searchKeys: ['id', 'source', 'ref', 'description'],
                  filters: [{ key: 'source', label: 'Source', options: Array.from(new Set(state.journal.map((j) => j.source))) }],
                  extraActions: [{ label: 'Inspect journal lines', onClick: (row) => setDetail(state.journal.find((j) => j.id === row.id) ?? null) }],
                  exportName: 'general-journal',
                }}
              />
            ),
          },
          {
            id: 'ledger',
            label: 'General Ledger',
            count: balances.length,
            content: (
              <div className="card overflow-hidden">
                <div className="border-b border-slate-200 px-4 py-2.5"><p className="text-[12px] font-semibold text-slate-800">General ledger by account</p><p className="text-[10px] text-slate-400">Aggregated from posted journal lines · {balances.length} accounts with activity</p></div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11.5px]">
                    <thead className="table-head"><tr><th className="px-4 py-1.5">Account</th><th className="px-3 py-1.5">Account title</th><th className="px-3 py-1.5 text-right">Debit</th><th className="px-3 py-1.5 text-right">Credit</th><th className="px-3 py-1.5 text-right">Net balance</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {balances.map((b) => (
                        <tr key={b.account} className="hover:bg-slate-50/60">
                          <td className="px-4 py-1.5 font-mono text-[10px] text-slate-500">{b.account}</td>
                          <td className="px-3 py-1.5 text-slate-600">{b.name}</td>
                          <td className="num px-3 py-1.5 text-right">{peso(b.debit)}</td>
                          <td className="num px-3 py-1.5 text-right">{peso(b.credit)}</td>
                          <td className="num px-3 py-1.5 text-right font-medium">{peso(b.debit - b.credit)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot><tr className="border-y-2 border-navy-900/60 bg-slate-50 text-[11.5px] font-semibold"><td className="px-4 py-1.5" colSpan={2}>TOTAL</td><td className="num px-3 py-1.5 text-right">{peso(debitTotal)}</td><td className="num px-3 py-1.5 text-right">{peso(creditTotal)}</td><td className="num px-3 py-1.5 text-right">{peso(debitTotal - creditTotal)}</td></tr></tfoot>
                  </table>
                </div>
              </div>
            ),
          },
          {
            id: 'tb',
            label: 'Trial Balance (live)',
            content: (
              <div className="card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5">
                  <div><p className="text-[12px] font-semibold text-slate-800">Trial balance from the accounting engine</p><p className="text-[10px] text-slate-400">Computed from {state.journal.length} posted entries · as of Dec 19, 2025</p></div>
                  <Badge tone={Math.abs(debitTotal - creditTotal) < 0.01 ? 'positive' : 'danger'}>{Math.abs(debitTotal - creditTotal) < 0.01 ? 'Balanced ✓' : 'Out of balance'}</Badge>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11.5px]">
                    <thead className="table-head"><tr><th className="px-4 py-1.5">Code</th><th className="px-3 py-1.5">Account</th><th className="px-3 py-1.5 text-right">Debit</th><th className="px-3 py-1.5 text-right">Credit</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {balances.map((b) => (
                        <tr key={b.account}><td className="px-4 py-1.5 font-mono text-[10px] text-slate-500">{b.account}</td><td className="px-3 py-1.5 text-slate-600">{b.name}</td><td className="num px-3 py-1.5 text-right">{b.debit ? peso(b.debit) : ''}</td><td className="num px-3 py-1.5 text-right">{b.credit ? peso(b.credit) : ''}</td></tr>
                      ))}
                    </tbody>
                    <tfoot><tr className="border-y-2 border-navy-900/60 bg-slate-50 font-semibold"><td className="px-4 py-1.5" colSpan={2}>TOTAL</td><td className="num px-3 py-1.5 text-right">{peso(debitTotal)}</td><td className="num px-3 py-1.5 text-right">{peso(creditTotal)}</td></tr></tfoot>
                  </table>
                </div>
                <p className="border-t border-slate-100 px-4 py-2 text-[9.5px] text-slate-400">Opening balances are not included in this live view; it reflects entries generated by the demo modules since the seeded opening journal.</p>
              </div>
            ),
          },
        ]}
      />

      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={detail ? `Journal entry ${detail.id}` : 'Journal entry'}
        description={detail ? `${detail.source} · source reference ${detail.sourceRef}` : undefined}
        size="md"
        footer={<Button onClick={() => setDetail(null)}>Close</Button>}
      >
        {detail && (
          <div>
            <p className="mb-2 text-[11.5px] text-slate-600">{detail.description}</p>
            <table className="w-full text-left text-[11px]">
              <thead><tr className="border-b border-slate-200 text-[9px] uppercase tracking-wide text-slate-400"><th className="py-1.5">Account</th><th className="py-1.5">Title</th><th className="py-1.5 text-right">Debit</th><th className="py-1.5 text-right">Credit</th></tr></thead>
              <tbody>
                {detail.lines.map((l, i) => (
                  <tr key={i} className="border-b border-slate-100"><td className="py-1.5 font-mono text-[10px] text-slate-500">{l.account}</td><td className="py-1.5 text-slate-600">{l.name}</td><td className="num py-1.5 text-right">{l.debit ? peso(l.debit) : ''}</td><td className="num py-1.5 text-right">{l.credit ? peso(l.credit) : ''}</td></tr>
                ))}
                <tr className="border-y border-slate-300 font-semibold"><td className="py-1.5" colSpan={2}>TOTAL</td><td className="num py-1.5 text-right">{peso(detail.lines.reduce((s, l) => s + l.debit, 0))}</td><td className="num py-1.5 text-right">{peso(detail.lines.reduce((s, l) => s + l.credit, 0))}</td></tr>
              </tbody>
            </table>
            <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-[10px] text-slate-500">
              <p className="flex justify-between"><span>Source module</span><span className="font-medium text-slate-700">{detail.source}</span></p>
              <p className="flex justify-between"><span>Source reference</span><span className="font-mono text-slate-700">{detail.sourceRef}</span></p>
              <p className="flex justify-between"><span>Posted at</span><span>{detail.createdAt.replace('T', ' ')}</span></p>
              <p className="flex justify-between"><span>Status</span><span className="font-medium text-emerald-600">{detail.status}</span></p>
            </div>
            <p className="mt-2 text-[9px] text-slate-400">This entry is linked to its source transaction and is posted once only (idempotent by source reference).</p>
          </div>
        )}
      </Modal>
    </div>
  )
}
