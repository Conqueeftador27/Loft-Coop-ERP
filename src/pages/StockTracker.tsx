import { Boxes, Package, Search, TriangleAlert, Warehouse } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '../components/ModulePage'
import { Badge, Button, Field, KpiCard, Modal, useToast } from '../components/ui'
import { peso } from '../lib/format'
import { reservedQty, useDemo } from '../store/demoStore'

type Target = { source: 'coop' | 'market'; code: string; name: string; stock: number; unit: string }

export function StockTracker() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const [source, setSource] = useState('All')
  const [status, setStatus] = useState('All')
  const [q, setQ] = useState('')
  const [target, setTarget] = useState<Target | null>(null)
  const [qty, setQty] = useState('')
  const [reason, setReason] = useState('Physical count correction')

  const marketReserved = (id: string) =>
    state.onlineOrders
      .filter((o) => ['Accepted', 'Preparing', 'Ready for Pickup', 'Out for Delivery'].includes(o.status))
      .flatMap((o) => o.items)
      .filter((i) => i.sellerId && i.code === id)
      .reduce((s, i) => s + i.qty, 0)

  const rows = [
    ...state.products.map((p) => ({ id: p.code, name: p.name, sourceApp: 'Coop Grocery', sourceKey: 'coop' as const, category: p.category, location: p.warehouse, stock: p.stock, reserved: reservedQty(state, p.code), unit: p.unit, reorder: p.reorder, value: p.stock * p.cost })),
    ...state.marketListings.map((l) => ({ id: l.id, name: l.name, sourceApp: 'Marketplace', sourceKey: 'market' as const, category: l.category, location: state.merchants.find((m) => m.id === l.sellerId)?.name ?? 'Local merchant', stock: l.stock, reserved: marketReserved(l.id), unit: l.unit, reorder: 5, value: l.stock * l.price })),
  ].map((r) => ({ ...r, available: Math.max(0, r.stock - r.reserved), status: r.stock === 0 ? 'Out of Stock' : r.stock - r.reserved <= r.reorder ? 'Low Stock' : 'In Stock' }))

  const shown = rows.filter((r) => (source === 'All' || r.sourceApp === source) && (status === 'All' || r.status === status) && (!q || r.name.toLowerCase().includes(q.toLowerCase()) || r.id.toLowerCase().includes(q.toLowerCase())))
  const low = rows.filter((r) => r.status === 'Low Stock').length
  const out = rows.filter((r) => r.status === 'Out of Stock').length
  const reserved = rows.reduce((s, r) => s + r.reserved, 0)
  const value = rows.reduce((s, r) => s + r.value, 0)

  const save = () => {
    const delta = Number(qty) || 0
    if (!target || delta === 0) {
      toast({ tone: 'error', title: 'Enter a non-zero quantity' })
      return
    }
    dispatch({ type: 'ADJUST_STOCK', source: target.source, code: target.code, qty: delta, reason })
    toast({ tone: 'success', title: 'Stock adjusted', message: `${target.name} ${delta > 0 ? '+' : ''}${delta} ${target.unit} · audit entry recorded.` })
    setTarget(null)
    setQty('')
  }

  return (
    <div>
      <PageHeader
        title="Stock Tracker"
        description="Unified inventory across cooperative grocery products and local merchant marketplace listings."
        badge={<Badge tone="positive" dot>Shared stock</Badge>}
        meta={<><span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">Inventory & Warehouse</span><span>·</span><span>{rows.length} SKUs tracked</span></>}
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-5">
        <KpiCard label="Tracked items" value={String(rows.length)} hint="Grocery + marketplace" icon={<Boxes size={14} />} tone="default" />
        <KpiCard label="Stock value" value={peso(value, { compact: true })} hint="At cost / selling price" icon={<Warehouse size={14} />} tone="info" />
        <KpiCard label="Reserved" value={String(reserved)} hint="Accepted online orders" icon={<Package size={14} />} tone="warning" />
        <KpiCard label="Low stock" value={String(low)} hint="At or below reorder" icon={<TriangleAlert size={14} />} tone="warning" />
        <KpiCard label="Out of stock" value={String(out)} hint="Unavailable to sell" icon={<TriangleAlert size={14} />} tone="danger" />
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 px-3 py-2.5">
          <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search item or SKU…" className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50/60 pl-8 pr-2 text-[11.5px] outline-none focus:border-brand-400 focus:bg-white" />
          </div>
          {['Source', 'Status'].map((f) => (
            <select key={f} value={f === 'Source' ? source : status} onChange={(e) => (f === 'Source' ? setSource(e.target.value) : setStatus(e.target.value))} className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-[11px] text-slate-600">
              <option value="All">{f}: All</option>
              {(f === 'Source' ? ['Coop Grocery', 'Marketplace'] : ['In Stock', 'Low Stock', 'Out of Stock']).map((o) => <option key={o}>{o}</option>)}
            </select>
          ))}
          <span className="ml-auto text-[9.5px] text-slate-400">{shown.length} of {rows.length} · reserved quantities come from accepted orders</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px]">
            <thead className="table-head"><tr><th className="px-3 py-1.5">Item</th><th className="px-3 py-1.5">Source</th><th className="px-3 py-1.5">Category</th><th className="px-3 py-1.5">Warehouse / seller</th><th className="px-3 py-1.5 text-right">On hand</th><th className="px-3 py-1.5 text-right">Reserved</th><th className="px-3 py-1.5 text-right">Available</th><th className="px-3 py-1.5 text-right">Reorder</th><th className="px-3 py-1.5">Status</th><th className="px-3 py-1.5 text-right">Action</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {shown.map((r) => (
                <tr key={`${r.sourceKey}-${r.id}`} className="hover:bg-slate-50/60">
                  <td className="px-3 py-1.5"><span className="block font-medium text-slate-700">{r.name}</span><span className="block font-mono text-[8.5px] text-slate-400">{r.id} · per {r.unit}</span></td>
                  <td className="px-3 py-1.5"><Badge tone={r.sourceKey === 'coop' ? 'info' : 'positive'}>{r.sourceApp}</Badge></td>
                  <td className="px-3 py-1.5 text-slate-500">{r.category}</td>
                  <td className="px-3 py-1.5 text-slate-500">{r.location}</td>
                  <td className="num px-3 py-1.5 text-right font-medium">{r.stock}</td>
                  <td className="num px-3 py-1.5 text-right text-amber-600">{r.reserved || '—'}</td>
                  <td className="num px-3 py-1.5 text-right">{r.available}</td>
                  <td className="num px-3 py-1.5 text-right text-slate-400">{r.reorder}</td>
                  <td className="px-3 py-1.5"><Badge>{r.status}</Badge></td>
                  <td className="px-3 py-1.5 text-right"><Button size="xs" onClick={() => { setTarget({ source: r.sourceKey, code: r.id, name: r.name, stock: r.stock, unit: r.unit }); setQty('') }}>Adjust</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {shown.length === 0 && <p className="py-10 text-center text-[11px] text-slate-400">No items match your filters.</p>}
      </div>

      <Modal open={!!target} onClose={() => setTarget(null)} title="Adjust stock" description={target ? `${target.name} (${target.code}) · current ${target.stock} ${target.unit}` : undefined} size="sm" footer={<><Button onClick={() => setTarget(null)}>Cancel</Button><Button variant="primary" onClick={save}>Post adjustment</Button></>}>
        <div className="space-y-3">
          <Field label="Quantity change" hint="Use a negative number to reduce stock, e.g. -5">
            <input className="field-input num" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="e.g. 10 or -5" />
          </Field>
          <Field label="Reason">
            <select className="field-input" value={reason} onChange={(e) => setReason(e.target.value)}>
              {['Physical count correction', 'Damaged goods', 'Expired items', 'Supplier delivery', 'Return to supplier', 'Other adjustment'].map((o) => <option key={o}>{o}</option>)}
            </select>
          </Field>
          <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[10px] text-amber-800">DEMO: the adjustment updates shared stock, writes a stock movement and an audit entry. No accounting entry is posted.</p>
        </div>
      </Modal>
    </div>
  )
}
