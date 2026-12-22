import { Banknote, CreditCard, Minus, Plus, Printer, ScanBarcode, Search, ShieldCheck, ShoppingCart, Store, Trash2, UserRound, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge, Button, Field, Modal, useToast } from '../../components/ui'
import { peso } from '../../lib/format'
import { DEMO_NOW, creditLimit, creditUsed, useDemo } from '../../store/demoStore'
import type { PosLine, PosSale } from '../../store/demoStore'

export function StorePos() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState<Record<string, number>>({})
  const [memberId, setMemberId] = useState('')
  const [manualDiscount, setManualDiscount] = useState('0')
  const [payment, setPayment] = useState<'Cash' | 'Member Credit'>('Cash')
  const [tendered, setTendered] = useState('')
  const [receipt, setReceipt] = useState<PosSale | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [pin, setPin] = useState('')

  const categories = ['All', ...Array.from(new Set(state.products.map((p) => p.category)))]
  const filtered = state.products.filter((p) => (category === 'All' || p.category === category) && (p.name.toLowerCase().includes(query.toLowerCase()) || p.code.toLowerCase().includes(query.toLowerCase())))
  const member = state.members.find((m) => m.id === memberId)

  const lines: PosLine[] = useMemo(
    () =>
      Object.entries(cart).map(([code, qty]) => {
        const p = state.products.find((x) => x.code === code)!
        return { code, name: p.name, qty, price: p.price, cost: p.cost }
      }),
    [cart, state.products],
  )

  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0)
  const memberDiscount = member ? Math.round(subtotal * (state.settings.posDiscount / 100) * 100) / 100 : 0
  const manual = Math.min(Math.max(0, Number(manualDiscount) || 0), subtotal - memberDiscount)
  const discount = memberDiscount + manual
  const total = Math.max(0, Math.round((subtotal - discount) * 100) / 100)
  const vat = Math.round((total - total / (1 + state.settings.vatRate / 100)) * 100) / 100
  const availableCredit = member ? creditLimit(state, member) - creditUsed(state, member) : 0
  const openShift = state.shifts.find((s) => s.status === 'Open')

  const add = (code: string) => {
    const p = state.products.find((x) => x.code === code)!
    setCart((c) => {
      const current = c[code] ?? 0
      if (current >= p.stock) {
        toast({ tone: 'warning', title: 'Stock limit', message: `Only ${p.stock} ${p.unit} of ${p.name} available.` })
        return c
      }
      return { ...c, [code]: current + 1 }
    })
  }
  const dec = (code: string) =>
    setCart((c) => {
      const next = { ...c }
      if ((next[code] ?? 0) <= 1) delete next[code]
      else next[code] -= 1
      return next
    })

  const scan = () => {
    const found = state.products.find((p) => p.code.toLowerCase() === query.trim().toLowerCase() || p.name.toLowerCase() === query.trim().toLowerCase())
    if (found) {
      add(found.code)
      setQuery('')
    } else if (query.trim()) {
      toast({ tone: 'warning', title: 'Barcode not found', message: 'Try a product code such as PRD-1001.' })
    }
  }

  const finalize = () => {
    const sale: PosSale = {
      id: `PS-${String(state.posSales.length + 1).padStart(4, '0')}`,
      receiptNo: `POS-${91884 + state.posSales.length}`,
      datetime: DEMO_NOW,
      memberId: member?.id,
      memberName: member?.name,
      cashier: state.storeSession?.name ?? 'Cashier',
      lines,
      subtotal,
      discount,
      tax: vat,
      total,
      payment,
      tendered: payment === 'Cash' ? Number(tendered) || total : total,
      change: payment === 'Cash' ? Math.max(0, (Number(tendered) || total) - total) : 0,
      status: 'Completed',
    }
    dispatch({ type: 'POS_SALE', sale })
    setReceipt(sale)
    setCart({})
    setTendered('')
    setManualDiscount('0')
    setMemberId('')
    setPayment('Cash')
    setAuthOpen(false)
    setPin('')
    toast({ tone: 'success', title: 'Sale completed', message: `${sale.receiptNo} · ${peso(sale.total)} · stock updated in ERP` })
  }

  const checkout = () => {
    if (lines.length === 0) {
      toast({ tone: 'error', title: 'Cart is empty', message: 'Add at least one product.' })
      return
    }
    if (payment === 'Cash' && (Number(tendered) || 0) < total) {
      toast({ tone: 'error', title: 'Insufficient cash', message: `Amount due is ${peso(total)}.` })
      return
    }
    if (payment === 'Member Credit') {
      if (!member) {
        toast({ tone: 'error', title: 'Member required', message: 'Select a member before charging to credit.' })
        return
      }
      if (!state.settings.allowCredit) {
        toast({ tone: 'error', title: 'Member credit disabled', message: 'Credit sales are disabled in Store Administration.' })
        return
      }
      if (total > availableCredit) {
        toast({ tone: 'error', title: 'Credit limit exceeded', message: `Available credit: ${peso(availableCredit)}.` })
        return
      }
      setAuthOpen(true)
      return
    }
    finalize()
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-[18px] font-semibold text-slate-900">Point of Sale</h1>
            <Badge tone="positive" dot>Terminal ST-01</Badge>
            <Badge tone={openShift ? 'info' : 'warning'}>{openShift ? 'Shift open' : 'No open shift'}</Badge>
          </div>
          <p className="text-[11px] text-slate-500">Cashier: {state.storeSession?.name ?? 'Demo cashier'} · Main Store, San Fernando City</p>
        </div>
        <div className="flex gap-1.5">
          <Button size="sm" icon={<Printer size={12} />} onClick={() => toast({ tone: 'info', title: 'X-reading', message: 'Terminal reading is simulated in this demo.' })}>X-Reading</Button>
          <Button size="sm" variant="danger" icon={<X size={12} />} onClick={() => { setCart({}); toast({ tone: 'warning', title: 'Cart cleared' }) }}>Void</Button>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_360px]">
        <div className="rounded-2xl border border-slate-200 bg-white p-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="relative min-w-[200px] flex-1">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && scan()}
                placeholder="Search product or scan barcode (e.g. PRD-1001)…"
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/60 pl-8 pr-2.5 text-[12px] outline-none focus:border-brand-400 focus:bg-white"
              />
            </div>
            <Button size="sm" icon={<ScanBarcode size={13} />} onClick={scan}>Scan</Button>
          </div>
          <div className="mt-2 flex gap-1 overflow-x-auto pb-1">
            {categories.map((c) => (
              <button key={c} onClick={() => setCategory(c)} className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10.5px] font-medium transition ${category === c ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>{c}</button>
            ))}
          </div>
          <div className="mt-2 grid max-h-[520px] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((p) => {
              const inCart = cart[p.code] ?? 0
              return (
                <button key={p.code} disabled={p.stock === 0} onClick={() => add(p.code)} className={`group relative flex flex-col rounded-xl border p-2.5 text-left transition ${p.stock === 0 ? 'cursor-not-allowed border-slate-100 bg-slate-50 opacity-60' : 'border-slate-200 bg-white hover:-translate-y-px hover:border-brand-300 hover:shadow-sm'}`}>
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-50 text-slate-400 ring-1 ring-inset ring-slate-200 group-hover:bg-brand-50 group-hover:text-brand-600"><Store size={14} /></span>
                  <span className="mt-1.5 line-clamp-2 min-h-[26px] text-[10.5px] font-medium leading-snug text-slate-700">{p.name}</span>
                  <span className="text-[8.5px] text-slate-400">{p.category} · per {p.unit}</span>
                  <span className="mt-1 flex items-center justify-between">
                    <span className="num text-[12px] font-semibold text-navy-900">{peso(p.price)}</span>
                    <span className={`rounded px-1 py-px text-[8px] font-medium ${p.stock === 0 ? 'bg-rose-50 text-rose-600' : p.stock <= p.reorder ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>{p.stock === 0 ? 'Out' : `${p.stock} left`}</span>
                  </span>
                  {inCart > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[9px] font-bold text-white">{inCart}</span>}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white lg:sticky lg:top-16 lg:max-h-[calc(100vh-90px)]">
          <div className="flex items-center justify-between border-b border-slate-200 px-3.5 py-2.5">
            <p className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-800"><ShoppingCart size={14} className="text-brand-600" /> Current sale</p>
            <button onClick={() => setCart({})} className="text-[10px] font-medium text-slate-400 hover:text-rose-500">Clear</button>
          </div>
          <div className="border-b border-slate-100 px-3.5 py-2">
            <label className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Member (optional)</label>
            <div className="relative mt-1">
              <UserRound size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <select value={memberId} onChange={(e) => setMemberId(e.target.value)} className="h-8 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-8 pr-2 text-[11px] text-slate-700 outline-none focus:border-brand-400">
                <option value="">Walk-in customer</option>
                {state.members.slice(0, 10).map((m) => <option key={m.id} value={m.id}>{m.memberNo} · {m.name}</option>)}
              </select>
            </div>
            {member && (
              <div className="mt-1 flex items-center justify-between text-[9px]">
                <span className="font-medium text-emerald-600">Member price −{state.settings.posDiscount}% applied</span>
                <span className="text-slate-400">Credit available: <span className="font-medium text-slate-600">{peso(availableCredit)}</span></span>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-3.5 py-2">
            {lines.length === 0 ? (
              <div className="flex flex-col items-center py-10 text-center">
                <ShoppingCart size={26} className="text-slate-200" />
                <p className="mt-2 text-[11px] font-medium text-slate-400">Cart is empty</p>
                <p className="text-[9.5px] text-slate-300">Select products from the catalog to begin.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {lines.map((l) => (
                  <div key={l.code} className="flex items-center gap-2 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[10.5px] font-medium text-slate-700">{l.name}</p>
                      <p className="text-[9px] text-slate-400">{peso(l.price)} each</p>
                    </div>
                    <div className="flex items-center gap-1 rounded-md border border-slate-200 px-0.5">
                      <button onClick={() => dec(l.code)} className="rounded p-0.5 text-slate-400 hover:bg-slate-100"><Minus size={11} /></button>
                      <span className="num w-5 text-center text-[10px] font-semibold text-slate-700">{l.qty}</span>
                      <button onClick={() => add(l.code)} className="rounded p-0.5 text-slate-400 hover:bg-slate-100"><Plus size={11} /></button>
                    </div>
                    <span className="num w-14 text-right text-[10.5px] font-semibold text-slate-800">{peso(l.price * l.qty)}</span>
                    <button onClick={() => setCart((c) => { const n = { ...c }; delete n[l.code]; return n })} className="text-slate-300 hover:text-rose-500"><Trash2 size={11} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 bg-slate-50/60 px-3.5 py-3">
            <div className="grid grid-cols-2 gap-2 text-[10.5px]">
              <label className="text-slate-500">Manual discount (₱)<input value={manualDiscount} onChange={(e) => setManualDiscount(e.target.value)} className="mt-0.5 h-7 w-full rounded-md border border-slate-200 bg-white px-2 text-[11px] outline-none focus:border-brand-400" inputMode="decimal" /></label>
              <div className="text-right">
                <p className="text-slate-500">VAT ({state.settings.vatRate}%) included</p>
                <p className="num text-[12px] font-medium text-slate-700">{peso(vat)}</p>
              </div>
            </div>
            <div className="mt-2 space-y-0.5 text-[11px]">
              <p className="flex justify-between text-slate-500"><span>Subtotal ({lines.reduce((s, l) => s + l.qty, 0)} items)</span><span className="num text-slate-700">{peso(subtotal)}</span></p>
              <p className="flex justify-between text-slate-500"><span>Discount</span><span className="num text-emerald-600">− {peso(discount)}</span></p>
              <p className="flex justify-between border-t border-dashed border-slate-200 pt-1.5 text-[14px] font-semibold text-slate-900"><span>Total</span><span className="num">{peso(total)}</span></p>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <button onClick={() => setPayment('Cash')} className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[10.5px] font-medium ${payment === 'Cash' ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-500'}`}><Banknote size={12} /> Cash</button>
              <button onClick={() => setPayment('Member Credit')} className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[10.5px] font-medium ${payment === 'Member Credit' ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-500'}`}><CreditCard size={12} /> Member credit</button>
            </div>
            {payment === 'Cash' && (
              <div className="mt-1.5 grid grid-cols-[1fr_auto] items-end gap-2">
                <label className="text-[9.5px] text-slate-500">Cash tendered
                  <input value={tendered} onChange={(e) => setTendered(e.target.value)} placeholder={total.toFixed(2)} className="mt-0.5 h-8 w-full rounded-lg border border-slate-200 bg-white px-2 text-[13px] font-semibold outline-none focus:border-brand-400" inputMode="decimal" />
                </label>
                <div className="text-right"><p className="text-[9px] text-slate-400">Change</p><p className="num text-[14px] font-semibold text-emerald-600">{peso(Math.max(0, (Number(tendered) || 0) - total))}</p></div>
              </div>
            )}
            <Button variant="primary" size="md" className="mt-2 w-full" onClick={checkout}>Complete sale · {peso(total)}</Button>
            <p className="mt-1 text-center text-[8px] text-slate-400">Demo transaction · no real payment is processed</p>
          </div>
        </div>
      </div>

      <Modal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        title="Authorize member credit"
        description="Supervisor authorization is required for credit sales."
        size="sm"
        footer={<><Button onClick={() => setAuthOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => { if (pin === state.settings.creditPin) finalize(); else toast({ tone: 'error', title: 'Invalid authorization PIN', message: 'Hint: the demo PIN is 2468.' }) }}>Authorize & complete</Button></>}
      >
        <div className="space-y-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px]">
            <p className="flex justify-between"><span className="text-slate-500">Member</span><span className="font-medium">{member?.name}</span></p>
            <p className="flex justify-between"><span className="text-slate-500">Member no.</span><span className="font-mono">{member?.memberNo}</span></p>
            <p className="flex justify-between"><span className="text-slate-500">Purchase amount</span><span className="num font-medium">{peso(total)}</span></p>
            <p className="flex justify-between"><span className="text-slate-500">Available credit</span><span className="num font-medium text-emerald-600">{peso(availableCredit)}</span></p>
          </div>
          <Field label="Supervisor authorization PIN" required><input type="password" className="field-input" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="Enter PIN" /></Field>
          <p className="flex items-center gap-1 text-[9.5px] text-slate-400"><ShieldCheck size={10} /> Demo PIN: 2468 · credit sales follow the cooperative's credit policy.</p>
        </div>
      </Modal>

      <Modal
        open={!!receipt}
        onClose={() => setReceipt(null)}
        title="Sale completed"
        description="Demo receipt · stock has been updated in the shared ERP inventory."
        size="sm"
        footer={<><Button icon={<Printer size={13} />} onClick={() => toast({ tone: 'info', title: 'Receipt sent to printer', message: 'Printing is simulated.' })}>Print receipt</Button><Button variant="primary" onClick={() => setReceipt(null)}>New sale</Button></>}
      >
        {receipt && (
          <div className="rounded-lg border border-dashed border-slate-300 p-4 font-mono text-[10px] leading-relaxed text-slate-700">
            <div className="text-center">
              <p className="font-sans text-[12px] font-bold">{state.settings.receiptHeader}</p>
              <p className="text-[8px] text-slate-500">San Fernando City, La Union · Demo terminal</p>
              <p className="mt-1 text-[9px] font-semibold tracking-widest">SALES RECEIPT (DEMO)</p>
            </div>
            <div className="my-2 border-t border-dashed border-slate-300" />
            <p>Receipt: {receipt.receiptNo}</p>
            <p>Date: {receipt.datetime.replace('T', ' ').slice(0, 16)}</p>
            <p>Cashier: {receipt.cashier}</p>
            <p>Customer: {receipt.memberName ?? 'Walk-in'}</p>
            <div className="my-1.5 border-t border-dashed border-slate-300" />
            {receipt.lines.map((l) => (
              <div key={l.code} className="flex justify-between"><span>{l.qty}× {l.name.slice(0, 18)}</span><span>{peso(l.price * l.qty)}</span></div>
            ))}
            <div className="my-1.5 border-t border-dashed border-slate-300" />
            <p className="flex justify-between"><span>Subtotal</span><span>{peso(receipt.subtotal)}</span></p>
            <p className="flex justify-between"><span>Discount</span><span>−{peso(receipt.discount)}</span></p>
            <p className="flex justify-between text-[11px] font-bold"><span>TOTAL</span><span>{peso(receipt.total)}</span></p>
            <p className="flex justify-between"><span>{receipt.payment}</span><span>{peso(receipt.tendered)}</span></p>
            <p className="flex justify-between"><span>Change</span><span>{peso(receipt.change)}</span></p>
            <p className="flex justify-between text-[8.5px] text-slate-400"><span>VAT included</span><span>{peso(receipt.tax)}</span></p>
            <div className="my-1.5 border-t border-dashed border-slate-300" />
            <p className="text-center text-[8.5px]">{state.settings.receiptFooter}</p>
            <p className="mt-1 text-center text-[8px] text-slate-400">DEMO RECEIPT · NOT VALID FOR TAX PURPOSES</p>
          </div>
        )}
      </Modal>
    </div>
  )
}
