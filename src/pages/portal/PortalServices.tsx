import { ArrowRight, ArrowUpRight, CalendarClock, CheckCircle2, ChevronRight, ClipboardPen, Download, FileText, HandCoins, Landmark, LifeBuoy, Megaphone, Paperclip, Printer, Receipt, Send, ShieldCheck, Wallet, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, Field, Modal, Progress, useToast } from '../../components/ui'
import { ANNOUNCEMENTS, LOAN_PRODUCTS, SERVICE_REQUESTS } from '../../data/demo'
import { csvDownload, peso, shortDate } from '../../lib/format'
import { activeLoan, amortSchedule, member, nextDue, PortalCard, PortalStat, portalTxns } from './PortalHome'

/* --------------------------------- Loans ---------------------------------- */

export function PortalLoans() {
  const toast = useToast()
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold text-slate-900">My Loans</h1>
          <p className="text-[11.5px] text-slate-500">Active loan, amortization and borrowing eligibility</p>
        </div>
        <Link to="/portal/loan-application" className="inline-flex h-8 items-center gap-1 rounded-lg bg-brand-600 px-3 text-[11.5px] font-medium text-white hover:bg-brand-700"><HandCoins size={13} /> Apply for a loan</Link>
      </div>

      <div className="mt-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[13px] font-semibold text-slate-800">{activeLoan.product}</h2>
              <Badge tone="positive" dot>Active · current</Badge>
            </div>
            <p className="mt-0.5 font-mono text-[10px] text-slate-400">{activeLoan.id} · Released {shortDate(activeLoan.released ?? activeLoan.applied)} · {activeLoan.branch}</p>
          </div>
          <Link to="/portal/amortization" className="text-[10.5px] font-medium text-brand-600 hover:underline">Amortization schedule →</Link>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[['Principal', peso(activeLoan.principal)], ['Outstanding balance', peso(activeLoan.balance)], ['Monthly amortization', peso(activeLoan.amortization)], ['Interest rate', `${activeLoan.rate}% p.a.`], ['Next due', shortDate(nextDue)]].map(([a, b], i) => (
            <div key={a}><p className="text-[9px] uppercase tracking-wide text-slate-400">{a}</p><p className={`num text-[13px] font-semibold ${i === 4 ? 'text-amber-600' : 'text-slate-800'}`}>{b}</p></div>
          ))}
        </div>
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-[9.5px] text-slate-400"><span>Repayment progress · 1 of 36 months paid</span><span>{Math.round(((activeLoan.principal - activeLoan.balance) / activeLoan.principal) * 100)}%</span></div>
          <Progress value={((activeLoan.principal - activeLoan.balance) / activeLoan.principal) * 100} tone="bg-brand-500" className="h-2" />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
          <Button size="xs" variant="primary" icon={<Wallet size={11} />} onClick={() => toast({ tone: 'info', title: 'Payment via portal', message: 'Open the Amortization page to post a simulated payment.' })}>Pay amortization</Button>
          <Button size="xs" icon={<FileText size={11} />} onClick={() => toast({ tone: 'info', title: 'Loan statement', message: 'Preview and printing are simulated in this demo.' })}>View statement</Button>
          <Button size="xs" icon={<Download size={11} />} onClick={() => toast({ tone: 'info', title: 'Download queued', message: 'PDF download is simulated in this demo.' })}>Download PDF</Button>
        </div>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_320px]">
        <PortalCard title="Loan history" subtitle="All loans with this cooperative">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11.5px]">
              <thead><tr className="border-b border-slate-200 text-[9px] uppercase tracking-wide text-slate-400"><th className="py-1.5">Loan</th><th className="py-1.5">Product</th><th className="py-1.5">Released</th><th className="py-1.5 text-right">Principal</th><th className="py-1.5 text-right">Balance</th><th className="py-1.5 text-right">Status</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { id: activeLoan.id, product: activeLoan.product, released: activeLoan.released ?? activeLoan.applied, principal: activeLoan.principal, balance: activeLoan.balance, status: 'Active' },
                  { id: 'LN-2025-0484', product: 'Salary Loan', released: '2025-11-28', principal: 90000, balance: 82400, status: 'Submitted' },
                  { id: 'LN-2023-0512', product: 'Emergency Loan', released: '2023-04-12', principal: 40000, balance: 0, status: 'Fully Paid' },
                  { id: 'LN-2021-0221', product: 'Regular Loan', released: '2021-06-18', principal: 120000, balance: 0, status: 'Fully Paid' },
                ].map((l) => (
                  <tr key={l.id}><td className="py-2 font-mono text-[10px] text-slate-500">{l.id}</td><td className="py-2 text-slate-600">{l.product}</td><td className="py-2 text-slate-400">{shortDate(l.released)}</td><td className="num py-2 text-right">{peso(l.principal)}</td><td className="num py-2 text-right font-medium">{peso(l.balance)}</td><td className="py-2 text-right"><Badge>{l.status}</Badge></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </PortalCard>
        <div className="space-y-3">
          <PortalCard title="Borrowing eligibility" subtitle="Based on shares, savings and record">
            <p className="text-[9.5px] uppercase tracking-wide text-slate-400">Estimated loanable amount</p>
            <p className="num text-[22px] font-semibold text-emerald-600">{peso(350000)}</p>
            <Progress value={70} tone="bg-emerald-500" className="mt-1" />
            <p className="mt-1 text-[10px] text-slate-400">Based on ₱485,000 share capital and clean payment record (demo computation).</p>
            <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-2 text-[10.5px]">
              {[['Share capital', peso(485000)], ['Savings', peso(262400)], ['Existing loan', peso(activeLoan.balance)], ['Payment record', 'No delinquency']].map(([a, b]) => (
                <p key={a} className="flex justify-between"><span className="text-slate-400">{a}</span><span className="font-medium text-slate-600">{b}</span></p>
              ))}
            </div>
          </PortalCard>
          <PortalCard title="Loan requirements" subtitle="Prepare before applying">
            <ul className="space-y-1.5 text-[10.5px] text-slate-500">
              {['Valid government ID', 'Latest payslip or income proof', 'Updated member data sheet', 'Co-maker (for regular loans)', 'No past due with the cooperative'].map((r) => (
                <li key={r} className="flex items-center gap-1.5"><CheckCircle2 size={11} className="shrink-0 text-emerald-500" /> {r}</li>
              ))}
            </ul>
          </PortalCard>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------ Amortization ------------------------------- */

export function PortalAmortization() {
  const toast = useToast()
  const [payOpen, setPayOpen] = useState(false)
  const [paid, setPaid] = useState(false)
  const [amount, setAmount] = useState(String(activeLoan.amortization))
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold text-slate-900">My Amortization</h1>
          <p className="text-[11.5px] text-slate-500">{activeLoan.id} · {activeLoan.product} · monthly amortization schedule</p>
        </div>
        <Button size="sm" variant="primary" icon={<Wallet size={13} />} onClick={() => { setPaid(false); setPayOpen(true) }}>Pay now</Button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <PortalStat label="Monthly amortization" value={peso(activeLoan.amortization)} hint="Fixed rate" icon={<CalendarClock size={14} />} />
        <PortalStat label="Next due date" value={shortDate(nextDue)} hint="6 days from today" icon={<Receipt size={14} />} tone="bg-amber-50 text-amber-600" />
        <PortalStat label="Remaining term" value="35 months" hint="Matures Nov 2028" icon={<Landmark size={14} />} tone="bg-sky-50 text-sky-600" />
        <PortalStat label="Total remaining" value={peso(activeLoan.amortization * 35)} hint="Principal + interest" icon={<Wallet size={14} />} tone="bg-violet-50 text-violet-600" />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_300px]">
        <PortalCard title="Payment schedule" subtitle="First 12 of 36 instalments">
          <div className="max-h-[430px] overflow-auto">
            <table className="w-full text-left text-[11px]">
              <thead className="sticky top-0 bg-white"><tr className="border-b border-slate-200 text-[9px] uppercase tracking-wide text-slate-400"><th className="py-1.5">#</th><th className="py-1.5">Due date</th><th className="py-1.5 text-right">Amortization</th><th className="py-1.5 text-right">Interest</th><th className="py-1.5 text-right">Principal</th><th className="py-1.5 text-right">Balance</th><th className="py-1.5 text-right">Status</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {amortSchedule.map((r) => (
                  <tr key={r.no} className={r.status === 'Due' ? 'bg-amber-50/60' : r.status === 'Paid' ? 'bg-emerald-50/40' : ''}>
                    <td className="py-1.5 text-slate-400">{r.no}</td><td className="py-1.5">{shortDate(r.due)}</td><td className="num py-1.5 text-right">{peso(r.amort)}</td><td className="num py-1.5 text-right text-slate-400">{peso(r.interest)}</td><td className="num py-1.5 text-right">{peso(r.principal)}</td><td className="num py-1.5 text-right font-medium">{peso(r.balance)}</td><td className="py-1.5 text-right"><Badge>{r.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PortalCard>
        <div className="space-y-3">
          <PortalCard title="Repayment progress">
            <p className="num text-[22px] font-semibold text-slate-900">2.8%</p>
            <p className="text-[10.5px] text-slate-400">1 of 36 instalments settled</p>
            <Progress value={2.8} className="mt-2 h-2" />
            <div className="mt-3 space-y-1.5 text-[10.5px]">
              <p className="flex justify-between"><span className="text-slate-400">Payments made</span><span className="font-medium">₱6,643.81</span></p>
              <p className="flex justify-between"><span className="text-slate-400">Remaining balance</span><span className="num font-medium">{peso(activeLoan.balance)}</span></p>
              <p className="flex justify-between"><span className="text-slate-400">Next due</span><span className="font-medium text-amber-600">{shortDate(nextDue)}</span></p>
            </div>
          </PortalCard>
          <PortalCard title="Payment options">
            <div className="space-y-2 text-[10.5px] text-slate-500">
              <p className="flex items-center gap-1.5"><Wallet size={11} /> Pay at any branch counter</p>
              <p className="flex items-center gap-1.5"><Landmark size={11} /> Bank transfer (demo details)</p>
              <p className="flex items-center gap-1.5"><ShieldCheck size={11} /> Auto-debit from savings (enroll)</p>
            </div>
            <Button size="xs" className="mt-2 w-full" onClick={() => toast({ tone: 'info', title: 'Auto-debit enrollment', message: 'Requires a signed authorization form (demo).' })}>Enroll auto-debit</Button>
          </PortalCard>
        </div>
      </div>

      <Modal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        title={paid ? 'Payment successful' : 'Pay amortization'}
        description={paid ? 'Simulated receipt · no funds were moved' : `${activeLoan.id} · due ${shortDate(nextDue)}`}
        size="sm"
        footer={paid ? <Button variant="primary" onClick={() => setPayOpen(false)}>Done</Button> : <><Button onClick={() => setPayOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => { setPaid(true); toast({ tone: 'success', title: 'Payment posted (demo)', message: 'OR-448210 generated for this session.' }) }}>Confirm payment</Button></>}
      >
        {!paid ? (
          <div className="space-y-3">
            <div className="rounded-xl bg-slate-50 p-3 text-center"><p className="text-[10px] uppercase tracking-wide text-slate-400">Amount to pay</p><p className="num text-[24px] font-semibold text-slate-900">{peso(Number(amount) || 0)}</p></div>
            <Field label="Amount (₱)"><input className="field-input num" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
            <Field label="Payment method"><select className="field-input"><option>Savings account (auto-debit)</option><option>Cash at branch</option><option>Bank transfer</option></select></Field>
            <Field label="Source account"><select className="field-input"><option>Regular Savings · SA-0001-018 · ₱112,400.00</option><option>Time Deposit · SA-0001-019 (locked)</option></select></Field>
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] text-amber-800">DEMO: This does not move real money.</p>
          </div>
        ) : (
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 size={26} /></div>
            <p className="mt-2 text-[14px] font-semibold text-slate-800">{peso(Number(amount) || 0)} paid</p>
            <p className="text-[11px] text-slate-500">Official receipt <span className="font-mono">OR-448210</span> · {shortDate('2025-12-19')}</p>
            <p className="mt-1 text-[10px] text-slate-400">Remaining balance after payment: {peso(activeLoan.balance - (Number(amount) || 0))}</p>
          </div>
        )}
      </Modal>
    </div>
  )
}

/* ------------------------------ Transactions ------------------------------- */

export function PortalTransactions() {
  const toast = useToast()
  const [type, setType] = useState('All')
  const [q, setQ] = useState('')
  const all = [
    ...portalTxns,
    { id: 'TX-20251018-0076', date: '2025-10-18', desc: 'Share capital – salary deduction', type: 'Shares', ref: 'SD-2025-10', amount: -5000, balance: 54213.12 },
    { id: 'TX-20251012-0061', date: '2025-10-12', desc: 'Store purchase – Bauang', type: 'Store', ref: 'POS-091522', amount: -820.75, balance: 59213.12 },
  ]
  const types = ['All', 'Savings', 'Loan', 'Shares', 'Store']
  const rows = all.filter((t) => (type === 'All' || t.type === type) && (q === '' || `${t.desc} ${t.ref}`.toLowerCase().includes(q.toLowerCase())))
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold text-slate-900">My Transactions</h1>
          <p className="text-[11.5px] text-slate-500">All account activity across savings, loans, share capital and the store</p>
        </div>
        <Button size="sm" icon={<Download size={13} />} onClick={() => { csvDownload('my-transactions.csv', ['Date', 'Description', 'Type', 'Reference', 'Amount', 'Balance'], all.map((t) => [t.date, t.desc, t.type, t.ref, t.amount, t.balance])); toast({ tone: 'success', title: 'CSV exported', message: 'Your transaction history was downloaded (demo data).' }) }}>Export CSV</Button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <PortalStat label="Total in (YTD)" value={peso(242720)} hint="Deposits, proceeds, dividends" icon={<ArrowRight size={14} className="rotate-[-45deg]" />} tone="bg-emerald-50 text-emerald-600" />
        <PortalStat label="Total out (YTD)" value={peso(56894.87)} hint="Payments and purchases" icon={<ArrowUpRight size={14} />} tone="bg-rose-50 text-rose-500" />
        <PortalStat label="Transactions" value={String(all.length)} hint="Last 90 days" icon={<Receipt size={14} />} />
        <PortalStat label="Last activity" value={shortDate('2025-12-05')} hint="Loan payment · OR-448201" icon={<CalendarClock size={14} />} tone="bg-amber-50 text-amber-600" />
      </div>

      <div className="mt-3 rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-3">
          <div className="flex gap-1">
            {types.map((t) => (
              <button key={t} onClick={() => setType(t)} className={`rounded-full px-2.5 py-1 text-[10.5px] font-medium ${type === t ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>{t}</button>
            ))}
          </div>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search description or reference…" className="ml-auto h-7 w-full max-w-[230px] rounded-lg border border-slate-200 px-2.5 text-[11px] outline-none focus:border-brand-400" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11.5px]">
            <thead><tr className="table-head border-b border-slate-200"><th className="px-3 py-2">Date</th><th className="px-3 py-2">Description</th><th className="px-3 py-2">Type</th><th className="px-3 py-2">Reference</th><th className="px-3 py-2 text-right">Amount</th><th className="px-3 py-2 text-right">Balance</th><th className="px-3 py-2 text-right">Receipt</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/60">
                  <td className="whitespace-nowrap px-3 py-2 text-slate-400">{shortDate(t.date)}</td>
                  <td className="px-3 py-2 text-slate-600">{t.desc}</td>
                  <td className="px-3 py-2"><Badge tone={t.type === 'Loan' ? 'info' : t.type === 'Savings' ? 'positive' : t.type === 'Shares' ? 'violet' : 'neutral'}>{t.type}</Badge></td>
                  <td className="px-3 py-2 font-mono text-[10px] text-slate-400">{t.ref}</td>
                  <td className={`num px-3 py-2 text-right font-medium ${t.amount < 0 ? 'text-slate-700' : 'text-emerald-600'}`}>{peso(t.amount)}</td>
                  <td className="num px-3 py-2 text-right text-slate-500">{peso(t.balance)}</td>
                  <td className="px-3 py-2 text-right"><button onClick={() => toast({ tone: 'info', title: 'Receipt preview', message: `${t.ref} · receipt preview is simulated.` })} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-brand-600"><FileText size={13} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="py-10 text-center text-[11.5px] text-slate-400">No transactions match your filter.</p>}
        </div>
      </div>
    </div>
  )
}

/* ---------------------------- Loan application ----------------------------- */

export function PortalLoanApplication() {
  const toast = useToast()
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const [product, setProduct] = useState('Regular Loan')
  const [amount, setAmount] = useState('100000')
  const [term, setTerm] = useState('36')

  const selected = LOAN_PRODUCTS.find((p) => p.name === product) ?? LOAN_PRODUCTS[0]
  const r = selected.rate / 100 / 12
  const n = Number(term) || 12
  const p = Number(amount) || 0
  const amort = r === 0 ? p / n : (p * r) / (1 - Math.pow(1 + r, -n))
  const steps = ['Loan details', 'Capacity & references', 'Review & submit']

  if (done) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 size={28} /></div>
        <h1 className="mt-3 text-[17px] font-semibold text-slate-900">Application submitted</h1>
        <p className="mt-1 text-[12px] leading-relaxed text-slate-500">Your loan application <span className="font-mono font-medium text-slate-700">LA-2026-0148</span> is now queued for credit investigation. You will receive an SMS update within 2–3 working days (demo).</p>
        <div className="mt-3 rounded-xl bg-slate-50 p-3 text-left text-[11px] text-slate-500">
          <p className="flex justify-between"><span>Product</span><span className="font-medium text-slate-700">{product}</span></p>
          <p className="flex justify-between"><span>Amount requested</span><span className="num font-medium text-slate-700">{peso(p)}</span></p>
          <p className="flex justify-between"><span>Term</span><span className="font-medium text-slate-700">{term} months</span></p>
          <p className="flex justify-between"><span>Est. monthly amortization</span><span className="num font-medium text-slate-700">{peso(amort)}</span></p>
        </div>
        <div className="mt-4 flex justify-center gap-2">
          <Button onClick={() => { setDone(false); setStep(0) }}>New application</Button>
          <Link to="/portal/loans" className="inline-flex h-8.5 items-center rounded-lg bg-brand-600 px-3 text-[12.5px] font-medium text-white hover:bg-brand-700">Back to my loans</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div>
        <h1 className="text-[18px] font-semibold text-slate-900">Apply for a Loan</h1>
        <p className="text-[11.5px] text-slate-500">Submit a loan request online. Approval still follows the cooperative’s credit process.</p>
      </div>

      <div className="mt-3 flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white px-4 py-3">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${i === step ? 'bg-brand-600 text-white' : i < step ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'}`}>{i < step ? '✓' : i + 1}</span>
            <span className={`text-[10.5px] ${i === step ? 'font-semibold text-slate-800' : 'text-slate-400'}`}>{s}</span>
            {i < steps.length - 1 && <span className="mx-0.5 h-px w-4 bg-slate-200" />}
          </div>
        ))}
      </div>

      <div className="mt-3 rounded-2xl border border-slate-200/80 bg-white p-5">
        {step === 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Loan product" required><select className="field-input" value={product} onChange={(e) => setProduct(e.target.value)}>{LOAN_PRODUCTS.filter((l) => l.status === 'Active').map((l) => <option key={l.code}>{l.name}</option>)}</select></Field>
            <Field label="Loan amount (₱)" required><input className="field-input num" value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" /></Field>
            <Field label="Term (months)" required><select className="field-input" value={term} onChange={(e) => setTerm(e.target.value)}>{[6, 12, 18, 24, 36].map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field label="Purpose of loan" required><select className="field-input"><option>Emergency / medical</option><option>Business capital</option><option>Education</option><option>Home improvement</option><option>Agriculture</option></select></Field>
            <div className="sm:col-span-2 rounded-xl border border-brand-100 bg-brand-50/50 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-brand-700">Estimated monthly amortization</p>
              <div className="mt-1 flex flex-wrap items-baseline gap-3">
                <p className="num text-[22px] font-semibold text-brand-900">{peso(amort)}</p>
                <p className="text-[10.5px] text-brand-700/70">for {term} months at {selected.rate}% p.a. · indicative only</p>
              </div>
            </div>
          </div>
        )}
        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Gross monthly income (₱)" required><input className="field-input" defaultValue="52000" /></Field>
            <Field label="Other income (₱)"><input className="field-input" defaultValue="8000" /></Field>
            <Field label="Employer / business name"><input className="field-input" defaultValue="Department of Education – La Union" /></Field>
            <Field label="Years with employer"><input className="field-input" defaultValue="12" /></Field>
            <Field label="Co-maker full name"><input className="field-input" defaultValue="Ramon D. Dela Cruz" /></Field>
            <Field label="Co-maker contact number"><input className="field-input" defaultValue="0917-845-2299" /></Field>
            <Field label="Collateral / security" hint="Optional for salary loans"><input className="field-input" placeholder="e.g. salary assignment" /></Field>
            <Field label="Preferred branch"><select className="field-input"><option>Main Office – San Fernando City</option><option>Branch 2 – Bauang</option><option>Branch 3 – Agoo</option></select></Field>
            <div className="sm:col-span-2">
              <Field label="Supporting documents">
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-3 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 ring-1 ring-slate-200"><FileText size={11} className="text-emerald-500" /> Valid ID</span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 ring-1 ring-slate-200"><FileText size={11} className="text-emerald-500" /> Latest payslip</span>
                  <button className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-brand-600 hover:bg-brand-50"><Paperclip size={11} /> Attach document</button>
                </div>
              </Field>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-200">
              <p className="border-b border-slate-100 px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Application summary</p>
              <div className="grid gap-x-6 gap-y-1.5 p-3 text-[11.5px] sm:grid-cols-2">
                <p className="flex justify-between"><span className="text-slate-400">Borrower</span><span className="font-medium">{member.name}</span></p>
                <p className="flex justify-between"><span className="text-slate-400">Member ID</span><span className="font-mono text-[10.5px]">{member.id}</span></p>
                <p className="flex justify-between"><span className="text-slate-400">Product</span><span className="font-medium">{product}</span></p>
                <p className="flex justify-between"><span className="text-slate-400">Amount</span><span className="num font-medium">{peso(p)}</span></p>
                <p className="flex justify-between"><span className="text-slate-400">Term</span><span className="font-medium">{term} months</span></p>
                <p className="flex justify-between"><span className="text-slate-400">Interest rate</span><span className="font-medium">{selected.rate}% p.a.</span></p>
                <p className="flex justify-between"><span className="text-slate-400">Est. amortization</span><span className="num font-medium">{peso(amort)}</span></p>
                <p className="flex justify-between"><span className="text-slate-400">Co-maker</span><span className="font-medium">Ramon D. Dela Cruz</span></p>
              </div>
            </div>
            <label className="flex items-start gap-2 rounded-xl border border-slate-200 p-3 text-[11px] text-slate-500">
              <input type="checkbox" className="mt-0.5 accent-brand-600" defaultChecked />
              I authorize the cooperative to verify my information, run a credit check and share my application with the Credit Committee. I certify that all information is true.
            </label>
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] text-amber-800">DEMO: Submitting creates a sample application only; no real loan is processed.</p>
          </div>
        )}
      </div>

      <div className="mt-3 flex justify-between">
        <Button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>Back</Button>
        {step < 2 ? (
          <Button variant="primary" onClick={() => setStep((s) => s + 1)}>Continue</Button>
        ) : (
          <Button variant="primary" icon={<Send size={13} />} onClick={() => { setDone(true); toast({ tone: 'success', title: 'Application submitted (demo)', message: 'LA-2026-0148 created for credit investigation.' }) }}>Submit application</Button>
        )}
      </div>
    </div>
  )
}

/* -------------------------------- Payments -------------------------------- */

export function PortalPayments() {
  const toast = useToast()
  const payments = [
    { or: 'OR-448201', date: '2025-12-05', applied: 'Loan amortization #1 · LN-2025-0418', amount: 6643.81, method: 'Cash', status: 'Posted' },
    { or: 'OR-447521', date: '2025-11-15', applied: 'Loan amortization #1 · LN-2025-0418', amount: 6643.81, method: 'Cash', status: 'Posted' },
    { or: 'OR-447890', date: '2025-11-28', applied: 'Share capital contribution', amount: 10000, method: 'Salary deduction', status: 'Posted' },
    { or: 'OR-447201', date: '2025-10-28', applied: 'Share capital contribution', amount: 5000, method: 'Cash', status: 'Posted' },
    { or: 'OR-446812', date: '2025-10-15', applied: 'Loan amortization · prior loan', amount: 3842.1, method: 'Cash', status: 'Posted' },
    { or: 'OR-446210', date: '2025-09-30', applied: 'Savings deposit', amount: 5000, method: 'Bank transfer', status: 'Posted' },
  ]
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold text-slate-900">Payment History</h1>
          <p className="text-[11.5px] text-slate-500">Receipts for all payments made to the cooperative</p>
        </div>
        <Button size="sm" icon={<Download size={13} />} onClick={() => toast({ tone: 'info', title: 'Statement download', message: 'PDF export is simulated in this demo.' })}>Download statement</Button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <PortalStat label="Paid YTD" value={peso(37129.72)} hint="Loans, shares, savings" icon={<Receipt size={14} />} />
        <PortalStat label="Last payment" value={peso(6643.81)} hint="Dec 5 · OR-448201" icon={<CheckCircle2 size={14} />} tone="bg-emerald-50 text-emerald-600" />
        <PortalStat label="Next due" value={shortDate(nextDue)} hint="Loan amortization" icon={<CalendarClock size={14} />} tone="bg-amber-50 text-amber-600" />
        <PortalStat label="Receipts on file" value="6" hint="Last 12 months" icon={<FileText size={14} />} tone="bg-sky-50 text-sky-600" />
      </div>
      <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11.5px]">
            <thead><tr className="table-head border-b border-slate-200"><th className="px-4 py-2">OR number</th><th className="px-3 py-2">Date</th><th className="px-3 py-2">Applied to</th><th className="px-3 py-2">Method</th><th className="px-3 py-2 text-right">Amount</th><th className="px-3 py-2">Status</th><th className="px-3 py-2 text-right">Receipt</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((p) => (
                <tr key={p.or} className="hover:bg-slate-50/60">
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[10.5px] text-slate-500">{p.or}</td>
                  <td className="px-3 py-2.5 text-slate-400">{shortDate(p.date)}</td>
                  <td className="px-3 py-2.5 text-slate-600">{p.applied}</td>
                  <td className="px-3 py-2.5 text-slate-500">{p.method}</td>
                  <td className="num px-3 py-2.5 text-right font-medium text-slate-700">{peso(p.amount)}</td>
                  <td className="px-3 py-2.5"><Badge tone="positive">{p.status}</Badge></td>
                  <td className="px-3 py-2.5 text-right"><button onClick={() => toast({ tone: 'info', title: 'Receipt preview', message: `${p.or} · preview is simulated.` })} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-brand-600"><FileText size={13} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------- Statements ------------------------------- */

const statements = [
  { id: 'SAV', name: 'Savings Account Statement', desc: 'Regular savings and time deposit activity', icon: Wallet, period: 'Nov 1 – Nov 30, 2025' },
  { id: 'LOAN', name: 'Loan Statement', desc: 'Amortization and payments for LN-2025-0418', icon: HandCoins, period: 'As of Dec 5, 2025' },
  { id: 'SHARE', name: 'Share Capital Statement', desc: 'Contributions, dividends and certificates', icon: Landmark, period: 'As of Dec 5, 2025' },
  { id: 'GS', name: 'Certificate of Good Standing', desc: 'Certification for employment or visa purposes', icon: ShieldCheck, period: 'Requested Dec 2, 2025' },
]

export function PortalStatements() {
  const toast = useToast()
  const [preview, setPreview] = useState<(typeof statements)[number] | null>(null)
  const [period, setPeriod] = useState('2025-11')
  const periodText = { '2025-11': 'Nov 1 – Nov 30, 2025', '2025-10': 'Oct 1 – Oct 31, 2025', '2025-09': 'Sep 1 – Sep 30, 2025' }[period] ?? period
  const statementRows = portalTxns.filter((t) => t.date.startsWith(period))
  const shownRows = statementRows.length > 0 ? statementRows : portalTxns.slice(0, 6)
  const endingBalance = shownRows[0]?.balance ?? member.savings
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold text-slate-900">Statements</h1>
          <p className="text-[11.5px] text-slate-500">Preview or download your account statements and certificates</p>
        </div>
        <label className="flex items-center gap-2 text-[10.5px] text-slate-500">
          Statement period
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-[11px] text-slate-600 outline-none focus:border-brand-400">
            <option value="2025-11">November 2025</option>
            <option value="2025-10">October 2025</option>
            <option value="2025-09">September 2025</option>
          </select>
        </label>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {statements.map((s) => (
          <div key={s.id} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><s.icon size={16} /></span>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-semibold text-slate-800">{s.name}</p>
                <p className="mt-0.5 text-[10.5px] text-slate-400">{s.desc}</p>
                <p className="mt-1 text-[9.5px] text-slate-400">Period: {s.period}</p>
              </div>
            </div>
            <div className="mt-3 flex gap-1.5 border-t border-slate-100 pt-2.5">
              <Button size="xs" variant="primary" icon={<FileText size={11} />} onClick={() => setPreview(s)}>Preview</Button>
              <Button size="xs" icon={<Download size={11} />} onClick={() => toast({ tone: 'info', title: 'Download queued', message: `${s.name} · PDF generation is simulated.` })}>Download</Button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={!!preview}
        onClose={() => setPreview(null)}
        title={preview?.name ?? ''}
        description="Statement preview · Demo document"
        size="lg"
        footer={<><Button onClick={() => setPreview(null)}>Close</Button><Button variant="primary" icon={<Printer size={13} />} onClick={() => { toast({ tone: 'success', title: 'Print dialog (demo)', message: 'The statement was sent to the print simulation.' }); setPreview(null) }}>Print</Button></>}
      >
        <div className="print-area rounded-md border border-slate-200 p-6 text-[11px]">
          <div className="flex items-start justify-between border-b-2 border-navy-900 pb-2">
            <div><div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-[13px] font-black text-white">L</span><div><p className="text-[11px] font-bold text-navy-900">LOFT COMMUNITY MULTI-PURPOSE COOPERATIVE</p><p className="text-[8.5px] text-slate-500">San Fernando City, La Union</p></div></div></div>
            <div className="text-right"><p className="text-[10px] font-bold uppercase tracking-wide">Statement (Demo)</p><p className="text-[8.5px] text-slate-500">{preview?.id === 'GS' ? preview.period : periodText}</p></div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1 text-[10px]">
            <p><span className="text-slate-400">Member:</span> <span className="font-medium">{member.name}</span></p>
            <p><span className="text-slate-400">Member ID:</span> {member.id}</p>
            <p><span className="text-slate-400">Branch:</span> {member.branch}</p>
            <p><span className="text-slate-400">Date generated:</span> Dec 19, 2026</p>
          </div>
          <table className="mt-3 w-full border-collapse text-[10px]">
            <thead><tr className="border-y border-slate-300 text-[8.5px] uppercase text-slate-500"><th className="py-1 text-left">Date</th><th className="py-1 text-left">Particulars</th><th className="py-1 text-left">Reference</th><th className="py-1 text-right">Amount</th><th className="py-1 text-right">Balance</th></tr></thead>
            <tbody>
              {shownRows.map((t) => (
                <tr key={t.id} className="border-b border-slate-100"><td className="py-0.5">{shortDate(t.date)}</td><td className="py-0.5">{t.desc}</td><td className="py-0.5 font-mono text-[8.5px]">{t.ref}</td><td className="num py-0.5 text-right">{peso(t.amount)}</td><td className="num py-0.5 text-right">{peso(t.balance)}</td></tr>
              ))}
              <tr className="border-y border-slate-300 font-semibold"><td className="py-1" colSpan={4}>ENDING BALANCE</td><td className="num py-1 text-right">{peso(endingBalance)}</td></tr>
            </tbody>
          </table>
          <p className="mt-2 text-[8px] leading-relaxed text-slate-400">This is a demo statement generated for presentation purposes. It is not an official accounting document. For questions, contact {member.branch} or email info@loftcoop.demo.</p>
          <div className="mt-5 flex justify-between text-[8.5px] text-slate-500"><span className="border-t border-slate-400 pt-1">Member signature</span><span className="border-t border-slate-400 pt-1">Authorized officer</span></div>
        </div>
      </Modal>
    </div>
  )
}

/* ------------------------------ Announcements ------------------------------ */

export function PortalAnnouncements() {
  const [category, setCategory] = useState('All')
  const [open, setOpen] = useState<(typeof ANNOUNCEMENTS)[number] | null>(null)
  const cats = ['All', ...Array.from(new Set(ANNOUNCEMENTS.map((a) => a.category)))]
  const rows = ANNOUNCEMENTS.filter((a) => category === 'All' || a.category === category)
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold text-slate-900">Announcements</h1>
          <p className="text-[11.5px] text-slate-500">Notices, advisories and updates from your cooperative</p>
        </div>
        <div className="flex gap-1">
          {cats.map((c) => <button key={c} onClick={() => setCategory(c)} className={`rounded-full px-2.5 py-1 text-[10.5px] font-medium ${category === c ? 'bg-navy-900 text-white' : 'bg-white text-slate-500 ring-1 ring-inset ring-slate-200 hover:bg-slate-50'}`}>{c}</button>)}
        </div>
      </div>
      <div className="mt-3 space-y-2.5">
        {rows.map((a, i) => (
          <button key={a.id} onClick={() => setOpen(a)} className="block w-full rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition hover:border-brand-200 hover:shadow-sm">
            <div className="flex items-start gap-3">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${i === 0 ? 'bg-brand-50 text-brand-600' : 'bg-slate-50 text-slate-400'}`}><Megaphone size={16} /></span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[12.5px] font-semibold text-slate-800">{a.title}</p>
                  {i === 0 && <Badge tone="info">New</Badge>}
                  <Badge tone="neutral">{a.category}</Badge>
                </div>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500">{a.body}</p>
                <p className="mt-1.5 text-[9.5px] text-slate-400">{shortDate(a.date)} · For {a.audience}</p>
              </div>
              <ChevronRight size={15} className="mt-1 shrink-0 text-slate-300" />
            </div>
          </button>
        ))}
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.title ?? ''} description={`${open?.category} · ${open ? shortDate(open.date) : ''} · For ${open?.audience}`} size="md" footer={<Button variant="primary" onClick={() => setOpen(null)}>Close</Button>}>
        <p className="text-[12px] leading-relaxed text-slate-600">{open?.body}</p>
        <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-[10.5px] text-slate-400">Posted by the Cooperative Communications Office · Demo announcement</p>
      </Modal>
    </div>
  )
}

/* ----------------------------- Service requests ---------------------------- */

export function PortalServiceRequests() {
  const toast = useToast()
  const [tickets, setTickets] = useState(SERVICE_REQUESTS)
  const [type, setType] = useState('Statement of Account')
  const [subject, setSubject] = useState('')
  const [details, setDetails] = useState('')

  const submit = () => {
    if (!subject.trim()) {
      toast({ tone: 'error', title: 'Subject is required', message: 'Briefly describe what you need.' })
      return
    }
    const t = { id: `SR-2025-0${422 + tickets.length}`, type, subject, date: '2025-12-19', status: 'Submitted', assignee: 'Unassigned' }
    setTickets((prev) => [t, ...prev])
    setSubject('')
    setDetails('')
    toast({ tone: 'success', title: 'Service request submitted (demo)', message: `${t.id} · we will respond within 1–2 working days.` })
  }

  return (
    <div>
      <div>
        <h1 className="text-[18px] font-semibold text-slate-900">Service Requests</h1>
        <p className="text-[11.5px] text-slate-500">Request statements, certificates, account changes or assistance</p>
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-[340px_1fr]">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <h2 className="flex items-center gap-1.5 text-[12.5px] font-semibold text-slate-800"><LifeBuoy size={14} className="text-brand-600" /> New request</h2>
          <div className="mt-3 space-y-3">
            <Field label="Request type"><select className="field-input" value={type} onChange={(e) => setType(e.target.value)}>{['Statement of Account', 'Certificate Request', 'Account Inquiry', 'Update Details', 'Complaint', 'Other Assistance'].map((o) => <option key={o}>{o}</option>)}</select></Field>
            <Field label="Subject" required><input className="field-input" placeholder="Short summary of your request" value={subject} onChange={(e) => setSubject(e.target.value)} /></Field>
            <Field label="Details"><textarea rows={4} className="field-input resize-none" placeholder="Describe your request…" value={details} onChange={(e) => setDetails(e.target.value)} /></Field>
            <Field label="Attachment" hint="Optional · demo only"><button type="button" className="flex h-8 w-full items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-2.5 text-[10.5px] text-slate-400 hover:border-brand-300 hover:text-brand-600"><Paperclip size={11} /> Attach a file…</button></Field>
            <Button variant="primary" className="w-full" icon={<Send size={13} />} onClick={submit}>Submit request</Button>
          </div>
          <p className="mt-2 flex items-start gap-1 text-[9.5px] leading-snug text-slate-400"><ShieldCheck size={10} className="mt-0.5 shrink-0" /> Requests are handled in 1–2 working days. Sensitive changes may require a branch visit.</p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
            <h2 className="text-[12.5px] font-semibold text-slate-800">My requests</h2>
            <Badge tone="neutral">{tickets.length} tickets</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11.5px]">
              <thead><tr className="table-head border-b border-slate-200"><th className="px-4 py-2">Ticket</th><th className="px-3 py-2">Type</th><th className="px-3 py-2">Subject</th><th className="px-3 py-2">Date</th><th className="px-3 py-2">Assignee</th><th className="px-3 py-2">Status</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {tickets.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/60">
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[10px] text-slate-500">{t.id}</td>
                    <td className="px-3 py-2.5 text-slate-500">{t.type}</td>
                    <td className="px-3 py-2.5 text-slate-700">{t.subject}</td>
                    <td className="px-3 py-2.5 text-slate-400">{shortDate(t.date)}</td>
                    <td className="px-3 py-2.5 text-slate-500">{t.assignee}</td>
                    <td className="px-3 py-2.5"><Badge>{t.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 bg-slate-50/50 px-4 py-2 text-[10px] text-slate-400">
            <ClipboardPen size={11} /> Tip: include your Member ID {member.id} for faster service. <span className="ml-auto flex items-center gap-1"><X size={10} /> No request is sent outside this demo.</span>
          </div>
        </div>
      </div>
    </div>
  )
}
