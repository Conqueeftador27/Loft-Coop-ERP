import { ArrowUpRight, Database, Plus, TrendingUp, Wallet } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DataTable } from '../components/DataTable'
import { PageHeader } from '../components/ModulePage'
import { Badge, Button, Field, KpiCard, Modal, useToast } from '../components/ui'
import { LOANS, LOAN_PRODUCTS } from '../data/demo'
import { peso, shortDate } from '../lib/format'
import { useDemo } from '../store/demoStore'

export function LoanApplications() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const navigate = useNavigate()
  const [newOpen, setNewOpen] = useState(false)
  const [memberId, setMemberId] = useState(state.members[0]?.id ?? '')
  const [product, setProduct] = useState('Regular Loan')
  const [amount, setAmount] = useState('50000')
  const [term, setTerm] = useState('24')
  const [purpose, setPurpose] = useState('')

  const seedIds = new Set(LOANS.map((l) => l.id))
  // Loans created in this demo session (not part of the seeded ERP list) came from the portal
  // unless the loan itself says otherwise.
  const originOf = (l: { id: string; origin?: 'ERP' | 'Member Portal' }) => l.origin ?? (seedIds.has(l.id) ? 'ERP' : 'Member Portal')

  const rows = [...state.loans]
    .sort((a, b) => (a.applied < b.applied ? 1 : -1))
    .map((l) => ({
      id: l.id,
      member: l.member,
      origin: originOf(l),
      product: l.product,
      principal: l.principal,
      applied: l.applied,
      branch: l.branch,
      approval: l.approval,
      status: l.status,
      balance: l.balance,
      amortization: l.amortization,
    }))

  const awaiting = state.loans.filter((l) => ['Submitted', 'In Review', 'For Evaluation'].includes(l.status)).length
  const approved = state.loans.filter((l) => l.approval === 'Approved').length
  const rejected = state.loans.filter((l) => l.approval === 'Rejected').length
  const fromPortal = state.loans.filter((l) => originOf(l) === 'Member Portal').length
  const portfolio = state.loans.reduce((s, l) => s + l.balance, 0)

  const submit = () => {
    const m = state.members.find((x) => x.id === memberId)
    const prod = LOAN_PRODUCTS.find((p) => p.name === product) ?? LOAN_PRODUCTS[0]
    const p = Number(amount) || 0
    if (!m || p <= 0 || !purpose.trim()) {
      toast({ tone: 'error', title: 'Complete the application', message: 'Member, amount and purpose are required.' })
      return
    }
    const r = prod.rate / 100 / 12
    const n = Number(term) || 12
    const amort = r === 0 ? p / n : (p * r) / (1 - Math.pow(1 + r, -n))
    dispatch({
      type: 'SUBMIT_LOAN',
      memberId: m.id,
      loan: {
        id: `LN-2025-0${492 + state.loans.length}`,
        member: m.name,
        memberId: m.id,
        product,
        principal: p,
        balance: 0,
        rate: prod.rate,
        term: n,
        amortization: Math.round(amort * 100) / 100,
        applied: '2025-12-19',
        released: null,
        status: 'Submitted',
        approval: 'Pending',
        disbursement: 'Not yet',
        branch: m.branch,
        purpose,
        origin: 'ERP',
      },
    })
    toast({ tone: 'success', title: 'Application created (demo)', message: `${m.name} · ${peso(p)} · ${product}` })
    setNewOpen(false)
    setPurpose('')
  }

  return (
    <div>
      <PageHeader
        title="Loan Applications"
        description="Intake and tracking of loan applications from submission to release. Applications submitted from the Member Portal appear here automatically."
        badge={<Badge tone="positive" dot>Live shared data</Badge>}
        meta={<><span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">Loan Management</span><span>·</span><span>Main Office, San Fernando City</span><span>·</span><span>As of Dec 19, 2025</span></>}
        actions={<Button size="sm" variant="primary" icon={<Plus size={13} />} onClick={() => setNewOpen(true)}>New Application</Button>}
      />

      <div className="mb-4 flex flex-wrap items-start gap-2 rounded-xl border border-brand-100 bg-brand-50/50 px-4 py-2.5 text-[11px] leading-relaxed text-brand-900/80">
        <Database size={13} className="mt-0.5 shrink-0 text-brand-600" />
        <span><b>Centralized data:</b> the Member Portal writes loan applications into the same shared record set used by this screen, and the ERP is authoritative for approval and release.</span>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-5">
        <KpiCard label="Total applications" value={String(state.loans.length)} delta={`${fromPortal} from portal`} hint="All branches" icon={<Wallet size={14} />} tone="default" trend="up" />
        <KpiCard label="Awaiting action" value={String(awaiting)} hint="Evaluation / approval" icon={<TrendingUp size={14} />} tone="warning" />
        <KpiCard label="Approved" value={String(approved)} hint="Including released" icon={<Wallet size={14} />} tone="positive" />
        <KpiCard label="Rejected" value={String(rejected)} hint="Capacity / docs" icon={<Wallet size={14} />} tone="danger" />
        <KpiCard label="Outstanding portfolio" value={peso(portfolio, { compact: true })} hint="Shared loan balances" icon={<Wallet size={14} />} tone="default" />
      </div>

      <div className="grid gap-3 xl:grid-cols-[1fr_300px]">
        <DataTable
          config={{
            columns: [
              { key: 'id', label: 'Application no.', type: 'mono' },
              { key: 'member', label: 'Member', type: 'member' },
              { key: 'origin', label: 'Source', render: (row) => <Badge tone={row.origin === 'Member Portal' ? 'info' : 'neutral'}>{String(row.origin)}</Badge> },
              { key: 'product', label: 'Loan product' },
              { key: 'principal', label: 'Requested', type: 'money', align: 'right' },
              { key: 'applied', label: 'Application date', type: 'date' },
              { key: 'branch', label: 'Branch' },
              { key: 'approval', label: 'Approval', type: 'status' },
              { key: 'status', label: 'Status', type: 'status' },
            ],
            rows,
            hideAdd: true,
            readOnly: true,
            pageSize: 10,
            searchKeys: ['id', 'member', 'product', 'branch'],
            filters: [
              { key: 'branch', label: 'Branch', options: ['Main Office', 'Branch 2 – Bauang', 'Branch 3 – Agoo'] },
              { key: 'status', label: 'Status', options: ['Submitted', 'In Review', 'For Evaluation', 'Released', 'Past Due', 'Delinquent', 'Fully Paid', 'Rejected'] },
              { key: 'product', label: 'Product', options: LOAN_PRODUCTS.map((p) => p.name) },
              { key: 'origin', label: 'Source', options: ['ERP', 'Member Portal'] },
            ],
            rowLink: { label: 'Open loan details', to: (row) => `/loans/applications/${row.id}` },
            exportName: 'loan-applications',
          }}
        />
        <div className="space-y-3">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[12px] font-semibold text-slate-800">From the Member Portal</h3>
              <Badge tone="info">{fromPortal}</Badge>
            </div>
            <p className="text-[9.5px] text-slate-400">Submitted by members, awaiting ERP action</p>
            <div className="mt-2 space-y-1.5">
              {state.loans.filter((l) => originOf(l) === 'Member Portal').map((l) => (
                <button key={l.id} onClick={() => navigate(`/loans/applications/${l.id}`)} className="block w-full rounded-lg border border-slate-100 p-2 text-left transition hover:border-brand-200 hover:bg-brand-50/30">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[10.5px] font-medium text-slate-700">{l.member}</span>
                    <Badge tone={l.status === 'Submitted' ? 'warning' : 'positive'}>{l.status}</Badge>
                  </div>
                  <p className="text-[9px] text-slate-400">{l.id} · {peso(l.principal)} · {shortDate(l.applied)}</p>
                </button>
              ))}
              {fromPortal === 0 && (
                <div className="rounded-lg border border-dashed border-slate-200 px-2.5 py-4 text-center text-[10px] text-slate-400">
                  No portal submissions yet.
                  <button onClick={() => navigate('/member-portal/loans')} className="mt-1 flex w-full items-center justify-center gap-1 font-medium text-brand-600 hover:underline">Open Member Portal <ArrowUpRight size={10} /></button>
                </div>
              )}
            </div>
          </div>
          <div className="card p-4">
            <h3 className="text-[12px] font-semibold text-slate-800">Workflow</h3>
            {['Submitted', 'Credit investigation', 'Evaluation', 'Approval', 'Disbursement'].map((s, i) => (
              <div key={s} className="flex items-center gap-2 border-b border-slate-50 py-1.5 text-[10.5px] last:border-0">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-slate-100 text-[8px] font-bold text-slate-500">{i + 1}</span>
                <span className="text-slate-500">{s}</span>
              </div>
            ))}
            <p className="mt-1.5 text-[9px] text-slate-400">Portal applications enter at step 1 and follow the same credit process.</p>
          </div>
          <div className="card p-4">
            <h3 className="text-[12px] font-semibold text-slate-800">Latest sync</h3>
            <p className="mt-1 text-[10px] font-medium text-slate-600">{state.syncLogs[0]?.event}</p>
            <p className="text-[9px] text-slate-400">{state.syncLogs[0]?.source} → {state.syncLogs[0]?.target}</p>
            <button onClick={() => navigate('/admin/connected-apps')} className="mt-1.5 text-[10px] font-medium text-brand-600 hover:underline">Connected Applications →</button>
          </div>
        </div>
      </div>

      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="New loan application"
        description="Created by an ERP officer. The Member Portal form uses the same shared records."
        size="md"
        footer={<><Button onClick={() => setNewOpen(false)}>Cancel</Button><Button variant="primary" onClick={submit}>Submit application</Button></>}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Member" required>
            <select className="field-input" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
              {state.members.slice(0, 10).map((m) => <option key={m.id} value={m.id}>{m.memberNo} · {m.name}</option>)}
            </select>
          </Field>
          <Field label="Loan product" required>
            <select className="field-input" value={product} onChange={(e) => setProduct(e.target.value)}>
              {LOAN_PRODUCTS.filter((p) => p.status === 'Active').map((p) => <option key={p.code}>{p.name}</option>)}
            </select>
          </Field>
          <Field label="Amount (₱)" required><input className="field-input num" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
          <Field label="Term (months)"><select className="field-input" value={term} onChange={(e) => setTerm(e.target.value)}>{[6, 12, 18, 24, 36].map((t) => <option key={t}>{t}</option>)}</select></Field>
          <div className="sm:col-span-2"><Field label="Purpose of loan" required><input className="field-input" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g. Working capital" /></Field></div>
        </div>
      </Modal>
    </div>
  )
}
