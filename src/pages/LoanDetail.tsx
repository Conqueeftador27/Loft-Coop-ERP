import {
  ArrowLeft,
  Banknote,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FileText,
  HandCoins,
  Printer,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  UserRound,
  Wallet,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Avatar, Badge, Button, ConfirmDialog, Field, InfoRow, Modal, Progress, Tabs, useToast } from '../components/ui'
import { PageHeader } from '../components/ModulePage'
import { APPROVALS, COOP } from '../data/demo'
import { useDemo } from '../store/demoStore'
import { peso, shortDate } from '../lib/format'

const addMonths = (iso: string, months: number) => {
  const d = new Date(`${iso}T00:00:00`)
  d.setMonth(d.getMonth() + months)
  return d.toISOString().slice(0, 10)
}

export function LoanDetail() {
  const { id } = useParams()
  const toast = useToast()
  const { state, dispatch } = useDemo()
  const loan = state.loans.find((l) => l.id === id) ?? state.loans[0]
  const member = state.members.find((m) => m.id === loan.memberId) ?? state.members[0]
  const [decision, setDecision] = useState<'approve' | 'reject' | null>(null)
  const [payOpen, setPayOpen] = useState(false)
  const [paid, setPaid] = useState(false)
  const [printOpen, setPrintOpen] = useState(false)
  const [amount, setAmount] = useState(String(loan.amortization))

  const schedule = useMemo(() => {
    const r = loan.rate / 100 / 12
    const n = loan.term
    const amort = r === 0 ? loan.principal / n : (loan.principal * r) / (1 - Math.pow(1 + r, -n))
    let balance = loan.principal
    const rows = []
    for (let i = 1; i <= Math.min(n, 36); i++) {
      const interest = balance * r
      const principalPart = amort - interest
      balance = Math.max(0, balance - principalPart)
      rows.push({
        no: i,
        due: addMonths(loan.released ?? loan.applied, i),
        amort,
        interest,
        principal: principalPart,
        balance,
        status: loan.status === 'Fully Paid' ? 'Paid' : i === 1 ? 'Paid' : i === 2 ? 'Due' : 'Upcoming',
      })
    }
    return rows
  }, [loan])

  const steps = [
    { label: 'Application submitted', done: true },
    { label: 'Credit investigation', done: true },
    { label: 'Evaluation', done: true },
    { label: 'Approval', done: loan.approval === 'Approved' },
    { label: 'Disbursement', done: loan.disbursement === 'Disbursed' },
  ]

  const payments = [
    { or: 'OR-448201', date: '2025-12-05', amount: loan.amortization, applied: 'Amortization #1', balance: loan.balance },
    { or: 'OR-447890', date: '2025-11-05', amount: loan.amortization, applied: 'Amortization #1', balance: loan.balance + loan.amortization },
  ]

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Link to="/loans/applications" className="inline-flex items-center gap-1 text-[11.5px] font-medium text-slate-500 hover:text-brand-600">
          <ArrowLeft size={13} /> Back to Loan Applications
        </Link>
        <div className="flex flex-wrap gap-1.5">
          {loan.approval !== 'Approved' && <Button size="sm" variant="danger" icon={<ThumbsDown size={13} />} onClick={() => setDecision('reject')}>Reject</Button>}
          {loan.approval !== 'Approved' && <Button size="sm" variant="success" icon={<ThumbsUp size={13} />} onClick={() => setDecision('approve')}>Approve Loan</Button>}
          {loan.approval === 'Approved' && !loan.released && <Button size="sm" variant="success" icon={<CheckCircle2 size={13} />} onClick={() => { dispatch({ type: 'DISBURSE_LOAN', loanId: loan.id }); toast({ tone: 'success', title: 'Loan disbursed (demo)', message: 'Journal entry posted and member notified.' }) }}>Disburse Loan</Button>}
          <Button size="sm" variant="primary" icon={<Wallet size={13} />} onClick={() => { setPaid(false); setPayOpen(true) }}>Process Payment</Button>
          <Button size="sm" icon={<Printer size={13} />} onClick={() => setPrintOpen(true)}>Print</Button>
        </div>
      </div>

      <div className="card mb-4 overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100"><HandCoins size={19} /></span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[17px] font-semibold text-slate-900">{loan.product}</h1>
                <Badge>{loan.status}</Badge>
                <Badge tone={loan.approval === 'Approved' ? 'positive' : loan.approval === 'Rejected' ? 'danger' : 'warning'}>{loan.approval}</Badge>
              </div>
              <p className="mt-0.5 font-mono text-[11px] text-slate-400">{loan.id} · Applied {shortDate(loan.applied)} {loan.released ? `· Released ${shortDate(loan.released)}` : '· Not yet released'}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
            {[['Principal', peso(loan.principal)], ['Outstanding', peso(loan.balance)], ['Interest', `${loan.rate}% p.a.`], ['Term', `${loan.term} months`]].map(([a, b]) => (
              <div key={a}><p className="text-[9.5px] uppercase tracking-wide text-slate-400">{a}</p><p className="num text-[13px] font-semibold text-slate-800">{b}</p></div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-0 overflow-x-auto px-5 py-3">
          {steps.map((s, i) => (
            <div key={s.label} className="flex items-center">
              <div className="flex items-center gap-1.5">
                <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold ${s.done ? 'bg-emerald-500 text-white' : i === steps.findIndex((x) => !x.done) ? 'bg-amber-400 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  {s.done ? <Check size={11} /> : i + 1}
                </span>
                <span className={`whitespace-nowrap text-[10.5px] ${s.done ? 'font-medium text-slate-700' : 'text-slate-400'}`}>{s.label}</span>
              </div>
              {i < steps.length - 1 && <span className={`mx-2 h-px w-6 sm:w-10 ${s.done ? 'bg-emerald-300' : 'bg-slate-200'}`} />}
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="card px-4 pt-1">
          <Tabs
            tabs={[
              {
                id: 'overview',
                label: 'Overview',
                content: (
                  <div className="grid gap-4 pb-4 md:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 p-4">
                      <h3 className="mb-1 text-[12px] font-semibold text-slate-800">Loan details</h3>
                      <InfoRow label="Application no." value={loan.id} mono />
                      <InfoRow label="Loan product" value={loan.product} />
                      <InfoRow label="Principal amount" value={peso(loan.principal)} />
                      <InfoRow label="Interest rate" value={`${loan.rate}% per annum`} />
                      <InfoRow label="Loan term" value={`${loan.term} months`} />
                      <InfoRow label="Monthly amortization" value={peso(loan.amortization)} />
                      <InfoRow label="Purpose" value={loan.purpose} />
                      <InfoRow label="Branch" value={loan.branch} />
                    </div>
                    <div className="space-y-3">
                      <div className="rounded-lg border border-slate-200 p-4">
                        <h3 className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-slate-800"><UserRound size={13} className="text-brand-600" /> Borrower</h3>
                        <div className="flex items-center gap-2.5">
                          <Avatar name={member.name} size="lg" />
                          <div>
                            <Link to={`/membership/members/${member.id}`} className="text-[12.5px] font-semibold text-slate-800 hover:text-brand-600">{member.name}</Link>
                            <p className="font-mono text-[10px] text-slate-400">{member.id} · {member.branch}</p>
                            <p className="text-[10.5px] text-slate-500">{member.phone}</p>
                          </div>
                        </div>
                        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-2.5">
                          {[['Share capital', member.shareCapital], ['Savings', member.savings], ['Other loans', member.loans]].map(([a, b]) => (
                            <div key={a as string}><p className="text-[8.5px] uppercase tracking-wide text-slate-400">{a}</p><p className="num text-[11px] font-semibold text-slate-700">{peso(b as number)}</p></div>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-200 p-4">
                        <h3 className="mb-1 text-[12px] font-semibold text-slate-800">Collateral & security</h3>
                        <InfoRow label="Security" value={loan.product === 'Regular Loan' ? 'Salary assignment + co-maker' : 'Payroll deduction'} />
                        <InfoRow label="Co-maker" value="Ramon D. Dela Cruz" />
                        <InfoRow label="Appraised value" value={peso(loan.principal * 1.6)} />
                        <InfoRow label="LTV ratio" value="62.5%" />
                      </div>
                    </div>
                  </div>
                ),
              },
              {
                id: 'evaluation',
                label: 'Evaluation',
                content: (
                  <div className="grid gap-4 pb-4 md:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 p-4">
                      <h3 className="mb-2 text-[12px] font-semibold text-slate-800">Credit assessment</h3>
                      <div className="mb-3 flex items-center gap-3">
                        <div className="flex h-14 w-14 flex-col items-center justify-center rounded-full border-4 border-emerald-500 text-emerald-600">
                          <span className="text-[17px] font-bold leading-none">84</span>
                          <span className="text-[7px] uppercase tracking-wide">Score</span>
                        </div>
                        <div>
                          <p className="text-[12px] font-semibold text-slate-800">Low risk · Recommended</p>
                          <p className="text-[10.5px] text-slate-500">Passing score is 70. Capacity is strong and payment record is clean.</p>
                        </div>
                      </div>
                      {[['Debt-to-income ratio', '31.4%', 'Pass'], ['Credit history', 'Clean · 0 past due', 'Pass'], ['Capacity to pay', '₱6,643 / month', 'Pass'], ['Collateral coverage', '160% of loan', 'Pass'], ['Character references', '2 verified', 'Pass']].map(([a, b, c]) => (
                        <div key={a} className="flex items-center justify-between border-b border-slate-100 py-1.5 text-[11.5px] last:border-0">
                          <span className="text-slate-500">{a}</span>
                          <span className="flex items-center gap-2 font-medium text-slate-700">{b}<Badge tone="positive">{c}</Badge></span>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-3">
                      <div className="rounded-lg border border-slate-200 p-4">
                        <h3 className="mb-2 text-[12px] font-semibold text-slate-800">Approval trail</h3>
                        {[{ who: 'Loan Officer', name: 'Jocelyn R. Fernandez', when: '2025-12-01', state: 'Recommended' }, { who: 'Credit Committee', name: 'Lourdes T. Bacani, Juan P. Santos', when: '2025-12-03', state: loan.approval === 'Approved' ? 'Approved' : 'Pending' }, { who: 'General Manager', name: 'Rebecca V. Tolentino', when: loan.approval === 'Approved' ? '2025-12-04' : '—', state: loan.approval === 'Approved' ? 'Approved' : 'Waiting' }].map((t) => (
                          <div key={t.who} className="flex items-start gap-2 border-b border-slate-100 py-2 last:border-0">
                            <span className={`mt-0.5 h-2 w-2 rounded-full ${t.state === 'Approved' ? 'bg-emerald-500' : t.state === 'Recommended' ? 'bg-sky-500' : 'bg-amber-400'}`} />
                            <div className="flex-1">
                              <p className="text-[11.5px] font-medium text-slate-700">{t.who}</p>
                              <p className="text-[10px] text-slate-400">{t.name} · {t.when}</p>
                            </div>
                            <Badge tone={t.state === 'Approved' ? 'positive' : t.state === 'Recommended' ? 'info' : 'warning'}>{t.state}</Badge>
                          </div>
                        ))}
                      </div>
                      <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3 text-[11px] leading-relaxed text-amber-900">
                        <p className="flex items-center gap-1 font-semibold"><ShieldCheck size={12} /> Simulation note</p>
                        Approving here only updates this demo session. No notification is sent and no ledger entry is posted.
                      </div>
                    </div>
                  </div>
                ),
              },
              {
                id: 'amortization',
                label: 'Amortization Schedule',
                content: (
                  <div className="pb-4">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11.5px] text-slate-500">Equal monthly amortization · {loan.rate}% p.a. · {loan.term} months · first {Math.min(loan.term, 36)} rows shown</p>
                      <Button size="xs" icon={<Printer size={11} />} onClick={() => setPrintOpen(true)}>Print schedule</Button>
                    </div>
                    <div className="max-h-[440px] overflow-auto rounded-lg border border-slate-200">
                      <table className="w-full text-left text-[11.5px]">
                        <thead className="table-head sticky top-0"><tr><th className="px-3 py-1.5">#</th><th className="px-3 py-1.5">Due date</th><th className="px-3 py-1.5 text-right">Amortization</th><th className="px-3 py-1.5 text-right">Interest</th><th className="px-3 py-1.5 text-right">Principal</th><th className="px-3 py-1.5 text-right">Balance</th><th className="px-3 py-1.5">Status</th></tr></thead>
                        <tbody className="divide-y divide-slate-100">
                          {schedule.map((r) => (
                            <tr key={r.no} className={r.status === 'Due' ? 'bg-amber-50/50' : r.status === 'Paid' ? 'bg-emerald-50/30' : ''}>
                              <td className="px-3 py-1.5 text-slate-400">{r.no}</td><td className="px-3 py-1.5">{shortDate(r.due)}</td>
                              <td className="num px-3 py-1.5 text-right">{peso(r.amort)}</td><td className="num px-3 py-1.5 text-right text-slate-500">{peso(r.interest)}</td>
                              <td className="num px-3 py-1.5 text-right">{peso(r.principal)}</td><td className="num px-3 py-1.5 text-right font-medium">{peso(r.balance)}</td>
                              <td className="px-3 py-1.5"><Badge>{r.status}</Badge></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ),
              },
              {
                id: 'payments',
                label: 'Payments',
                content: (
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left text-[11.5px]">
                      <thead className="table-head"><tr><th className="px-3 py-1.5">OR number</th><th className="px-3 py-1.5">Date</th><th className="px-3 py-1.5">Applied to</th><th className="px-3 py-1.5 text-right">Amount</th><th className="px-3 py-1.5 text-right">Balance after</th><th className="px-3 py-1.5">Status</th></tr></thead>
                      <tbody className="divide-y divide-slate-100">
                        {payments.map((p) => (
                          <tr key={p.or}><td className="px-3 py-2 font-mono text-[10.5px]">{p.or}</td><td className="px-3 py-2 text-slate-500">{shortDate(p.date)}</td><td className="px-3 py-2">{p.applied}</td><td className="num px-3 py-2 text-right">{peso(p.amount)}</td><td className="num px-3 py-2 text-right">{peso(p.balance)}</td><td className="px-3 py-2"><Badge tone="positive">Posted</Badge></td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ),
              },
              {
                id: 'documents',
                label: 'Documents',
                content: (
                  <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                    {['Loan application form (signed)', 'Credit investigation report', 'Promissory note', 'Disclosure statement', 'Amortization schedule'].map((d, i) => (
                      <div key={d} className="flex items-center gap-3 px-3.5 py-2.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded bg-slate-50 text-slate-400 ring-1 ring-inset ring-slate-200"><FileText size={13} /></span>
                        <div className="flex-1"><p className="text-[11.5px] font-medium text-slate-700">{d}</p><p className="text-[9.5px] text-slate-400">PDF · 0.{i + 2} MB · Uploaded {shortDate('2025-11-05')}</p></div>
                        <Badge tone="positive">Verified</Badge>
                        <Button size="xs" onClick={() => toast({ tone: 'info', title: 'Document preview', message: 'PDF preview is simulated.' })}>View</Button>
                      </div>
                    ))}
                  </div>
                ),
              },
              {
                id: 'statement',
                label: 'Statement',
                content: (
                  <div className="pb-4">
                    <div className="rounded-lg border border-slate-300 p-5 font-sans text-[11px]">
                      <div className="flex items-start justify-between border-b-2 border-navy-900 pb-2">
                        <div><p className="text-[11px] font-bold text-navy-900">{COOP.name}</p><p className="text-[8.5px] text-slate-500">{COOP.address}</p></div>
                        <div className="text-right"><p className="text-[10px] font-bold uppercase tracking-wide">Loan Statement (Demo)</p><p className="text-[8.5px] text-slate-500">As of Dec 31, 2025</p></div>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-0.5 text-[10px]">
                        <p><span className="text-slate-500">Member:</span> {member.name}</p>
                        <p><span className="text-slate-500">Loan account:</span> {loan.id}</p>
                        <p><span className="text-slate-500">Product:</span> {loan.product}</p>
                        <p><span className="text-slate-500">Interest rate:</span> {loan.rate}% p.a.</p>
                      </div>
                      <table className="mt-3 w-full border-collapse text-[10px]">
                        <thead><tr className="border-y border-slate-300 text-[8.5px] uppercase text-slate-500"><th className="py-1 text-left">Particulars</th><th className="py-1 text-right">Amount</th></tr></thead>
                        <tbody>
                          {[['Original principal', peso(loan.principal)], ['Total payments received', peso(loan.principal - loan.balance)], ['Outstanding principal', peso(loan.balance)], ['Interest accrued (estimate)', peso(loan.balance * (loan.rate / 100) * 0.2)], ['Total amount due', peso(loan.balance * 1.02)]].map(([a, b]) => (
                            <tr key={a} className="border-b border-slate-100"><td className="py-1 text-slate-600">{a}</td><td className="num py-1 text-right font-medium text-slate-800">{b}</td></tr>
                          ))}
                        </tbody>
                      </table>
                      <p className="mt-3 text-[8px] text-slate-400">This is a demo statement and is not an official accounting document. For questions, contact {COOP.email}.</p>
                      <div className="mt-5 grid grid-cols-2 gap-8 text-[9px]">
                        <div className="border-t border-slate-400 pt-1 text-center text-slate-600">Loan Officer</div>
                        <div className="border-t border-slate-400 pt-1 text-center text-slate-600">Borrower acknowledgement</div>
                      </div>
                    </div>
                    <div className="mt-2 flex justify-end"><Button size="sm" icon={<Printer size={13} />} onClick={() => setPrintOpen(true)}>Print statement</Button></div>
                  </div>
                ),
              },
            ]}
          />
        </div>

        <div className="space-y-3">
          <div className="card p-4">
            <h3 className="text-[12px] font-semibold text-slate-800">Loan summary</h3>
            <div className="mt-2">
              <div className="mb-1 flex justify-between text-[10.5px] text-slate-500"><span>Repayment progress</span><span>{Math.round(((loan.principal - loan.balance) / loan.principal) * 100)}%</span></div>
              <Progress value={((loan.principal - loan.balance) / loan.principal) * 100} />
              <div className="mt-3 space-y-2">
                <InfoRow label="Monthly amortization" value={peso(loan.amortization)} />
                <InfoRow label="Next due date" value={shortDate(addMonths(loan.released ?? loan.applied, 2))} />
                <InfoRow label="Payments made" value="2 of 36" />
                <InfoRow label="Remaining term" value={`${loan.term - 2} months`} />
              </div>
            </div>
          </div>
          <div className="card p-4">
            <h3 className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-800"><Clock3 size={12} className="text-amber-500" /> Next actions</h3>
            <ul className="mt-2 space-y-2 text-[11px] text-slate-600">
              <li className="flex gap-2"><span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-400" /> Pay amortization #2 by {shortDate(addMonths(loan.released ?? loan.applied, 2))}</li>
              <li className="flex gap-2"><span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-400" /> Upload updated proof of income</li>
              <li className="flex gap-2"><span className="mt-1 h-1.5 w-1.5 rounded-full bg-slate-300" /> Annual credit review on {shortDate('2026-11-10')}</li>
            </ul>
          </div>
          <div className="card p-4">
            <h3 className="text-[12px] font-semibold text-slate-800">Assigned officers</h3>
            {[['Loan Officer', 'Jocelyn R. Fernandez'], ['Credit Committee', 'Lourdes T. Bacani'], ['Branch', loan.branch]].map(([a, b]) => (
              <div key={a} className="mt-1.5 flex items-center gap-2">
                <Avatar name={b} size="xs" />
                <div><p className="text-[10px] uppercase tracking-wide text-slate-400">{a}</p><p className="text-[11px] font-medium text-slate-700">{b}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={decision !== null}
        onClose={() => setDecision(null)}
        onConfirm={() => {
          dispatch({ type: 'APPROVE_LOAN', loanId: loan.id, decision: decision === 'approve' ? 'Approved' : 'Rejected', approver: 'Rebecca V. Tolentino' })
          toast({ tone: decision === 'approve' ? 'success' : 'warning', title: decision === 'approve' ? 'Loan approved (demo)' : 'Loan rejected (demo)', message: 'Decision recorded in the shared demo records.' })
        }}
        title={decision === 'approve' ? 'Approve this loan?' : 'Reject this loan?'}
        tone={decision === 'approve' ? 'success' : 'danger'}
        confirmLabel={decision === 'approve' ? 'Approve loan' : 'Reject loan'}
        message={
          <div className="space-y-2">
            <p>{decision === 'approve' ? 'The loan will move to disbursement after approval.' : 'The borrower will be notified with the reason for rejection.'}</p>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11.5px]">
              <p className="flex justify-between"><span className="text-slate-500">Loan</span><span className="font-mono">{loan.id}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Borrower</span><span className="font-medium">{member.name}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Amount</span><span className="num font-medium">{peso(loan.principal)}</span></p>
            </div>
            <Field label="Remarks (optional)"><textarea rows={2} className="field-input resize-none" placeholder="Add a note for the borrower file…" /></Field>
            <p className="text-[10px] text-slate-400">Simulated workflow action · no notification is actually sent.</p>
          </div>
        }
      />

      <Modal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        title={paid ? 'Payment receipt' : 'Process loan payment'}
        description={paid ? 'Demo receipt · no funds moved' : `${loan.id} · ${member.name}`}
        size="sm"
        footer={paid ? <Button variant="primary" onClick={() => setPayOpen(false)}>Done</Button> : <><Button onClick={() => setPayOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => { dispatch({ type: 'PAY_LOAN', memberId: loan.memberId, loanId: loan.id, amount: Number(amount) || 0, orNo: `OR-${449300 + state.ledger.length}`, method: 'Cash' }); setPaid(true); toast({ tone: 'success', title: 'Payment posted (demo)', message: 'Journal entry created and member notified.' }) }}>Post payment</Button></>}
      >
        {!paid ? (
          <div className="space-y-3">
            <Field label="Amount (₱)"><input className="field-input num" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Payment method"><select className="field-input"><option>Cash</option><option>Check</option><option>Bank transfer</option><option>GCash (demo)</option></select></Field>
              <Field label="Payment type"><select className="field-input"><option>Regular amortization</option><option>Advance payment</option><option>Penalty only</option></select></Field>
            </div>
            <Field label="Reference / remarks"><input className="field-input" placeholder="Optional" /></Field>
            <div className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-500">Outstanding balance: <span className="num font-semibold text-slate-700">{peso(loan.balance)}</span> · After payment: <span className="num font-semibold text-slate-700">{peso(Math.max(0, loan.balance - Number(amount)))}</span></div>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-300 p-4 font-mono text-[11px] leading-relaxed text-slate-700">
            <div className="text-center"><p className="font-sans text-[12px] font-bold">{COOP.name}</p><p className="text-[9px] text-slate-500">{COOP.location}</p><p className="mt-1 text-[10px] font-semibold tracking-widest">OFFICIAL RECEIPT (DEMO)</p></div>
            <div className="my-2 border-t border-dashed border-slate-300" />
            <p>OR No.: OR-448206</p><p>Date: {shortDate('2025-12-19')}</p><p>Received from: {member.name}</p><p>For: Loan amortization · {loan.id}</p>
            <p className="mt-1 text-[13px] font-bold">Amount: {peso(Number(amount) || 0)}</p>
            <div className="my-2 border-t border-dashed border-slate-300" />
            <p className="text-[9px]">Received by: Marlon T. Cabrera · Cashier</p>
            <p className="mt-2 text-center text-[8px] text-slate-400">DEMO RECEIPT · NOT VALID FOR TAX PURPOSES</p>
          </div>
        )}
      </Modal>

      <Modal open={printOpen} onClose={() => setPrintOpen(false)} title="Print preview" description="Amortization schedule · demo" size="lg" footer={<><Button onClick={() => setPrintOpen(false)}>Close</Button><Button variant="primary" icon={<Printer size={13} />} onClick={() => { toast({ tone: 'success', title: 'Sent to print (demo)' }); setPrintOpen(false) }}>Print</Button></>}>
        <div className="print-area rounded border border-slate-200 p-6">
          <div className="flex items-start justify-between border-b-2 border-navy-900 pb-2">
            <div><p className="text-[11px] font-bold text-navy-900">{COOP.name}</p><p className="text-[8.5px] text-slate-500">{COOP.address}</p></div>
            <div className="text-right"><p className="text-[10px] font-bold uppercase">Amortization Schedule</p><p className="text-[8.5px] text-slate-500">{loan.id} · {member.name}</p></div>
          </div>
          <table className="mt-2 w-full border-collapse text-[9px]">
            <thead><tr className="border-b border-slate-300 text-[8px] uppercase text-slate-500"><th className="py-1 text-left">#</th><th className="py-1 text-left">Due date</th><th className="py-1 text-right">Amortization</th><th className="py-1 text-right">Interest</th><th className="py-1 text-right">Principal</th><th className="py-1 text-right">Balance</th></tr></thead>
            <tbody>{schedule.slice(0, 12).map((r) => (<tr key={r.no} className="border-b border-slate-100"><td className="py-0.5">{r.no}</td><td className="py-0.5">{shortDate(r.due)}</td><td className="py-0.5 text-right">{peso(r.amort)}</td><td className="py-0.5 text-right">{peso(r.interest)}</td><td className="py-0.5 text-right">{peso(r.principal)}</td><td className="py-0.5 text-right">{peso(r.balance)}</td></tr>))}</tbody>
          </table>
          <p className="mt-2 text-[8px] text-slate-400">First 12 rows shown · Demo document · not an official accounting record.</p>
        </div>
      </Modal>
    </div>
  )
}

/* ------------------------------ Approval Queue ------------------------------ */

type QueueItem = (typeof APPROVALS)[number] & { details: string; steps: string[] }

const QUEUE: QueueItem[] = APPROVALS.map((a, i) => ({
  ...a,
  details: ['Borrower capacity verified · CI cleared · Collateral sufficient', 'Member has sufficient savings balance · KYC complete', 'Three quotations attached · Budget available', 'Member inactive · Refund computed from share balance', 'Restructuring due to verified hardship · Credit committee review'][i % 5],
  steps: ['Requested', 'Reviewed', 'For approval'],
}))

export function ApprovalQueue() {
  const toast = useToast()
  const [items, setItems] = useState(QUEUE)
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState<QueueItem | null>(null)
  const [decision, setDecision] = useState<'approve' | 'reject' | null>(null)

  const types = ['All', ...Array.from(new Set(QUEUE.map((q) => q.type)))]
  const shown = items.filter((i) => filter === 'All' || i.type === filter)
  const totalValue = items.reduce((s, i) => s + i.amount, 0)

  return (
    <div>
      <PageHeader
        title="Approval Queue"
        description="Central workflow inbox for loans, withdrawals, purchase orders and share redemptions. Decisions are simulated in this demo."
        actions={<><Button size="sm" icon={<ClipboardCheck size={13} />} onClick={() => toast({ tone: 'info', title: 'Workflow matrix', message: 'Open System Administration → Approval Workflows to view the configured steps.' })}>Workflow setup</Button></>}
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {[{ label: 'Pending requests', value: String(items.length), hint: 'All types' }, { label: 'Total value', value: peso(totalValue, { compact: true }), hint: 'Awaiting decision' }, { label: 'Oldest request', value: '6 days', hint: 'AP-1038 · restructuring' }, { label: 'Decided today', value: '3', hint: '2 approved · 1 rejected' }].map((k) => (
          <div key={k.label} className="card p-3.5"><p className="text-[10.5px] text-slate-500">{k.label}</p><p className="num mt-1 text-[18px] font-semibold text-slate-900">{k.value}</p><p className="text-[10px] text-slate-400">{k.hint}</p></div>
        ))}
      </div>

      <div className="mb-3 flex gap-1 overflow-x-auto">
        {types.map((t) => (
          <button key={t} onClick={() => setFilter(t)} className={`whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-medium transition ${filter === t ? 'bg-navy-900 text-white' : 'border border-slate-200 bg-white text-slate-500 hover:border-slate-300'}`}>{t}{t === 'All' ? ` (${items.length})` : ''}</button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 size={24} /></div>
          <p className="mt-3 text-[14px] font-semibold text-slate-800">Queue is clear</p>
          <p className="mt-1 max-w-sm text-[12px] text-slate-500">All {filter === 'All' ? '' : `${filter} `}requests have been acted on in this session. New submissions appear here automatically in production.</p>
          <Button className="mt-4" onClick={() => setItems(QUEUE)}>Reset demo queue</Button>
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {shown.map((item) => (
            <div key={item.id} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100"><Banknote size={15} /></span>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-[12px] font-semibold text-slate-800">{item.type}</p>
                      <Badge tone={item.priority === 'High' ? 'danger' : item.priority === 'Normal' ? 'warning' : 'neutral'}>{item.priority}</Badge>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">{item.title}</p>
                  </div>
                </div>
                <span className="font-mono text-[9.5px] text-slate-400">{item.id}</span>
              </div>
              <p className="mt-2.5 rounded-md bg-slate-50 px-2.5 py-1.5 text-[10.5px] leading-relaxed text-slate-500">{item.details}</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-400">
                <span className="flex items-center gap-1"><UserRound size={10.5} /> {item.requester}</span>
                <span className="flex items-center gap-1"><CalendarDays size={10.5} /> {shortDate(item.date)}</span>
                <span className="num font-semibold text-slate-700">{peso(item.amount)}</span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                <div className="flex items-center gap-1">
                  {item.steps.map((s, i) => (
                    <span key={s} className="flex items-center gap-1">
                      <span className={`rounded px-1.5 py-0.5 text-[9px] ${i === 2 ? 'bg-amber-50 font-medium text-amber-700' : 'bg-slate-50 text-slate-400'}`}>{s}</span>
                      {i < 2 && <span className="text-slate-300">›</span>}
                    </span>
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <Button size="xs" variant="danger" icon={<X size={11} />} onClick={() => { setSelected(item); setDecision('reject') }}>Reject</Button>
                  <Button size="xs" variant="success" icon={<Check size={11} />} onClick={() => { setSelected(item); setDecision('approve') }}>Approve</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={selected !== null && decision !== null}
        onClose={() => { setSelected(null); setDecision(null) }}
        onConfirm={() => {
          if (selected) {
            setItems((prev) => prev.filter((x) => x.id !== selected.id))
            toast({ tone: decision === 'approve' ? 'success' : 'warning', title: decision === 'approve' ? 'Request approved (demo)' : 'Request rejected (demo)', message: `${selected.id} · ${selected.type} · ${peso(selected.amount)}` })
          }
        }}
        title={decision === 'approve' ? 'Approve request?' : 'Reject request?'}
        tone={decision === 'approve' ? 'success' : 'danger'}
        confirmLabel={decision === 'approve' ? 'Approve' : 'Reject'}
        message={selected && (
          <div className="space-y-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="flex justify-between"><span className="text-slate-500">Reference</span><span className="font-mono">{selected.id}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Type</span><span className="font-medium">{selected.type}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Request</span><span className="text-right">{selected.title}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Amount</span><span className="num font-medium">{peso(selected.amount)}</span></p>
            </div>
            <Field label="Decision remarks"><textarea rows={2} className="field-input resize-none" placeholder={decision === 'approve' ? 'Approved per credit committee recommendation…' : 'Reason for rejection…'} /></Field>
            <p className="text-[10px] text-slate-400">Simulated action · signed with your demo role.</p>
          </div>
        )}
      />
    </div>
  )
}
