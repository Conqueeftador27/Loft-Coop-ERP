import { Calculator, ChevronRight, FileText, Package, ShieldCheck, ShoppingBag, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { peso, shortDate } from '../../lib/format'
import { activeInstallmentBalance, creditLimit, creditUsed, installmentAppsFor, installmentItem, memberById, savingsFor, useDemo } from '../../store/demoStore'
import type { InstallmentApplication, InstallmentItem } from '../../store/demoStore'
import { Badge, Button, Field, Modal, Progress, useToast } from '../../components/ui'
import { DocLetterhead, DocModal, MCard, MPageHeader, MStat } from './MemberApp'

const TABS = ['Shop', 'My Applications', 'My Contracts'] as const

const addMonths = (iso: string, months: number) => {
  const d = new Date(`${iso}T00:00:00`)
  d.setMonth(d.getMonth() + months)
  return d.toISOString().slice(0, 10)
}

const scheduleFor = (app: InstallmentApplication) => {
  const r = app.rate / 100 / 12
  const amort = app.monthlyAmortization
  let bal = app.principal
  return Array.from({ length: app.term }, (_, i) => {
    const interest = Math.round(bal * r * 100) / 100
    const principal = Math.min(bal, Math.round((amort - interest) * 100) / 100)
    bal = Math.max(0, Math.round((bal - principal) * 100) / 100)
    return { no: i + 1, due: addMonths(app.releasedAt ?? app.appliedAt, i + 1), amort, interest, principal, balance: bal }
  })
}

export function MemberInstallments() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const member = memberById(state, state.memberSessionId)!
  const apps = installmentAppsFor(state, member)
  const contracts = apps.filter((a) => a.status === 'Active' || a.status === 'Fully Paid')
  const limit = creditLimit(state, member)
  const used = creditUsed(state, member) + activeInstallmentBalance(state, member)
  const available = Math.max(0, limit - used)

  const [tab, setTab] = useState<(typeof TABS)[number]>('Shop')
  const [category, setCategory] = useState('All')
  const [selected, setSelected] = useState<InstallmentItem | null>(null)
  const [term, setTerm] = useState(12)
  const [payTarget, setPayTarget] = useState<InstallmentApplication | null>(null)
  const [payAmount, setPayAmount] = useState('')
  const [sourceAccount, setSourceAccount] = useState(savingsFor(state, member)[0]?.id ?? '')
  const [statement, setStatement] = useState<InstallmentApplication | null>(null)

  const categories = ['All', ...Array.from(new Set(state.installmentItems.map((i) => i.category)))]
  const items = state.installmentItems.filter((i) => category === 'All' || i.category === category)

  const plan = useMemo(() => {
    if (!selected) return null
    const down = Math.round(selected.cashPrice * (selected.downPaymentPct / 100))
    const principal = selected.cashPrice - down
    const r = selected.rate / 100 / 12
    const amort = r === 0 ? principal / term : (principal * r) / (1 - Math.pow(1 + r, -term))
    return { down, principal, amort: Math.round(amort * 100) / 100, total: Math.round(amort * term * 100) / 100 }
  }, [selected, term])

  const apply = () => {
    if (!selected) return
    dispatch({ type: 'APPLY_INSTALLMENT', memberId: member.id, itemId: selected.id, term })
    toast({ tone: 'success', title: 'Installment application submitted', message: 'It now appears in the ERP Installment Financing queue (demo).' })
    setSelected(null)
    setTab('My Applications')
  }

  const pay = () => {
    if (!payTarget) return
    const amount = Number(payAmount) || 0
    if (amount <= 0) {
      toast({ tone: 'error', title: 'Invalid amount' })
      return
    }
    dispatch({ type: 'PAY_INSTALLMENT', appId: payTarget.id, amount, orNo: `OR-${450100 + state.ledger.length}`, method: 'Savings account', sourceAccountId: sourceAccount || undefined })
    toast({ tone: 'success', title: 'Installment payment posted (demo)', message: `${peso(amount)} applied · accounting entry created.` })
    setPayTarget(null)
  }

  return (
    <div>
      <MPageHeader title="Installment Shop" subtitle="Purchase appliances, electronics, motorcycles and more through your cooperative, payable in installments" />
      <div className="mb-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <MStat label="Credit limit" value={peso(limit)} hint="Based on share capital" icon={<ShieldCheck size={12} />} />
        <MStat label="Used" value={peso(used)} hint="Store credit + installments" icon={<ShoppingBag size={12} />} tone="bg-amber-50 text-amber-600" />
        <MStat label="Available" value={peso(available)} hint="For new applications" icon={<Wallet size={12} />} tone="bg-emerald-50 text-emerald-600" />
        <MStat label="Active contracts" value={String(contracts.filter((c) => c.status === 'Active').length)} hint={`Balance ${peso(activeInstallmentBalance(state, member))}`} icon={<Package size={12} />} tone="bg-violet-50 text-violet-600" />
      </div>

      <div className="mb-3 flex gap-1 overflow-x-auto rounded-xl bg-white p-1 ring-1 ring-slate-200">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-[11px] font-medium transition ${tab === t ? 'bg-brand-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>
            {t} {t === 'My Applications' && apps.length > 0 ? `(${apps.length})` : t === 'My Contracts' && contracts.length > 0 ? `(${contracts.length})` : ''}
          </button>
        ))}
      </div>

      {tab === 'Shop' && (
        <div>
          <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
            {categories.map((c) => (
              <button key={c} onClick={() => setCategory(c)} className={`rounded-full px-2.5 py-1 text-[10.5px] font-medium ${category === c ? 'bg-navy-900 text-white' : 'bg-white text-slate-500 ring-1 ring-inset ring-slate-200 hover:bg-slate-50'}`}>{c}</button>
            ))}
            <span className="ml-auto text-[9.5px] text-slate-400">Down payment and monthly amortization shown per item</span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const down = Math.round(item.cashPrice * (item.downPaymentPct / 100))
              const principal = item.cashPrice - down
              const r = item.rate / 100 / 12
              const t = Math.min(12, item.maxTerm)
              const amort = r === 0 ? principal / t : (principal * r) / (1 - Math.pow(1 + r, -t))
              return (
                <button key={item.id} onClick={() => { setSelected(item); setTerm(Math.min(12, item.maxTerm)) }} className="group flex flex-col rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition hover:-translate-y-px hover:border-brand-300 hover:shadow-sm">
                  <div className="flex items-start justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Package size={16} /></span>
                    <Badge tone={item.stock > 0 ? 'positive' : 'danger'}>{item.stock > 0 ? `${item.stock} available` : 'Out of stock'}</Badge>
                  </div>
                  <p className="mt-2 text-[12.5px] font-semibold text-slate-800">{item.name}</p>
                  <p className="text-[9.5px] text-slate-400">{item.brand} · {item.category}</p>
                  <p className="num mt-1.5 text-[15px] font-semibold text-navy-900">{peso(item.cashPrice)}</p>
                  <p className="mt-0.5 text-[9.5px] text-slate-500">or <span className="font-semibold text-emerald-600">{peso(amort)}</span>/month for {t} months</p>
                  <p className="text-[8.5px] text-slate-400">Down payment {item.downPaymentPct}% · {item.rate}% interest</p>
                  <span className="mt-2 flex items-center gap-0.5 text-[9.5px] font-medium text-brand-600">View plans <ChevronRight size={10} /></span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'My Applications' && (
        <MCard title="My installment applications" subtitle="Tracked by the ERP Installment Financing desk">
          {apps.length === 0 ? <p className="py-6 text-center text-[10.5px] text-slate-400">No applications yet. Browse the shop to apply.</p> : (
            <div className="space-y-2">
              {apps.map((a) => {
                const item = installmentItem(state, a.itemId)
                return (
                  <div key={a.id} className="rounded-xl border border-slate-200 p-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div><p className="text-[11.5px] font-semibold text-slate-800">{item?.name ?? 'Item'}</p><p className="text-[9px] text-slate-400">{a.id} · applied {shortDate(a.appliedAt)} · {a.term} months</p></div>
                      <Badge>{a.status}</Badge>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {[['Cash price', peso(item?.cashPrice ?? 0)], ['Down payment', peso(a.downPayment)], ['Financed', peso(a.principal)], ['Monthly', peso(a.monthlyAmortization)]].map(([x, y]) => (
                        <div key={x}><p className="text-[8.5px] uppercase tracking-wide text-slate-400">{x}</p><p className="num text-[10.5px] font-semibold text-slate-700">{y}</p></div>
                      ))}
                    </div>
                    {a.contractNo && <p className="mt-1 text-[9px] text-slate-400">Contract <span className="font-mono">{a.contractNo}</span> · balance {peso(a.balance)}</p>}
                  </div>
                )
              })}
            </div>
          )}
        </MCard>
      )}

      {tab === 'My Contracts' && (
        <div className="space-y-3">
          {contracts.length === 0 && <MCard><p className="py-6 text-center text-[10.5px] text-slate-400">No active installment contracts.</p></MCard>}
          {contracts.map((a) => {
            const item = installmentItem(state, a.itemId)
            const sched = scheduleFor(a)
            const paidCount = Math.min(a.term, Math.ceil(a.paidToDate / a.monthlyAmortization))
            return (
              <MCard key={a.id} title={item?.name ?? 'Contract'} subtitle={`${a.contractNo ?? a.id} · released ${a.releasedAt ? shortDate(a.releasedAt) : 'pending'}`} action={<Badge tone={a.status === 'Active' ? 'positive' : 'neutral'}>{a.status}</Badge>}>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[['Balance', peso(a.balance)], ['Monthly', peso(a.monthlyAmortization)], ['Paid to date', peso(a.paidToDate)], ['Next due', a.status === 'Active' ? shortDate(addMonths(a.releasedAt ?? a.appliedAt, paidCount + 1)) : '—']].map(([x, y]) => (
                    <div key={x}><p className="text-[8.5px] uppercase tracking-wide text-slate-400">{x}</p><p className="num text-[11.5px] font-semibold text-slate-800">{y}</p></div>
                  ))}
                </div>
                <div className="mt-2">
                  <div className="mb-1 flex justify-between text-[9px] text-slate-400"><span>Payment progress</span><span>{paidCount} of {a.term} months</span></div>
                  <Progress value={(paidCount / a.term) * 100} tone="bg-brand-500" />
                </div>
                {a.status === 'Active' && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Button size="xs" variant="primary" icon={<Wallet size={11} />} onClick={() => { setPayTarget(a); setPayAmount(String(a.monthlyAmortization)) }}>Pay installment</Button>
                    <Button size="xs" icon={<FileText size={11} />} onClick={() => setStatement(a)}>Statement</Button>
                  </div>
                )}
                <div className="mt-2 max-h-[180px] overflow-auto rounded-lg border border-slate-100">
                  <table className="w-full text-left text-[10px]">
                    <thead className="table-head sticky top-0"><tr><th className="px-2 py-1">#</th><th className="px-2 py-1">Due</th><th className="px-2 py-1 text-right">Amortization</th><th className="px-2 py-1 text-right">Interest</th><th className="px-2 py-1 text-right">Principal</th><th className="px-2 py-1 text-right">Balance</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {sched.slice(0, 8).map((s) => (
                        <tr key={s.no} className={s.no <= paidCount ? 'bg-emerald-50/40' : s.no === paidCount + 1 ? 'bg-amber-50/50' : ''}>
                          <td className="px-2 py-0.5 text-slate-400">{s.no}</td><td className="px-2 py-0.5">{shortDate(s.due)}</td><td className="num px-2 py-0.5 text-right">{peso(s.amort)}</td><td className="num px-2 py-0.5 text-right text-slate-400">{peso(s.interest)}</td><td className="num px-2 py-0.5 text-right">{peso(s.principal)}</td><td className="num px-2 py-0.5 text-right font-medium">{peso(s.balance)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </MCard>
            )
          })}
        </div>
      )}

      {/* Item detail / plan modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.name ?? 'Item'}
        description={selected ? `${selected.brand} · ${selected.category} · ${selected.warehouse}` : undefined}
        size="md"
        footer={<><Button onClick={() => setSelected(null)}>Cancel</Button><Button variant="primary" disabled={!selected || (plan?.principal ?? 0) > available || member.status !== 'Active'} onClick={apply}>Apply for installment</Button></>}
      >
        {selected && plan && (
          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand-600 ring-1 ring-inset ring-slate-200"><Package size={18} /></span>
              <div><p className="text-[11.5px] font-semibold text-slate-800">{selected.name}</p><p className="text-[10px] text-slate-500">{selected.specs}</p><p className="text-[9.5px] text-slate-400">Stock: {selected.stock} unit(s) · {selected.status}</p></div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10.5px] sm:grid-cols-4">
              {[['Cash price', peso(selected.cashPrice)], ['Down payment', peso(plan.down)], ['Financed', peso(plan.principal)], ['Interest rate', `${selected.rate}% p.a.`]].map(([a, b]) => (
                <div key={a} className="rounded-lg border border-slate-100 p-2"><p className="text-[8.5px] uppercase tracking-wide text-slate-400">{a}</p><p className="num font-semibold text-slate-700">{b}</p></div>
              ))}
            </div>
            <div>
              <p className="mb-1 text-[10px] font-medium text-slate-500">Choose a term</p>
              <div className="flex flex-wrap gap-1.5">
                {[6, 12, 18, 24, 36].filter((t) => t <= selected.maxTerm).map((t) => (
                  <button key={t} onClick={() => setTerm(t)} className={`rounded-lg border px-3 py-1 text-[10.5px] font-medium ${term === t ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}>{t} months</button>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-brand-100 bg-brand-50/50 p-3">
              <p className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wide text-brand-700"><Calculator size={10} /> Monthly amortization</p>
              <p className="num text-[22px] font-semibold text-brand-900">{peso(plan.amort)}</p>
              <p className="text-[9px] text-brand-700/60">{term} months · total payable {peso(plan.total)} · first payment one month after release</p>
            </div>
            {member.status !== 'Active' ? (
              <p className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-[10px] text-rose-700">Your membership must be active to apply.</p>
            ) : plan.principal > available ? (
              <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[10px] text-amber-800">Financed amount exceeds your available credit of {peso(available)}. Pay down existing credit or increase share capital.</p>
            ) : (
              <p className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[10px] text-emerald-800">Eligible · available credit {peso(available)}. Applications are reviewed by the ERP before release.</p>
            )}
          </div>
        )}
      </Modal>

      {/* Pay modal */}
      <Modal open={!!payTarget} onClose={() => setPayTarget(null)} title="Pay installment" description={payTarget ? `${payTarget.contractNo} · balance ${peso(payTarget.balance)}` : undefined} size="sm" footer={<><Button onClick={() => setPayTarget(null)}>Cancel</Button><Button variant="primary" onClick={pay}>Post payment</Button></>}>
        <div className="space-y-3">
          <Field label="Amount (₱)"><input className="field-input num" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} /></Field>
          <Field label="Pay from">
            <select className="field-input" value={sourceAccount} onChange={(e) => setSourceAccount(e.target.value)}>
              {savingsFor(state, member).map((a) => <option key={a.id} value={a.id}>{a.type} · {a.id} · {peso(a.balance)}</option>)}
            </select>
          </Field>
          <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[9.5px] text-amber-800">Simulated payment. Interest is recognized first, then principal, and a balanced journal entry is posted.</p>
        </div>
      </Modal>

      {/* Statement */}
      <DocModal open={!!statement} onClose={() => setStatement(null)} title="Installment Contract Statement" subtitle="Demo document · printable">
        {statement && (
          <>
            <DocLetterhead title="Installment Contract Statement" period={`Contract ${statement.contractNo ?? statement.id}`} member={member} />
            <div className="mt-2 grid grid-cols-2 gap-1 text-[10px]">
              <p><span className="text-slate-400">Item:</span> {installmentItem(state, statement.itemId)?.name}</p>
              <p><span className="text-slate-400">Term:</span> {statement.term} months</p>
              <p><span className="text-slate-400">Cash price:</span> {peso(installmentItem(state, statement.itemId)?.cashPrice ?? 0)}</p>
              <p><span className="text-slate-400">Down payment:</span> {peso(statement.downPayment)}</p>
              <p><span className="text-slate-400">Financed:</span> {peso(statement.principal)}</p>
              <p><span className="text-slate-400">Interest rate:</span> {statement.rate}% p.a.</p>
              <p><span className="text-slate-400">Monthly:</span> {peso(statement.monthlyAmortization)}</p>
              <p><span className="text-slate-400">Released:</span> {statement.releasedAt ? shortDate(statement.releasedAt) : '—'}</p>
            </div>
            <table className="mt-2 w-full border-collapse text-[10px]">
              <tbody>
                {[['Total contract price', peso(statement.principal + statement.downPayment)], ['Down payment received', peso(statement.downPayment)], ['Total paid to date', peso(statement.paidToDate)], ['Outstanding balance', peso(statement.balance)]].map(([a, b]) => (
                  <tr key={a} className="border-b border-slate-100"><td className="py-1 text-slate-500">{a}</td><td className="num py-1 text-right font-medium">{b}</td></tr>
                ))}
                <tr className="border-y border-slate-300 font-semibold"><td className="py-1.5">REMAINING BALANCE</td><td className="num py-1.5 text-right">{peso(statement.balance)}</td></tr>
              </tbody>
            </table>
            <p className="mt-2 text-[8px] leading-relaxed text-slate-400">Demo document only. Not a legal contract or official receipt. Installment terms are illustrative and subject to cooperative approval.</p>
            <div className="mt-5 flex justify-between text-[8.5px] text-slate-500"><span className="border-t border-slate-400 pt-1">Member signature</span><span className="border-t border-slate-400 pt-1">Authorized officer</span></div>
          </>
        )}
      </DocModal>
    </div>
  )
}
