import { BadgeCheck, Check, Store, X } from 'lucide-react'
import { PageHeader } from '../components/ModulePage'
import { Badge, Button, KpiCard, Tabs, useToast } from '../components/ui'
import { peso, shortDate } from '../lib/format'
import { useDemo } from '../store/demoStore'

export function MarketplaceMerchants() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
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
    </div>
  )
}
