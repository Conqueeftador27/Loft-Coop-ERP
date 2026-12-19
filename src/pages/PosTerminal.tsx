import { Banknote, CreditCard, Minus, PauseCircle, Plus, Printer, ScanBarcode, Search, ShoppingCart, Store, Trash2, UserRound, X, CheckCircle2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge, Button, DemoTag, Field, Modal, useToast } from '../components/ui'
import { MEMBERS, PRODUCTS } from '../data/demo'
import { peso } from '../lib/format'

type CartLine = { code: string; name: string; price: number; qty: number; unit: string }

export function PosTerminal() {
  const toast = useToast()
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState<Record<string, number>>({})
  const [member, setMember] = useState('walk-in')
  const [payOpen, setPayOpen] = useState(false)
  const [receiptOpen, setReceiptOpen] = useState(false)
  const [tendered, setTendered] = useState('')
  const [method, setMethod] = useState<'Cash' | 'Member charge'>('Cash')
  const [lastSale, setLastSale] = useState<{ or: string; lines: CartLine[]; subtotal: number; discount: number; total: number; tendered: number; change: number; member: string; method: string } | null>(null)

  const categories = ['All', ...Array.from(new Set(PRODUCTS.map((p) => p.category)))]
  const filtered = PRODUCTS.filter((p) => (category === 'All' || p.category === category) && (p.name.toLowerCase().includes(query.toLowerCase()) || p.code.toLowerCase().includes(query.toLowerCase())))

  const lines: CartLine[] = useMemo(
    () => Object.entries(cart).map(([code, qty]) => {
      const p = PRODUCTS.find((x) => x.code === code)!
      return { code, name: p.name, price: p.price, qty, unit: p.unit }
    }),
    [cart],
  )

  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0)
  const isMember = member !== 'walk-in'
  const discount = isMember ? subtotal * 0.05 : 0
  const total = subtotal - discount

  const add = (code: string, stock: number) => {
    setCart((c) => {
      const current = c[code] ?? 0
      if (current >= stock) {
        toast({ tone: 'warning', title: 'Stock limit reached', message: 'Only the remaining on-hand quantity can be sold in this demo.' })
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

  const clearance = () => {
    setCart({})
    setMember('walk-in')
    setTendered('')
    setMethod('Cash')
  }

  const completeSale = () => {
    const paid = method === 'Member charge' ? total : Number(tendered) || 0
    if (paid < total) {
      toast({ tone: 'error', title: 'Insufficient amount tendered', message: 'Enter an amount equal to or greater than the total.' })
      return
    }
    const sale = {
      or: `POS-${String(91884 + Math.floor(Math.random() * 10))}`,
      lines: [...lines],
      subtotal,
      discount,
      total,
      tendered: paid,
      change: paid - total,
      member: member === 'walk-in' ? 'Walk-in Customer' : MEMBERS.find((m) => m.id === member)?.name ?? 'Member',
      method,
    }
    setLastSale(sale)
    setPayOpen(false)
    setReceiptOpen(true)
    toast({ tone: 'success', title: 'Sale completed (demo)', message: `${sale.or} · ${peso(total)}` })
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-[19px] font-semibold tracking-[-0.01em] text-slate-900">POS Terminal</h1>
            <DemoTag />
            <Badge tone="positive" dot>Shift open</Badge>
          </div>
          <p className="mt-0.5 text-[12px] text-slate-500">Terminal T-01 · Main Office · Cashier: Marlon T. Cabrera · SH-2025-0388</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" icon={<PauseCircle size={13} />} onClick={() => toast({ tone: 'info', title: 'Sale held', message: 'Held sales are resumed from the terminal queue (demo).' })}>Hold Sale</Button>
          <Button size="sm" icon={<Printer size={13} />} onClick={() => toast({ tone: 'info', title: 'X-reading printed', message: 'Terminal X-reading is simulated in this demo.' })}>X-Reading</Button>
          <Button size="sm" variant="danger" icon={<X size={13} />} onClick={() => { setCart({}); toast({ tone: 'warning', title: 'Sale voided', message: 'The current cart was cleared.' }) }}>Void</Button>
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-[1fr_360px]">
        {/* Catalog */}
        <div className="card flex flex-col overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-3 py-2.5">
            <div className="relative min-w-[160px] flex-1">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Scan barcode or search product…" className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50/60 pl-8 pr-2.5 text-[12px] outline-none focus:border-brand-400 focus:bg-white" />
            </div>
            <ScanBarcode size={17} className="text-slate-400" aria-hidden />
            <span className="text-[10px] text-slate-400">{filtered.length} products</span>
          </div>
          <div className="flex gap-1 overflow-x-auto border-b border-slate-100 px-3 py-2">
            {categories.map((c) => (
              <button key={c} onClick={() => setCategory(c)} className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10.5px] font-medium transition ${category === c ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>{c}</button>
            ))}
          </div>
          <div className="grid max-h-[520px] flex-1 grid-cols-2 gap-2 overflow-y-auto p-3 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((p) => {
              const inCart = cart[p.code] ?? 0
              const disabled = p.stock === 0
              return (
                <button
                  key={p.code}
                  disabled={disabled}
                  onClick={() => add(p.code, p.stock)}
                  className={`group relative flex flex-col rounded-lg border p-2.5 text-left transition ${disabled ? 'cursor-not-allowed border-slate-100 bg-slate-50 opacity-60' : 'border-slate-200 bg-white hover:-translate-y-px hover:border-brand-300 hover:shadow-sm'}`}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-50 text-slate-400 ring-1 ring-inset ring-slate-200 group-hover:bg-brand-50 group-hover:text-brand-600"><Store size={15} /></span>
                  <span className="mt-2 line-clamp-2 min-h-[28px] text-[11px] font-medium leading-snug text-slate-700">{p.name}</span>
                  <span className="mt-0.5 text-[9px] text-slate-400">{p.category} · per {p.unit}</span>
                  <span className="mt-1 flex items-center justify-between">
                    <span className="num text-[12px] font-semibold text-navy-900">{peso(p.price)}</span>
                    <span className={`rounded px-1 py-px text-[8.5px] font-medium ${p.stock === 0 ? 'bg-rose-50 text-rose-600' : p.stock <= p.reorder ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>{p.stock === 0 ? 'Out' : `${p.stock} ${p.unit}`}</span>
                  </span>
                  {inCart > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[9.5px] font-bold text-white">{inCart}</span>}
                </button>
              )
            })}
            {filtered.length === 0 && <p className="col-span-full py-10 text-center text-[12px] text-slate-400">No products match your search.</p>}
          </div>
        </div>

        {/* Cart */}
        <div className="card sticky top-20 flex max-h-[calc(100vh-110px)] flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-3.5 py-2.5">
            <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-slate-800"><ShoppingCart size={14} className="text-brand-600" /> Current Sale</p>
            <button onClick={() => setCart({})} className="text-[10px] font-medium text-slate-400 hover:text-rose-500">Clear all</button>
          </div>
          <div className="border-b border-slate-100 px-3.5 py-2">
            <label className="text-[9.5px] font-semibold uppercase tracking-wide text-slate-400">Customer</label>
            <div className="relative mt-1">
              <UserRound size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <select value={member} onChange={(e) => setMember(e.target.value)} className="h-8 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-8 pr-2 text-[11.5px] text-slate-700 outline-none focus:border-brand-400">
                <option value="walk-in">Walk-in Customer</option>
                {MEMBERS.slice(0, 8).map((m) => <option key={m.id} value={m.id}>{m.name} · {m.id}</option>)}
              </select>
            </div>
            {isMember && <p className="mt-1 flex items-center gap-1 text-[9.5px] font-medium text-emerald-600"><CheckCircle2 size={10} /> Member price applied · 5% discount</p>}
          </div>

          <div className="flex-1 overflow-y-auto px-3.5 py-2">
            {lines.length === 0 ? (
              <div className="flex flex-col items-center py-10 text-center">
                <ShoppingCart size={26} className="text-slate-200" />
                <p className="mt-2 text-[11.5px] font-medium text-slate-400">Cart is empty</p>
                <p className="text-[10px] text-slate-300">Select products from the catalog to begin a sale.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {lines.map((l) => (
                  <div key={l.code} className="flex items-center gap-2 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-medium text-slate-700">{l.name}</p>
                      <p className="text-[9.5px] text-slate-400">{peso(l.price)} / {l.unit}</p>
                    </div>
                    <div className="flex items-center gap-1 rounded-md border border-slate-200 px-0.5">
                      <button onClick={() => dec(l.code)} className="rounded p-0.5 text-slate-400 hover:bg-slate-100"><Minus size={11} /></button>
                      <span className="num w-5 text-center text-[10.5px] font-semibold text-slate-700">{l.qty}</span>
                      <button onClick={() => add(l.code, PRODUCTS.find((p) => p.code === l.code)!.stock)} className="rounded p-0.5 text-slate-400 hover:bg-slate-100"><Plus size={11} /></button>
                    </div>
                    <span className="num w-14 text-right text-[11px] font-semibold text-slate-800">{peso(l.price * l.qty)}</span>
                    <button onClick={() => setCart((c) => { const n = { ...c }; delete n[l.code]; return n })} className="text-slate-300 hover:text-rose-500"><Trash2 size={12} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 bg-slate-50/60 px-3.5 py-3">
            <div className="space-y-1 text-[11.5px]">
              <p className="flex justify-between text-slate-500"><span>Subtotal ({lines.reduce((s, l) => s + l.qty, 0)} items)</span><span className="num text-slate-700">{peso(subtotal)}</span></p>
              <p className="flex justify-between text-slate-500"><span>Member discount</span><span className="num text-emerald-600">{discount ? `− ${peso(discount)}` : peso(0)}</span></p>
              <p className="flex justify-between border-t border-dashed border-slate-200 pt-1.5 text-[13px] font-semibold text-slate-900"><span>Total</span><span className="num">{peso(total)}</span></p>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
              <Button variant="primary" size="md" icon={<Banknote size={14} />} disabled={lines.length === 0} onClick={() => { setMethod('Cash'); setTendered(''); setPayOpen(true) }}>Cash</Button>
              <Button size="md" variant="dark" icon={<CreditCard size={14} />} disabled={lines.length === 0 || !isMember} onClick={() => { setMethod('Member charge'); setTendered(''); setPayOpen(true) }}>Charge</Button>
            </div>
            <p className="mt-1.5 text-center text-[8.5px] text-slate-400">Member charge requires an active member account · Demo terminal</p>
          </div>
        </div>
      </div>

      <Modal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        title="Payment"
        description={`${method} · ${lines.length} line item(s)`}
        size="sm"
        footer={
          <>
            <Button onClick={() => setPayOpen(false)}>Back</Button>
            <Button variant="primary" onClick={completeSale}>Complete sale</Button>
          </>
        }
      >
        <div className="mb-3 rounded-lg bg-navy-900 px-4 py-3 text-center text-white">
          <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">Amount due</p>
          <p className="num text-[26px] font-semibold">{peso(total)}</p>
          {discount > 0 && <p className="text-[10px] text-emerald-300">Includes 5% member discount ({peso(discount)})</p>}
        </div>
        {method === 'Cash' ? (
          <>
            <Field label="Amount tendered (₱)"><input autoFocus className="field-input num text-[15px]" value={tendered} onChange={(e) => setTendered(e.target.value)} placeholder="0.00" inputMode="decimal" /></Field>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[total, 500, 1000, 2000].map((amt, i) => (
                <button key={i} onClick={() => setTendered(String(Math.round(amt)))} className="rounded-md border border-slate-200 bg-white py-1 text-[10.5px] font-medium text-slate-600 hover:border-brand-300 hover:text-brand-700">{i === 0 ? 'Exact' : peso(amt, { decimals: false })}</button>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-[12px]">
              <span className="text-slate-500">Change due</span>
              <span className="num font-semibold text-emerald-600">{peso(Math.max(0, (Number(tendered) || 0) - total))}</span>
            </div>
          </>
        ) : (
          <div className="space-y-2">
            <Field label="Charge to member"><input className="field-input bg-slate-50" value={MEMBERS.find((m) => m.id === member)?.name ?? ''} readOnly /></Field>
            <Field label="Authorized by"><input className="field-input" defaultValue="Member signature at counter" /></Field>
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[10.5px] text-amber-800">Member charge is billed to the member’s savings account at month-end (demo).</div>
          </div>
        )}
        <p className="mt-3 text-center text-[9px] text-slate-400">DEMO TRANSACTION · no payment gateway connected</p>
      </Modal>

      <Modal
        open={receiptOpen}
        onClose={() => { setReceiptOpen(false); clearance() }}
        title="Sale completed"
        description="Demo receipt · no funds were moved."
        size="sm"
        footer={<><Button icon={<Printer size={13} />} onClick={() => toast({ tone: 'info', title: 'Receipt sent to printer', message: 'Printing is simulated.' })}>Print receipt</Button><Button variant="primary" onClick={() => { setReceiptOpen(false); clearance() }}>New sale</Button></>}
      >
        {lastSale && (
          <div className="rounded-lg border border-dashed border-slate-300 p-4 font-mono text-[10.5px] leading-relaxed text-slate-700">
            <div className="text-center">
              <p className="font-sans text-[12px] font-bold">LOFT COMMUNITY MPC</p>
              <p className="text-[8.5px] text-slate-500">Consumer Store · San Fernando City, La Union</p>
              <p className="mt-1 text-[9px] font-semibold tracking-widest">SALES INVOICE (DEMO)</p>
            </div>
            <div className="my-2 border-t border-dashed border-slate-300" />
            <p>OR No.: {lastSale.or}</p>
            <p>Date: 2025-12-19 · 10:42 AM</p>
            <p>Customer: {lastSale.member}</p>
            <p>Cashier: Marlon T. Cabrera</p>
            <div className="my-1.5 border-t border-dashed border-slate-300" />
            {lastSale.lines.map((l) => (
              <div key={l.code} className="flex justify-between"><span>{l.qty}× {l.name.slice(0, 18)}</span><span>{peso(l.price * l.qty)}</span></div>
            ))}
            <div className="my-1.5 border-t border-dashed border-slate-300" />
            <p className="flex justify-between"><span>Subtotal</span><span>{peso(lastSale.subtotal)}</span></p>
            <p className="flex justify-between"><span>Member discount</span><span>−{peso(lastSale.discount)}</span></p>
            <p className="flex justify-between text-[12px] font-bold"><span>TOTAL</span><span>{peso(lastSale.total)}</span></p>
            <p className="flex justify-between"><span>{lastSale.method === 'Cash' ? 'Tendered' : 'Charged'}</span><span>{peso(lastSale.tendered)}</span></p>
            <p className="flex justify-between"><span>Change</span><span>{peso(lastSale.change)}</span></p>
            <div className="my-1.5 border-t border-dashed border-slate-300" />
            <p className="text-center text-[8.5px]">Thank you! This serves as your sales invoice.</p>
            <p className="mt-1 text-center text-[8px] text-slate-400">DEMO RECEIPT · NOT VALID FOR TAX PURPOSES</p>
          </div>
        )}
      </Modal>
    </div>
  )
}
