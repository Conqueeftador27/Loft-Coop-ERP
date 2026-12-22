import { Banknote, FileText, Plus, Receipt, Wallet } from 'lucide-react'
import { useState } from 'react'
import { DataTable } from '../components/DataTable'
import { PageHeader } from '../components/ModulePage'
import { Badge, Button, Field, KpiCard, Modal, useToast } from '../components/ui'
import { peso } from '../lib/format'
import { nextDemoRef, useDemo } from '../store/demoStore'
import type { JournalEntry } from '../store/demoStore'

export function LoanPaymentsLive() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const [payOpen, setPayOpen] = useState(false)
  const [memberId, setMemberId] = useState(state.members[0]?.id ?? '')
  const [loanId, setLoanId] = useState('')
  const [amount, setAmount] = useState('')
  const [journal, setJournal] = useState<JournalEntry | null>(null)

  const memberName = (id: string) => state.members.find((m) => m.id === id)?.name ?? 'Member'
  const payments = state.ledger.filter((l) => l.type === 'Loan Payment')
  const memberLoans = state.loans.filter((l) => l.memberId === memberId && l.balance > 0)
  const effectiveLoanId = memberLoans.some((l) => l.id === loanId) ? loanId : memberLoans[0]?.id ?? ''
  const selectedLoan = state.loans.find((l) => l.id === effectiveLoanId)

  const rows = payments.map((p) => ({
    id: p.id,
    orNo: p.ref,
    date: p.date,
    member: memberName(p.memberId),
    description: p.description,
    amount: Math.abs(p.amount),
    method: p.method ?? 'Cash',
    source: p.source,
    journal: state.journal.find((j) => j.sourceRef === p.ref)?.id ?? 'Seed entry',
    status: 'Posted',
  }))

  const total = rows.reduce((s, r) => s + r.amount, 0)
  const interestIncome = state.journal
    .filter((j) => j.source === 'Collections' || j.source === 'Installment Financing')
    .reduce((s, j) => s + j.lines.filter((l) => l.account === '4000').reduce((t, l) => t + l.credit, 0), 0)

  const post = () => {
    const loan = state.loans.find((l) => l.id === effectiveLoanId)
    const value = Number(amount) || loan?.amortization || 0
    if (!loan || value <= 0) {
      toast({ tone: 'error', title: 'Nothing to post', message: 'Select a loan with an outstanding balance.' })
      return
    }
    dispatch({ type: 'PAY_LOAN', memberId, loanId: loan.id, amount: value, orNo: nextDemoRef('OR'), method: 'Cash' })
    toast({ tone: 'success', title: 'Collection posted', message: `${peso(value)} received for ${loan.id} · journal entry created.` })
    setPayOpen(false)
    setAmount('')
  }

  return (
    <div>
      <PageHeader
        title="Loan Payments"
        description="Collections posted against loan accounts, with interest/principal allocation and their accounting entries."
        badge={<Badge tone="positive" dot>Live shared data</Badge>}
        meta={<><span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">Cooperative Operations</span><span>·</span><span>{rows.length} payment entries</span><span>·</span><span>Main Office, San Fernando City</span></>}
        actions={<Button size="sm" variant="primary" icon={<Plus size={13} />} onClick={() => setPayOpen(true)}>Record Collection</Button>}
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        <KpiCard label="Total collected" value={peso(total, { compact: true })} delta="Live" hint="Loan payments" icon={<Banknote size={14} />} tone="default" />
        <KpiCard label="Payments recorded" value={String(rows.length)} hint="With OR references" icon={<Receipt size={14} />} tone="info" />
        <KpiCard label="Average payment" value={peso(total / (rows.length || 1))} hint="Per receipt" icon={<Wallet size={14} />} tone="default" />
        <KpiCard label="Interest income" value={peso(interestIncome, { compact: true })} hint="Recognized in the journal" icon={<FileText size={14} />} tone="positive" />
      </div>

      <DataTable
        config={{
          columns: [
            { key: 'orNo', label: 'OR number', type: 'mono' },
            { key: 'date', label: 'Date', type: 'date' },
            { key: 'member', label: 'Member', type: 'member' },
            { key: 'description', label: 'Particulars' },
            { key: 'amount', label: 'Amount', type: 'money', align: 'right' },
            { key: 'method', label: 'Method' },
            { key: 'source', label: 'Source app', render: (r) => <Badge tone={r.source === 'Member Portal' ? 'info' : 'neutral'}>{String(r.source)}</Badge> },
            { key: 'journal', label: 'Journal', type: 'mono' },
            { key: 'status', label: 'Posting', type: 'status' },
          ],
          rows,
          hideAdd: true,
          readOnly: true,
          pageSize: 10,
          searchKeys: ['orNo', 'member', 'description', 'journal'],
          filters: [{ key: 'source', label: 'Source', options: ['Member Portal', 'ERP'] }],
          extraActions: [
            {
              label: 'View journal entry',
              onClick: (row) => {
                const entry = state.journal.find((j) => j.id === row.journal)
                if (!entry) {
                  toast({ tone: 'info', title: 'No journal entry', message: 'This seeded payment has no journal in the demo dataset.' })
                  return
                }
                setJournal(entry)
              },
            },
          ],
          exportName: 'loan-payments-live',
        }}
      />

      <Modal open={payOpen} onClose={() => setPayOpen(false)} title="Record loan collection" description="Posts to the shared loan, cash and accounting records." size="sm" footer={<><Button onClick={() => setPayOpen(false)}>Cancel</Button><Button variant="primary" onClick={post}>Post collection</Button></>}>
        <div className="space-y-3">
          <Field label="Member" required>
            <select className="field-input" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
              {state.members.slice(0, 12).map((m) => <option key={m.id} value={m.id}>{m.memberNo} · {m.name}</option>)}
            </select>
          </Field>
          <Field label="Loan account" required>
            <select className="field-input" value={effectiveLoanId} onChange={(e) => setLoanId(e.target.value)}>
              {memberLoans.length === 0 && <option value="">No active loan</option>}
              {memberLoans.map((l) => <option key={l.id} value={l.id}>{l.id} · {l.product} · balance {peso(l.balance)}</option>)}
            </select>
          </Field>
          <Field label="Amount received (₱)" hint={selectedLoan ? `Suggested amortization: ${peso(selectedLoan.amortization)}` : undefined}>
            <input className="field-input num" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={selectedLoan ? String(selectedLoan.amortization) : '0.00'} />
          </Field>
          <Field label="Payment method"><select className="field-input"><option>Cash</option><option>Check</option><option>Bank transfer</option></select></Field>
          <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[10px] text-amber-800">DEMO: no real money is received. Interest is allocated before principal.</p>
        </div>
      </Modal>

      <Modal open={!!journal} onClose={() => setJournal(null)} title={journal ? `Journal entry ${journal.id}` : 'Journal entry'} description={journal ? `${journal.source} · ${journal.sourceRef}` : undefined} size="md" footer={<Button onClick={() => setJournal(null)}>Close</Button>}>
        {journal && (
          <div>
            <p className="mb-2 text-[11.5px] text-slate-600">{journal.description}</p>
            <table className="w-full text-left text-[11px]">
              <thead><tr className="border-b border-slate-200 text-[9px] uppercase tracking-wide text-slate-400"><th className="py-1.5">Account</th><th className="py-1.5">Title</th><th className="py-1.5 text-right">Debit</th><th className="py-1.5 text-right">Credit</th></tr></thead>
              <tbody>
                {journal.lines.map((l, i) => (
                  <tr key={i} className="border-b border-slate-100"><td className="py-1.5 font-mono text-[10px] text-slate-500">{l.account}</td><td className="py-1.5 text-slate-600">{l.name}</td><td className="num py-1.5 text-right">{l.debit ? peso(l.debit) : ''}</td><td className="num py-1.5 text-right">{l.credit ? peso(l.credit) : ''}</td></tr>
                ))}
                <tr className="border-y border-slate-300 font-semibold"><td className="py-1.5" colSpan={2}>TOTAL</td><td className="num py-1.5 text-right">{peso(journal.lines.reduce((s, l) => s + l.debit, 0))}</td><td className="num py-1.5 text-right">{peso(journal.lines.reduce((s, l) => s + l.credit, 0))}</td></tr>
              </tbody>
            </table>
            <p className="mt-2 text-[9px] text-slate-400">Posted {journal.createdAt.replace('T', ' ')} · source reference {journal.sourceRef} · idempotent posting.</p>
          </div>
        )}
      </Modal>
    </div>
  )
}
