import { Bell, CalendarClock, CheckCircle2, ChevronDown, CreditCard, Download, FileText, HandCoins, Lock, LogOut, Mail, MapPin, Phone, Receipt, Send, ShieldCheck, Smartphone, Wallet } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LOAN_PRODUCTS } from '../../data/demo'
import { peso, shortDate } from '../../lib/format'
import {
  ledgerFor,
  loansFor,
  memberById,
  notificationsFor,
  savingsFor,
  unreadCount,
  useDemo,
} from '../../store/demoStore'
import { Avatar, Badge, Button, Field, Progress, useToast } from '../../components/ui'
import { DocLetterhead, DocModal, MCard, MPageHeader, MStat, MTable } from './MemberApp'

const addMonths = (iso: string, months: number) => {
  const d = new Date(`${iso}T00:00:00`)
  d.setMonth(d.getMonth() + months)
  return d.toISOString().slice(0, 10)
}

const schedule = (principal: number, rate: number, term: number, start: string, paid = 1) => {
  const r = rate / 100 / 12
  const amort = r === 0 ? principal / term : (principal * r) / (1 - Math.pow(1 + r, -term))
  let bal = principal
  return Array.from({ length: Math.min(term, 12) }, (_, i) => {
    const interest = bal * r
    const prin = amort - interest
    bal = Math.max(0, bal - prin)
    return { no: i + 1, due: addMonths(start, i + 1), amort, interest, principal: prin, balance: bal, status: i < paid ? 'Paid' : i === paid ? 'Due' : 'Upcoming' }
  })
}

/* ---------------------------------- loans --------------------------------- */

export function MemberLoans() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const member = memberById(state, state.memberSessionId)!
  const loans = loansFor(state, member)
  const active = loans.filter((l) => l.balance > 0 && !['Submitted', 'Rejected', 'For Evaluation', 'In Review'].includes(l.status))
  const [product, setProduct] = useState('Regular Loan')
  const [amount, setAmount] = useState('100000')
  const [term, setTerm] = useState('36')
  const [purpose, setPurpose] = useState('')
  const [docLoan, setDocLoan] = useState<(typeof loans)[number] | null>(null)

  const selected = LOAN_PRODUCTS.find((p) => p.name === product) ?? LOAN_PRODUCTS[0]
  const r = selected.rate / 100 / 12
  const n = Number(term) || 12
  const p = Number(amount) || 0
  const amort = r === 0 ? p / n : (p * r) / (1 - Math.pow(1 + r, -n))

  const submit = () => {
    if (p < selected.min || p > selected.max) {
      toast({ tone: 'error', title: 'Amount outside product limits', message: `${product} allows ₱${selected.min.toLocaleString()}–₱${selected.max.toLocaleString()}.` })
      return
    }
    if (!purpose.trim()) {
      toast({ tone: 'error', title: 'Purpose required', message: 'Briefly state the purpose of the loan.' })
      return
    }
    dispatch({
      type: 'SUBMIT_LOAN',
      memberId: member.id,
      loan: {
        id: `LN-2025-0${491 + state.loans.length}`,
        member: member.name,
        memberId: member.id,
        product,
        principal: p,
        balance: 0,
        rate: selected.rate,
        term: n,
        amortization: Math.round(amort * 100) / 100,
        applied: '2025-12-19',
        released: null,
        status: 'Submitted',
        approval: 'Pending',
        disbursement: 'Not yet',
        branch: member.branch,
        purpose,
        origin: 'Member Portal',
      },
    })
    toast({ tone: 'success', title: 'Loan application submitted', message: 'You will be notified after credit investigation (demo).' })
    setPurpose('')
  }

  return (
    <div>
      <MPageHeader title="My Loans" subtitle="Active accounts, applications and payment schedules" />
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <MStat label="Outstanding principal" value={peso(active.reduce((s, l) => s + l.balance, 0))} hint="Active loans" icon={<HandCoins size={12} />} tone="bg-amber-50 text-amber-600" />
        <MStat label="Monthly amortization" value={active[0] ? peso(active[0].amortization) : '—'} hint="Next due Dec 20" icon={<CalendarClock size={12} />} tone="bg-sky-50 text-sky-600" />
        <MStat label="Active accounts" value={String(active.length)} hint="Good standing" icon={<CheckCircle2 size={12} />} tone="bg-emerald-50 text-emerald-600" />
        <MStat label="Applications" value={String(loans.filter((l) => ['Submitted', 'For Evaluation', 'In Review'].includes(l.status)).length)} hint="Pending decision" icon={<FileText size={12} />} tone="bg-violet-50 text-violet-600" />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {active.map((l) => (
            <MCard key={l.id} title={l.product} subtitle={`${l.id} · Released ${l.released ? shortDate(l.released) : 'pending'}`} action={<Badge tone={l.status === 'Past Due' ? 'warning' : 'positive'}>{l.status}</Badge>}>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[['Outstanding', peso(l.balance)], ['Principal', peso(l.principal)], ['Monthly', peso(l.amortization)], ['Rate', `${l.rate}% p.a.`]].map(([a, b]) => (
                  <div key={a}><p className="text-[9px] uppercase tracking-wide text-slate-400">{a}</p><p className="num text-[12px] font-semibold text-slate-800">{b}</p></div>
                ))}
              </div>
              <div className="mt-2">
                <div className="mb-1 flex justify-between text-[9px] text-slate-400"><span>Repayment progress</span><span>{Math.round(((l.principal - l.balance) / l.principal) * 100)}%</span></div>
                <Progress value={((l.principal - l.balance) / l.principal) * 100} />
              </div>
              <div className="mt-2 flex gap-1.5">
                <Button size="xs" icon={<FileText size={11} />} onClick={() => setDocLoan(l)}>Statement</Button>
                <Button size="xs" icon={<Receipt size={11} />} onClick={() => toast({ tone: 'info', title: 'Payment schedule', message: 'See the amortization table below (demo).' })}>Schedule</Button>
              </div>
            </MCard>
          ))}

          <MCard title="Amortization schedule" subtitle={active[0] ? `${active[0].id} · first 12 of ${active[0].term} instalments` : 'No active loan'}>
            {active[0] ? (
              <MTable head={['#', 'Due date', '!Amortization', '!Interest', '!Principal', '!Balance', 'Status']}>
                {schedule(active[0].principal, active[0].rate, active[0].term, active[0].released ?? active[0].applied).map((s) => (
                  <tr key={s.no} className={s.status === 'Due' ? 'bg-amber-50/50' : s.status === 'Paid' ? 'bg-emerald-50/40' : ''}>
                    <td className="py-1 pr-3 text-slate-400">{s.no}</td>
                    <td className="py-1 pr-3">{shortDate(s.due)}</td>
                    <td className="num py-1 pr-3 text-right">{peso(s.amort)}</td>
                    <td className="num py-1 pr-3 text-right text-slate-400">{peso(s.interest)}</td>
                    <td className="num py-1 pr-3 text-right">{peso(s.principal)}</td>
                    <td className="num py-1 pr-3 text-right font-medium">{peso(s.balance)}</td>
                    <td className="py-1 pr-3"><Badge>{s.status}</Badge></td>
                  </tr>
                ))}
              </MTable>
            ) : (
              <p className="py-4 text-center text-[10.5px] text-slate-400">You have no active loan.</p>
            )}
          </MCard>

          <MCard title="My loan applications" subtitle="All applications and accounts">
            <MTable head={['Loan', 'Product', '!Requested', 'Applied', 'Approval', 'Status']}>
              {loans.map((l) => (
                <tr key={l.id}>
                  <td className="py-1.5 pr-3 font-mono text-[9.5px] text-slate-500">{l.id}</td>
                  <td className="py-1.5 pr-3 text-slate-600">{l.product}</td>
                  <td className="num py-1.5 pr-3 text-right">{peso(l.principal)}</td>
                  <td className="py-1.5 pr-3 text-slate-400">{shortDate(l.applied)}</td>
                  <td className="py-1.5 pr-3"><Badge>{l.approval}</Badge></td>
                  <td className="py-1.5 pr-3"><Badge>{l.status}</Badge></td>
                </tr>
              ))}
            </MTable>
          </MCard>
        </div>

        <div className="space-y-3">
          <MCard title="Apply for a loan" subtitle="Submitted to the ERP loan workflow">
            <div className="space-y-2.5">
              <Field label="Loan product"><select className="field-input" value={product} onChange={(e) => setProduct(e.target.value)}>{LOAN_PRODUCTS.filter((l) => l.status === 'Active').map((l) => <option key={l.code}>{l.name}</option>)}</select></Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Amount (₱)"><input className="field-input num" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
                <Field label="Term (months)"><select className="field-input" value={term} onChange={(e) => setTerm(e.target.value)}>{[6, 12, 18, 24, 36].map((t) => <option key={t}>{t}</option>)}</select></Field>
              </div>
              <Field label="Purpose"><input className="field-input" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g. Home repair" /></Field>
              <div className="rounded-lg bg-brand-50/60 px-2.5 py-2">
                <p className="text-[9px] uppercase tracking-wide text-brand-700/70">Estimated monthly amortization</p>
                <p className="num text-[18px] font-semibold text-brand-900">{peso(amort)}</p>
                <p className="text-[8.5px] text-brand-700/60">{selected.rate}% p.a. · {term} months · indicative only</p>
              </div>
              <Button variant="primary" className="w-full" icon={<Send size={12} />} onClick={submit}>Submit application</Button>
              <p className="text-center text-[8.5px] text-slate-400">Subject to credit investigation and approval · demo</p>
            </div>
          </MCard>
          <MCard title="Loan products" subtitle="Available to members">
            {LOAN_PRODUCTS.filter((l) => l.status === 'Active').map((l) => (
              <div key={l.code} className="flex items-center justify-between border-b border-slate-50 py-1.5 text-[10.5px] last:border-0">
                <span className="text-slate-600">{l.name}</span>
                <span className="text-slate-400">{l.rate}% · {l.term} mo</span>
              </div>
            ))}
          </MCard>
        </div>
      </div>

      <DocModal open={!!docLoan} onClose={() => setDocLoan(null)} title="Loan Statement" subtitle="Demo document · printable">
        {docLoan && (
          <>
            <DocLetterhead title="Loan Statement" period="As of December 19, 2025" member={member} />
            <table className="mt-2 w-full border-collapse text-[10px]">
              <tbody>
                {[['Loan account', docLoan.id], ['Product', docLoan.product], ['Principal', peso(docLoan.principal)], ['Interest rate', `${docLoan.rate}% per annum`], ['Term', `${docLoan.term} months`], ['Monthly amortization', peso(docLoan.amortization)], ['Outstanding balance', peso(docLoan.balance)], ['Status', docLoan.status]].map(([a, b]) => (
                  <tr key={a} className="border-b border-slate-100"><td className="py-1 text-slate-500">{a}</td><td className="num py-1 text-right font-medium">{b}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-[8px] leading-relaxed text-slate-400">This is a demo statement and is not an official accounting document. Balances are maintained by the cooperative ERP and are authoritative only when verified by an officer.</p>
            <div className="mt-5 flex justify-between text-[8.5px] text-slate-500"><span className="border-t border-slate-400 pt-1">Member signature</span><span className="border-t border-slate-400 pt-1">Authorized officer</span></div>
          </>
        )}
      </DocModal>
    </div>
  )
}

/* -------------------------------- payments -------------------------------- */

export function MemberPayments() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const member = memberById(state, state.memberSessionId)!
  const loans = loansFor(state, member).filter((l) => l.balance > 0)
  const savings = savingsFor(state, member)
  const history = ledgerFor(state, member).filter((l) => ['Loan Payment', 'Savings Deposit', 'Share Capital'].includes(l.type))
  const [loanId, setLoanId] = useState(loans[0]?.id ?? '')
  const [source, setSource] = useState(savings[0]?.id ?? '')
  const [amount, setAmount] = useState(String(loans[0]?.amortization ?? 1000))
  const [method, setMethod] = useState('Savings account')

  const selected = loans.find((l) => l.id === loanId)

  const pay = () => {
    if (!selected) {
      toast({ tone: 'error', title: 'No loan selected', message: 'Choose an active loan account.' })
      return
    }
    const amt = Number(amount) || 0
    if (amt <= 0) {
      toast({ tone: 'error', title: 'Invalid amount', message: 'Enter an amount greater than zero.' })
      return
    }
    const account = savings.find((s) => s.id === source)
    if (method === 'Savings account' && account && account.balance < amt) {
      toast({ tone: 'error', title: 'Insufficient savings balance', message: `Available: ${peso(account.balance)}.` })
      return
    }
    dispatch({ type: 'PAY_LOAN', memberId: member.id, loanId, amount: amt, orNo: `OR-${449200 + state.ledger.length}`, method, sourceAccountId: method === 'Savings account' ? source : undefined })
    toast({ tone: 'success', title: 'Payment posted (demo)', message: `${peso(amt)} applied to ${loanId}.` })
  }

  return (
    <div>
      <MPageHeader title="My Payments" subtitle="Pay your loan, deposit to savings and review your payment history" />
      <div className="grid gap-3 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <MCard title="Make a payment" subtitle="Posted instantly to your account in this demo">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field label="Loan account"><select className="field-input" value={loanId} onChange={(e) => { setLoanId(e.target.value); const l = loans.find((x) => x.id === e.target.value); if (l) setAmount(String(l.amortization)) }}>{loans.map((l) => <option key={l.id} value={l.id}>{l.id} · {l.product} · {peso(l.balance)}</option>)}</select></Field>
              <Field label="Amount (₱)"><input className="field-input num" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
              <Field label="Payment method"><select className="field-input" value={method} onChange={(e) => setMethod(e.target.value)}><option>Savings account</option><option>Cash at branch</option><option>Bank transfer (demo)</option></select></Field>
              <Field label="Source / reference">{method === 'Savings account' ? <select className="field-input" value={source} onChange={(e) => setSource(e.target.value)}>{savings.map((s) => <option key={s.id} value={s.id}>{s.type} · {peso(s.balance)}</option>)}</select> : <input className="field-input" placeholder="Reference no. (optional)" />}</Field>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[10.5px]">
              <span className="text-slate-500">After payment: <span className="num font-semibold text-slate-800">{peso(Math.max(0, (selected?.balance ?? 0) - (Number(amount) || 0)))}</span> remaining</span>
              <Button variant="primary" size="sm" icon={<Wallet size={12} />} onClick={pay}>Post payment</Button>
            </div>
          </MCard>

          <MCard title="Payment history" subtitle="Official receipt references">
            <MTable head={['Date', 'Type', 'Reference', 'Description', '!Amount']}>
              {history.map((h) => (
                <tr key={h.id}>
                  <td className="py-1.5 pr-3 text-slate-400">{shortDate(h.date)}</td>
                  <td className="py-1.5 pr-3"><Badge tone={h.type === 'Loan Payment' ? 'info' : h.type === 'Savings Deposit' ? 'positive' : 'violet'}>{h.type}</Badge></td>
                  <td className="py-1.5 pr-3 font-mono text-[9.5px] text-slate-500">{h.ref}</td>
                  <td className="py-1.5 pr-3 text-slate-600">{h.description}</td>
                  <td className={`num py-1.5 pr-3 text-right font-medium ${h.amount < 0 ? 'text-slate-700' : 'text-emerald-600'}`}>{peso(h.amount)}</td>
                </tr>
              ))}
            </MTable>
          </MCard>
        </div>
        <div className="space-y-3">
          <MCard title="Payment summary" subtitle="Year to date">
            {[['Loan payments', 13287.62], ['Savings deposits', 10000], ['Share capital', 20000]].map(([a, b]) => (
              <div key={a as string} className="flex justify-between border-b border-slate-50 py-1.5 text-[10.5px]"><span className="text-slate-500">{a}</span><span className="num font-medium text-slate-700">{peso(b as number)}</span></div>
            ))}
            <div className="flex justify-between py-1.5 text-[11px] font-semibold"><span className="text-slate-700">Total paid</span><span className="num">{peso(43287.62)}</span></div>
          </MCard>
          <MCard title="Payment channels">
            <div className="space-y-2 text-[10.5px] text-slate-500">
              <p className="flex items-center gap-1.5"><Wallet size={11} /> Savings account debit</p>
              <p className="flex items-center gap-1.5"><CreditCard size={11} /> Cash at any branch</p>
              <p className="flex items-center gap-1.5"><Smartphone size={11} /> GCash (demo only)</p>
            </div>
            <p className="mt-2 rounded-lg bg-amber-50 px-2 py-1.5 text-[9px] text-amber-800">No real payment gateway is connected in this demo.</p>
          </MCard>
          <MCard title="Next due">
            {loans[0] ? (
              <div>
                <p className="num text-[20px] font-semibold text-slate-900">{peso(loans[0].amortization)}</p>
                <p className="text-[10px] text-slate-400">Due December 20, 2025 · {loans[0].id}</p>
                <Progress value={4} tone="bg-amber-500" className="mt-2" />
              </div>
            ) : <p className="text-[10.5px] text-slate-400">No active loan.</p>}
          </MCard>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------ notifications ------------------------------ */

export function MemberNotifications() {
  const { state, dispatch } = useDemo()
  const member = memberById(state, state.memberSessionId)!
  const notes = notificationsFor(state, member)
  const unread = unreadCount(state, member)
  const [filter, setFilter] = useState('All')
  const types = ['All', 'Loan', 'Payment', 'Transaction', 'Announcement']
  const shown = notes.filter((n) => filter === 'All' || n.type === filter)

  return (
    <div>
      <MPageHeader
        title="Notifications"
        subtitle={`${unread} unread · loan updates, payment reminders, announcements and transactions`}
        actions={<Button size="sm" onClick={() => dispatch({ type: 'READ_ALL_NOTIFICATIONS', memberId: member.id })}>Mark all as read</Button>}
      />
      <div className="mb-3 flex gap-1 overflow-x-auto">
        {types.map((t) => (
          <button key={t} onClick={() => setFilter(t)} className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10.5px] font-medium ${filter === t ? 'bg-navy-900 text-white' : 'bg-white text-slate-500 ring-1 ring-inset ring-slate-200 hover:bg-slate-50'}`}>{t}</button>
        ))}
      </div>
      <div className="space-y-2">
        {shown.map((n) => (
          <div key={n.id} className={`flex items-start gap-3 rounded-xl border p-3 ${n.read ? 'border-slate-200 bg-white' : 'border-brand-200 bg-brand-50/40'}`}>
            <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${n.type === 'Payment' ? 'bg-emerald-50 text-emerald-600' : n.type === 'Loan' ? 'bg-brand-50 text-brand-600' : n.type === 'Transaction' ? 'bg-violet-50 text-violet-600' : 'bg-amber-50 text-amber-600'}`}>
              {n.type === 'Payment' ? <Receipt size={14} /> : n.type === 'Loan' ? <HandCoins size={14} /> : n.type === 'Transaction' ? <Wallet size={14} /> : <Bell size={14} />}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5"><p className="text-[11.5px] font-semibold text-slate-800">{n.title}</p><Badge tone="neutral">{n.type}</Badge></div>
              <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-500">{n.body}</p>
              <p className="mt-0.5 text-[9px] text-slate-400">{shortDate(n.date)}</p>
            </div>
            {!n.read && <button onClick={() => dispatch({ type: 'READ_NOTIFICATION', id: n.id })} className="shrink-0 text-[9.5px] font-medium text-brand-600 hover:underline">Mark read</button>}
          </div>
        ))}
        {shown.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 py-10 text-center text-[11px] text-slate-400">No notifications in this category.</p>}
      </div>
    </div>
  )
}

/* -------------------------------- documents ------------------------------- */

const DOCS = [
  { id: 'DOC-1', name: 'Statement of Account', period: 'Nov 2025', type: 'Statement', date: '2025-12-01', status: 'Available' },
  { id: 'DOC-2', name: 'Loan Statement', period: 'LN-2025-0418', type: 'Loan', date: '2025-12-05', status: 'Available' },
  { id: 'DOC-3', name: 'Share Capital Certificate', period: 'SC-0001-012', type: 'Certificate', date: '2025-11-28', status: 'Available' },
  { id: 'DOC-4', name: 'Certificate of Good Standing', period: '2025', type: 'Certificate', date: '2025-11-22', status: 'Available' },
  { id: 'DOC-5', name: '2025 Dividend Notice', period: 'Oct 2025', type: 'Notice', date: '2025-10-30', status: 'Available' },
]

export function MemberDocuments() {
  const { state } = useDemo()
  const toast = useToast()
  const member = memberById(state, state.memberSessionId)!
  const [doc, setDoc] = useState<(typeof DOCS)[number] | null>(null)
  const ledger = ledgerFor(state, member)

  return (
    <div>
      <MPageHeader title="Documents" subtitle="Statements, loan documents, certificates and downloadable records" />
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {DOCS.map((d) => (
          <div key={d.id} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="flex items-start justify-between">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><FileText size={15} /></span>
              <Badge tone="positive">{d.status}</Badge>
            </div>
            <p className="mt-2 text-[12px] font-semibold text-slate-800">{d.name}</p>
            <p className="text-[10px] text-slate-400">{d.type} · {d.period}</p>
            <p className="text-[9px] text-slate-300">Generated {shortDate(d.date)}</p>
            <div className="mt-2 flex gap-1.5 border-t border-slate-100 pt-2">
              <Button size="xs" variant="primary" icon={<FileText size={11} />} onClick={() => setDoc(d)}>Preview</Button>
              <Button size="xs" icon={<Download size={11} />} onClick={() => toast({ tone: 'info', title: 'Download queued', message: `${d.name} · PDF generation is simulated in this demo.` })}>Download</Button>
            </div>
          </div>
        ))}
      </div>
      <MCard title="Recent records" subtitle="Available for download (demo)" className="mt-3">
        <MTable head={['Document', 'Type', 'Date', 'Reference', 'Status']}>
          {[...DOCS, ...DOCS.slice(0, 2)].map((d, i) => (
            <tr key={`${d.id}-${i}`}><td className="py-1.5 pr-3 font-medium text-slate-700">{d.name}</td><td className="py-1.5 pr-3 text-slate-500">{d.type}</td><td className="py-1.5 pr-3 text-slate-400">{shortDate(d.date)}</td><td className="py-1.5 pr-3 font-mono text-[9.5px] text-slate-500">REF-{d.id}-{i}</td><td className="py-1.5 pr-3"><Badge tone="positive">Available</Badge></td></tr>
          ))}
        </MTable>
      </MCard>

      <DocModal open={!!doc} onClose={() => setDoc(null)} title={doc?.name ?? 'Document'} subtitle="Demo document · printable">
        {doc && (
          <>
            <DocLetterhead title={doc.name} period={doc.period} member={member} />
            {doc.type === 'Statement' ? (
              <table className="mt-2 w-full border-collapse text-[10px]">
                <thead><tr className="border-y border-slate-300 text-[8.5px] uppercase text-slate-500"><th className="py-1 text-left">Date</th><th className="py-1 text-left">Particulars</th><th className="py-1 text-left">Reference</th><th className="py-1 text-right">Amount</th></tr></thead>
                <tbody>
                  {ledger.slice(0, 5).map((l) => (
                    <tr key={l.id} className="border-b border-slate-100"><td className="py-0.5">{shortDate(l.date)}</td><td className="py-0.5">{l.description}</td><td className="py-0.5 font-mono text-[8.5px]">{l.ref}</td><td className="num py-0.5 text-right">{peso(l.amount)}</td></tr>
                  ))}
                  <tr className="border-y border-slate-300 font-semibold"><td className="py-1" colSpan={3}>ENDING BALANCE</td><td className="num py-1 text-right">{peso(262400)}</td></tr>
                </tbody>
              </table>
            ) : (
              <div className="mt-3 space-y-1.5 text-[10px]">
                {[['Document', doc.name], ['Reference', `${doc.id} · ${doc.period}`], ['Issued', shortDate(doc.date)], ['Status', doc.status], ['Holder', member.name]].map(([a, b]) => (
                  <p key={a} className="flex justify-between border-b border-slate-100 py-1"><span className="text-slate-400">{a}</span><span className="font-medium text-slate-700">{b}</span></p>
                ))}
                <p className="pt-2 text-[9px] leading-relaxed text-slate-500">This certifies that the member is in good standing with the cooperative as of the date of issuance, subject to verification by an authorized officer.</p>
              </div>
            )}
            <p className="mt-3 text-[8px] leading-relaxed text-slate-400">Demo document generated for presentation purposes. Not valid for official use.</p>
            <div className="mt-6 flex justify-between text-[8.5px] text-slate-500"><span className="border-t border-slate-400 pt-1">Member signature</span><span className="border-t border-slate-400 pt-1">Authorized officer</span></div>
          </>
        )}
      </DocModal>
    </div>
  )
}

/* --------------------------------- support -------------------------------- */

export function MemberSupport() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const member = memberById(state, state.memberSessionId)!
  const tickets = state.tickets.filter((t) => t.memberId === member.id)
  const [type, setType] = useState('Account inquiry')
  const [subject, setSubject] = useState('')
  const [details, setDetails] = useState('')

  const submit = () => {
    if (!subject.trim()) {
      toast({ tone: 'error', title: 'Subject required', message: 'Describe your concern briefly.' })
      return
    }
    dispatch({ type: 'SUPPORT_TICKET', ticket: { id: `SR-2025-0${422 + tickets.length}`, memberId: member.id, type, subject, details, date: '2025-12-19', status: 'Submitted', assignee: 'Member Services' } })
    toast({ tone: 'success', title: 'Request submitted', message: 'You will receive an update within 1–2 working days (demo).' })
    setSubject('')
    setDetails('')
  }

  return (
    <div>
      <MPageHeader title="Help & Support" subtitle="Submit inquiries, concerns or requests and track their status" />
      <div className="grid gap-3 lg:grid-cols-[360px_1fr]">
        <MCard title="Submit a request" subtitle="Routed to the ERP member services desk">
          <div className="space-y-2.5">
            <Field label="Concern type"><select className="field-input" value={type} onChange={(e) => setType(e.target.value)}>{['Account inquiry', 'Loan concern', 'Savings concern', 'Share capital', 'Statement request', 'Complaint', 'Other'].map((o) => <option key={o}>{o}</option>)}</select></Field>
            <Field label="Subject" required><input className="field-input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Short summary" /></Field>
            <Field label="Details"><textarea rows={4} className="field-input resize-none" value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Explain your concern…" /></Field>
            <Button variant="primary" className="w-full" icon={<Send size={12} />} onClick={submit}>Submit request</Button>
          </div>
        </MCard>
        <div className="space-y-3">
          <MCard title="My tickets" subtitle="Status tracking">
            <MTable head={['Ticket', 'Type', 'Subject', 'Date', 'Assignee', 'Status']}>
              {tickets.map((t) => (
                <tr key={t.id}>
                  <td className="py-1.5 pr-3 font-mono text-[9.5px] text-slate-500">{t.id}</td>
                  <td className="py-1.5 pr-3 text-slate-500">{t.type}</td>
                  <td className="py-1.5 pr-3 text-slate-600">{t.subject}</td>
                  <td className="py-1.5 pr-3 text-slate-400">{shortDate(t.date)}</td>
                  <td className="py-1.5 pr-3 text-slate-500">{t.assignee}</td>
                  <td className="py-1.5 pr-3"><Badge>{t.status}</Badge></td>
                </tr>
              ))}
            </MTable>
          </MCard>
          <MCard title="Frequently asked questions">
            {[
              ['How do I update my contact details?', 'Go to My Membership → Request an information update. The Membership Desk reviews changes within 1–2 working days.'],
              ['Why is my loan application still pending?', 'Applications pass credit investigation, evaluation and approval. You can track the status in My Loans.'],
              ['How is my savings interest computed?', 'Regular savings earn 2.5% p.a.; time deposits earn 6.5% p.a., subject to 20% final tax.'],
              ['Can I withdraw my share capital?', 'Share redemption follows cooperative policy and requires board approval. Request it at your branch.'],
            ].map(([q, a]) => (
              <details key={q} className="group border-b border-slate-100 py-2 last:border-0">
                <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-medium text-slate-700">{q}<ChevronDown size={12} className="text-slate-400 transition group-open:rotate-180" /></summary>
                <p className="mt-1 text-[10px] leading-relaxed text-slate-500">{a}</p>
              </details>
            ))}
          </MCard>
          <MCard title="Contact the cooperative">
            <div className="flex flex-wrap gap-x-6 gap-y-1.5 text-[10.5px] text-slate-500">
              <span className="flex items-center gap-1.5"><Phone size={11} /> (072) 682-4411</span>
              <span className="flex items-center gap-1.5"><Mail size={11} /> info@loftcoop.demo</span>
              <span className="flex items-center gap-1.5"><MapPin size={11} /> San Fernando City, La Union</span>
              <span className="flex items-center gap-1.5"><CalendarClock size={11} /> Mon–Fri · 8:00 AM – 5:00 PM</span>
            </div>
          </MCard>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------- settings -------------------------------- */

export function MemberSettings() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const navigate = useNavigate()
  const member = memberById(state, state.memberSessionId)!
  const [twoFactor, setTwoFactor] = useState(true)
  const [alerts, setAlerts] = useState(true)
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')

  const changePassword = () => {
    if (!current || next.length < 8) {
      toast({ tone: 'error', title: 'Check your password', message: 'Current password is required and the new one must be at least 8 characters.' })
      return
    }
    if (next !== confirm) {
      toast({ tone: 'error', title: 'Passwords do not match' })
      return
    }
    toast({ tone: 'success', title: 'Password updated (demo)', message: 'No real credentials are stored in this demo.' })
    setCurrent('')
    setNext('')
    setConfirm('')
  }

  const logout = () => {
    dispatch({ type: 'MEMBER_LOGOUT' })
    navigate('/member-portal/login')
  }

  return (
    <div>
      <MPageHeader title="Account Settings" subtitle="Profile, password, security and session preferences" />
      <div className="grid gap-3 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <MCard title="Profile settings" subtitle="Changes require Membership Desk approval">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field label="Member number"><input className="field-input bg-slate-50" value={member.memberNo} readOnly /></Field>
              <Field label="Full name"><input className="field-input bg-slate-50" value={member.name} readOnly /></Field>
              <Field label="Mobile number"><input className="field-input" defaultValue={member.phone} /></Field>
              <Field label="Email address"><input className="field-input" defaultValue={member.email} /></Field>
              <div className="sm:col-span-2"><Field label="Home address"><input className="field-input" defaultValue={member.address} /></Field></div>
            </div>
            <Button className="mt-2.5" onClick={() => dispatch({ type: 'MEMBER_REQUEST', request: { id: `MR-2025-0${91 + state.requests.length}`, memberId: member.id, field: 'Contact details', current: member.phone, requested: 'Updated contact details', status: 'Pending', date: '2025-12-19' } })}>Request update</Button>
          </MCard>

          <MCard title="Password management" subtitle="Use a strong, unique password">
            <div className="grid gap-2.5 sm:grid-cols-3">
              <Field label="Current password"><input type="password" className="field-input" value={current} onChange={(e) => setCurrent(e.target.value)} /></Field>
              <Field label="New password"><input type="password" className="field-input" value={next} onChange={(e) => setNext(e.target.value)} /></Field>
              <Field label="Confirm password"><input type="password" className="field-input" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></Field>
            </div>
            <Button className="mt-2.5" icon={<Lock size={12} />} onClick={changePassword}>Update password</Button>
          </MCard>

          <MCard title="Security settings">
            {[{ label: 'Two-factor authentication (SMS OTP)', desc: 'Require a one-time code on new devices', value: twoFactor, set: setTwoFactor }, { label: 'Login alerts', desc: 'Email me about new sign-ins', value: alerts, set: setAlerts }].map((s) => (
              <div key={s.label} className="flex items-center justify-between border-b border-slate-50 py-2 last:border-0">
                <div><p className="text-[11px] font-medium text-slate-700">{s.label}</p><p className="text-[9.5px] text-slate-400">{s.desc}</p></div>
                <button role="switch" aria-checked={s.value} onClick={() => { s.set(!s.value); toast({ tone: 'info', title: 'Security preference updated (demo)' }) }} className={`relative h-4.5 w-8 rounded-full transition ${s.value ? 'bg-brand-600' : 'bg-slate-300'}`}><span className={`absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white transition-all ${s.value ? 'left-4' : 'left-0.5'}`} /></button>
              </div>
            ))}
          </MCard>
        </div>

        <div className="space-y-3">
          <MCard title="Session">
            <div className="flex items-center gap-2.5">
              <Avatar name={member.name} size="md" />
              <div><p className="text-[11.5px] font-semibold text-slate-800">{member.name}</p><p className="text-[9.5px] text-slate-400">Member {member.memberNo} · {member.branch}</p></div>
            </div>
            <div className="mt-2.5 rounded-lg border border-slate-100 p-2.5 text-[10px]">
              <p className="flex items-center gap-1.5 font-medium text-slate-600"><Smartphone size={11} /> This device · Windows · Chrome</p>
              <p className="mt-0.5 text-[9px] text-slate-400">Active now · San Fernando City, PH</p>
            </div>
            <Button variant="danger" className="mt-2.5 w-full" icon={<LogOut size={12} />} onClick={logout}>Sign out</Button>
          </MCard>
          <MCard title="Account status">
            <div className="flex items-center justify-between text-[10.5px]"><span className="text-slate-500">Membership</span><Badge tone="positive">Active</Badge></div>
            <div className="mt-1.5 flex items-center justify-between text-[10.5px]"><span className="text-slate-500">KYC</span><Badge tone="positive">Verified</Badge></div>
            <div className="mt-1.5 flex items-center justify-between text-[10.5px]"><span className="text-slate-500">Portal access</span><Badge tone="info">Enabled</Badge></div>
          </MCard>
          <MCard title="Need to leave?" className="border-rose-100">
            <p className="text-[10px] leading-relaxed text-slate-500">Deactivating your portal access does not affect your membership or accounts. Contact your branch to deactivate.</p>
            <Button size="sm" variant="danger" className="mt-2" onClick={() => toast({ tone: 'warning', title: 'Deactivation requires branch approval', message: 'This action is not available in the demo.' })}>Request deactivation</Button>
          </MCard>
          <MCard title="Demo notice">
            <p className="flex items-start gap-1.5 text-[9.5px] leading-relaxed text-slate-400"><ShieldCheck size={11} className="mt-0.5 shrink-0" /> All data and actions in this portal are simulated. No real credentials, transfers or approvals occur.</p>
          </MCard>
        </div>
      </div>
    </div>
  )
}
