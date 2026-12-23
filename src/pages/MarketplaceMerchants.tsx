import { BadgeCheck, Check, Plus, Store, X } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '../components/ModulePage'
import { Badge, Button, Field, KpiCard, Modal, Tabs, useToast } from '../components/ui'
import { peso, shortDate } from '../lib/format'
import { useDemo } from '../store/demoStore'

const LISTING_UNITS = ['kg', 'pc', 'pack', 'bundle', 'bottle', 'jar', 'set', 'tray']

export function MarketplaceMerchants() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const [postOpen, setPostOpen] = useState(false)
  const [merchantOpen, setMerchantOpen] = useState(false)
  const [catOpen, setCatOpen] = useState(false)
  const [sellerId, setSellerId] = useState(state.merchants[0]?.id ?? '')
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Fruits & Vegetables')
  const [price, setPrice] = useState('')
  const [unit, setUnit] = useState('kg')
  const [stock, setStock] = useState('10')
  const [description, setDescription] = useState('')
  const [mName, setMName] = useState('')
  const [mOwner, setMOwner] = useState('')
  const [mCategory, setMCategory] = useState('General Merchandise')
  const [mBarangay, setMBarangay] = useState('')
  const [mContact, setMContact] = useState('')
  const [newCategory, setNewCategory] = useState('')
  const merchants = state.merchants
  const pending = state.marketListings.filter((l) => l.status === 'Pending Approval')
  const active = state.marketListings.filter((l) => l.status === 'Active')
  const sales = state.onlineOrders.filter((o) => o.sellerId)
  const gross = sales.reduce((s, o) => s + o.total, 0)
  const sellerName = (id: string) => merchants.find((m) => m.id === id)?.name ?? id

  return (
    <div>
      <PageHeader
        title="Marketplace Merchants"
        description="Local merchants and suppliers selling through the member marketplace – directory, listing approvals and sales."
        badge={<Badge tone="info">Multi-vendor</Badge>}
        meta={<><span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">Procurement</span><span>·</span><span>Shared with Member Hub</span></>}
        actions={<><Button size="sm" icon={<Store size={13} />} onClick={() => setMerchantOpen(true)}>Add Merchant</Button><Button size="sm" icon={<BadgeCheck size={13} />} onClick={() => setCatOpen(true)}>Categories</Button><Button size="sm" variant="primary" icon={<Plus size={13} />} onClick={() => setPostOpen(true)}>Post Listing</Button></>}
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        <KpiCard label="Registered merchants" value={String(merchants.length)} hint={`${merchants.filter((m) => m.status === 'Active').length} active`} icon={<Store size={14} />} tone="default" />
        <KpiCard label="Active listings" value={String(active.length)} hint="Visible in the Member Hub" icon={<BadgeCheck size={14} />} tone="positive" />
        <KpiCard label="Pending approval" value={String(pending.length)} hint="Awaiting cooperative review" icon={<BadgeCheck size={14} />} tone="warning" />
        <KpiCard label="Marketplace sales" value={peso(gross, { compact: true })} hint={`${sales.length} online order(s)`} icon={<Store size={14} />} tone="info" />
      </div>

      <Tabs
        tabs={[
          {
            id: 'merchants',
            label: 'Merchant directory',
            count: merchants.length,
            content: (
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11px]">
                    <thead className="table-head"><tr><th className="px-4 py-1.5">Merchant</th><th className="px-3 py-1.5">Owner</th><th className="px-3 py-1.5">Category</th><th className="px-3 py-1.5">Location</th><th className="px-3 py-1.5">Rating</th><th className="px-3 py-1.5">Listings</th><th className="px-3 py-1.5">Status</th><th className="px-3 py-1.5 text-right">Action</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {merchants.map((m) => (
                        <tr key={m.id} className="hover:bg-slate-50/60">
                          <td className="px-4 py-2"><span className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-[9px] font-bold text-emerald-700">{m.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span><span><span className="block font-medium text-slate-700">{m.name}</span><span className="block font-mono text-[8.5px] text-slate-400">{m.id}</span></span></span></td>
                          <td className="px-3 py-2 text-slate-500">{m.owner}</td>
                          <td className="px-3 py-2 text-slate-500">{m.category}</td>
                          <td className="px-3 py-2 text-slate-500">{m.barangay}</td>
                          <td className="px-3 py-2 text-amber-500">★ {m.rating}</td>
                          <td className="num px-3 py-2">{state.marketListings.filter((l) => l.sellerId === m.id).length}</td>
                          <td className="px-3 py-2"><Badge>{m.status}</Badge></td>
                          <td className="px-3 py-2 text-right">
                            <Button size="xs" onClick={() => { dispatch({ type: 'MERCHANT_STATUS', merchantId: m.id, status: m.status === 'Active' ? 'Suspended' : 'Active' }); toast({ tone: 'info', title: 'Merchant status updated', message: `${m.name} → ${m.status === 'Active' ? 'Suspended' : 'Active'}` }) }}>{m.status === 'Active' ? 'Suspend' : 'Activate'}</Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ),
          },
          {
            id: 'approvals',
            label: 'Listing approvals',
            count: pending.length,
            content: (
              <div className="space-y-2">
                {pending.map((l) => (
                  <div key={l.id} className="card flex flex-wrap items-center gap-3 p-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><BadgeCheck size={15} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11.5px] font-semibold text-slate-800">{l.name}</p>
                      <p className="text-[9.5px] text-slate-400">{sellerName(l.sellerId)} · {l.category} · {peso(l.price)} / {l.unit} · posted {shortDate(l.postedAt)}</p>
                    </div>
                    <Badge tone="warning">Pending approval</Badge>
                    <Button size="xs" variant="success" icon={<Check size={10} />} onClick={() => { dispatch({ type: 'APPROVE_LISTING', listingId: l.id, decision: 'Active', approver: 'Rebecca V. Tolentino' }); toast({ tone: 'success', title: 'Listing approved', message: `${l.name} is now visible in the Member Hub.` }) }}>Approve</Button>
                    <Button size="xs" variant="danger" icon={<X size={10} />} onClick={() => { dispatch({ type: 'APPROVE_LISTING', listingId: l.id, decision: 'Rejected', approver: 'Rebecca V. Tolentino' }); toast({ tone: 'warning', title: 'Listing rejected', message: l.name }) }}>Reject</Button>
                  </div>
                ))}
                {pending.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 py-10 text-center text-[11px] text-slate-400">No listings awaiting approval.</p>}
              </div>
            ),
          },
          {
            id: 'listings',
            label: 'Active listings',
            count: active.length,
            content: (
              <div className="card overflow-hidden">
                <table className="w-full text-left text-[11px]">
                  <thead className="table-head"><tr><th className="px-4 py-1.5">Listing</th><th className="px-3 py-1.5">Merchant</th><th className="px-3 py-1.5">Category</th><th className="px-3 py-1.5 text-right">Price</th><th className="px-3 py-1.5 text-right">Stock</th><th className="px-3 py-1.5">Posted</th><th className="px-3 py-1.5">Status</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {active.map((l) => (
                      <tr key={l.id}><td className="px-4 py-1.5 font-medium text-slate-700">{l.name}<span className="block font-mono text-[8.5px] text-slate-400">{l.id}</span></td><td className="px-3 py-1.5 text-slate-500">{sellerName(l.sellerId)}</td><td className="px-3 py-1.5 text-slate-500">{l.category}</td><td className="num px-3 py-1.5 text-right">{peso(l.price)}</td><td className="num px-3 py-1.5 text-right">{l.stock}</td><td className="px-3 py-1.5 text-slate-400">{shortDate(l.postedAt)}</td><td className="px-3 py-1.5"><Badge tone="positive">{l.status}</Badge></td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ),
          },
          {
            id: 'sales',
            label: 'Marketplace sales',
            count: sales.length,
            content: (
              <div className="card overflow-hidden">
                {sales.length === 0 ? <p className="py-10 text-center text-[11px] text-slate-400">No marketplace orders yet.</p> : (
                  <table className="w-full text-left text-[11px]">
                    <thead className="table-head"><tr><th className="px-4 py-1.5">Order</th><th className="px-3 py-1.5">Member</th><th className="px-3 py-1.5">Seller</th><th className="px-3 py-1.5">Payment</th><th className="px-3 py-1.5 text-right">Total</th><th className="px-3 py-1.5">Status</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {sales.map((o) => (
                        <tr key={o.id}><td className="px-4 py-1.5 font-mono text-[9.5px] text-slate-500">{o.ref}</td><td className="px-3 py-1.5 text-slate-600">{o.memberName}</td><td className="px-3 py-1.5 text-slate-500">{o.sellerName ?? sellerName(o.sellerId ?? '')}</td><td className="px-3 py-1.5 text-slate-500">{o.payment}</td><td className="num px-3 py-1.5 text-right">{peso(o.total)}</td><td className="px-3 py-1.5"><Badge>{o.status}</Badge></td></tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            ),
          },
        ]}
      />

      <Modal
        open={postOpen}
        onClose={() => setPostOpen(false)}
        title="Post a marketplace listing"
        description="Creates a listing on behalf of a local merchant. It stays pending until the cooperative approves it."
        size="md"
        footer={
          <>
            <Button onClick={() => setPostOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                const value = Number(price) || 0
                if (!name.trim() || value <= 0) {
                  toast({ tone: 'error', title: 'Complete the listing', message: 'Product name and a valid price are required.' })
                  return
                }
                dispatch({ type: 'POST_LISTING', sellerId, name, category, price: value, unit, stock: Number(stock) || 0, description })
                toast({ tone: 'success', title: 'Listing submitted', message: 'It is now in the approval queue.' })
                setPostOpen(false)
                setName('')
                setPrice('')
                setDescription('')
              }}
            >
              Submit for approval
            </Button>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Merchant" required>
            <select className="field-input" value={sellerId} onChange={(e) => setSellerId(e.target.value)}>
              {merchants.map((m) => <option key={m.id} value={m.id}>{m.name} · {m.barangay}</option>)}
            </select>
          </Field>
          <Field label="Category">
            <select className="field-input" value={category} onChange={(e) => setCategory(e.target.value)}>
              {state.marketCategories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Product name" required><input className="field-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Native Longganisa 500g" /></Field>
          </div>
          <Field label="Price (₱)" required><input className="field-input num" value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" placeholder="0.00" /></Field>
          <Field label="Unit"><select className="field-input" value={unit} onChange={(e) => setUnit(e.target.value)}>{LISTING_UNITS.map((u) => <option key={u}>{u}</option>)}</select></Field>
          <Field label="Stock quantity"><input className="field-input num" value={stock} onChange={(e) => setStock(e.target.value)} inputMode="numeric" /></Field>
          <Field label="Description"><input className="field-input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short product description" /></Field>
        </div>
        <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[10px] text-amber-800">DEMO: the listing is stored in the shared demo dataset and must be approved before members can see it.</p>
      </Modal>

      <Modal
        open={merchantOpen}
        onClose={() => setMerchantOpen(false)}
        title="Add a merchant"
        description="Onboard a local seller or supplier to the marketplace."
        size="md"
        footer={
          <>
            <Button onClick={() => setMerchantOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!mName.trim()) {
                  toast({ tone: 'error', title: 'Merchant name required' })
                  return
                }
                dispatch({ type: 'ADD_MERCHANT', merchant: { name: mName, owner: mOwner || 'Cooperative supplier', category: mCategory, barangay: mBarangay || 'San Fernando', contact: mContact || '0917-000-0000' } })
                toast({ tone: 'success', title: 'Merchant added', message: `${mName} is now available for listings.` })
                setMerchantOpen(false)
                setMName('')
                setMOwner('')
                setMBarangay('')
                setMContact('')
              }}
            >
              Add merchant
            </Button>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Store / business name" required><input className="field-input" value={mName} onChange={(e) => setMName(e.target.value)} placeholder="e.g. Bauang Fresh Catch" /></Field></div>
          <Field label="Owner / contact person"><input className="field-input" value={mOwner} onChange={(e) => setMOwner(e.target.value)} placeholder="Full name" /></Field>
          <Field label="Primary category"><select className="field-input" value={mCategory} onChange={(e) => setMCategory(e.target.value)}>{state.marketCategories.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Barangay / location"><input className="field-input" value={mBarangay} onChange={(e) => setMBarangay(e.target.value)} placeholder="e.g. Bauang" /></Field>
          <Field label="Contact number"><input className="field-input" value={mContact} onChange={(e) => setMContact(e.target.value)} placeholder="09XX-XXX-XXXX" /></Field>
        </div>
        <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[10px] text-slate-500">New merchants are active immediately in this demo and appear in the Post Listing merchant list and Member Hub marketplace.</p>
      </Modal>

      <Modal open={catOpen} onClose={() => setCatOpen(false)} title="Marketplace categories" description="Shared by the ERP listing form and the Member Hub marketplace filters." size="sm" footer={<Button onClick={() => setCatOpen(false)}>Close</Button>}>
        <div className="flex flex-wrap gap-1">
          {state.marketCategories.map((c) => (
            <span key={c} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600">
              {c}
              <button onClick={() => { dispatch({ type: 'REMOVE_MARKET_CATEGORY', category: c }); toast({ tone: 'info', title: 'Category removed', message: c }) }} className="text-slate-400 hover:text-rose-500" aria-label={`Remove ${c}`}><X size={9} /></button>
            </span>
          ))}
        </div>
        <div className="mt-3 flex gap-1.5">
          <input className="field-input" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="New category name" onKeyDown={(e) => { if (e.key === 'Enter' && newCategory.trim()) { dispatch({ type: 'ADD_MARKET_CATEGORY', category: newCategory }); setNewCategory(''); toast({ tone: 'success', title: 'Category added', message: newCategory }) } }} />
          <Button onClick={() => { dispatch({ type: 'ADD_MARKET_CATEGORY', category: newCategory }); toast({ tone: 'success', title: 'Category added', message: newCategory }); setNewCategory('') }}>Add</Button>
        </div>
        <p className="mt-2 text-[9.5px] text-slate-400">Removing a category hides it from new listings; existing listings keep their category text.</p>
      </Modal>
    </div>
  )
}
