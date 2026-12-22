import { Check, CreditCard, MapPin, Package, Play, ShieldCheck, ShoppingBag, Store, Truck, XCircle } from 'lucide-react'
import { useState } from 'react'
import { Badge, Button, useToast } from '../../components/ui'
import { peso, shortDate } from '../../lib/format'
import { availableQty, reservedQty, useDemo } from '../../store/demoStore'
import type { OrderStatus } from '../../store/demoStore'

const TONE: Record<string, 'positive' | 'warning' | 'info' | 'neutral' | 'danger'> = {
  'Pending Confirmation': 'warning',
  'Pending Payment': 'warning',
  Confirmed: 'info',
  Accepted: 'info',
  Preparing: 'info',
  'Ready for Pickup': 'positive',
  'Out for Delivery': 'positive',
  Completed: 'positive',
  Cancelled: 'danger',
  Refunded: 'neutral',
}

export function StoreOnlineOrders() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const [selectedId, setSelectedId] = useState(state.onlineOrders[0]?.id ?? '')
  const [filter, setFilter] = useState('All')
  const orders = state.onlineOrders.filter((o) => filter === 'All' || o.status === filter)
  const selected = state.onlineOrders.find((o) => o.id === selectedId) ?? orders[0]

  const act = (status: OrderStatus) => {
    if (!selected) return
    dispatch({ type: 'ORDER_STATUS', orderId: selected.id, status, by: state.storeSession?.name ?? 'Store staff' })
    toast({ tone: status === 'Cancelled' ? 'warning' : 'success', title: `Order ${status}`, message: `${selected.ref} · member tracking updated.` })
  }

  const actions: { label: string; status: OrderStatus; tone: 'primary' | 'success' | 'danger'; icon: typeof Check }[] =
    selected?.status === 'Pending Confirmation' || selected?.status === 'Pending Payment'
      ? [{ label: 'Accept order', status: 'Accepted', tone: 'success', icon: Check }, { label: 'Reject', status: 'Cancelled', tone: 'danger', icon: XCircle }]
      : selected?.status === 'Accepted'
        ? [{ label: 'Start preparing', status: 'Preparing', tone: 'primary', icon: Play }]
        : selected?.status === 'Preparing'
          ? selected.fulfillment === 'Pickup'
            ? [{ label: 'Ready for pickup', status: 'Ready for Pickup', tone: 'primary', icon: Store }]
            : [{ label: 'Out for delivery', status: 'Out for Delivery', tone: 'primary', icon: Truck }]
          : selected?.status === 'Ready for Pickup' || selected?.status === 'Out for Delivery'
            ? [{ label: 'Complete order', status: 'Completed', tone: 'success', icon: Check }]
            : []

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2"><h1 className="text-[18px] font-semibold text-slate-900">Online Orders</h1><Badge tone="info" dot>Member Hub sync</Badge></div>
          <p className="text-[11px] text-slate-500">Grocery orders placed online · accept, prepare and fulfil · updates appear instantly in the member's tracking.</p>
        </div>
        <div className="flex gap-1.5">
          <Button size="sm" icon={<Package size={12} />} onClick={() => toast({ tone: 'info', title: 'Inventory', message: 'Accepted orders reserve stock; completed orders deduct it from the shared inventory.' })}>Inventory policy</Button>
        </div>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-2.5 md:grid-cols-5">
        {[
          ['Total orders', String(state.onlineOrders.length)],
          ['Awaiting action', String(state.onlineOrders.filter((o) => ['Pending Confirmation', 'Pending Payment'].includes(o.status)).length)],
          ['In progress', String(state.onlineOrders.filter((o) => ['Accepted', 'Preparing'].includes(o.status)).length)],
          ['Ready / delivery', String(state.onlineOrders.filter((o) => ['Ready for Pickup', 'Out for Delivery'].includes(o.status)).length)],
          ['Completed', String(state.onlineOrders.filter((o) => o.status === 'Completed').length)],
        ].map(([a, b]) => (
          <div key={a} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm"><p className="text-[9.5px] text-slate-400">{a}</p><p className="num text-[17px] font-semibold text-slate-800">{b}</p></div>
        ))}
      </div>

      <div className="mb-2.5 flex gap-1 overflow-x-auto">
        {['All', ...Array.from(new Set(state.onlineOrders.map((o) => o.status)))].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-medium ${filter === s ? 'bg-navy-900 text-white' : 'bg-white text-slate-500 ring-1 ring-inset ring-slate-200 hover:bg-slate-50'}`}>{s}</button>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-[330px_1fr]">
        <div className="space-y-1.5">
          {orders.map((o) => (
            <button key={o.id} onClick={() => setSelectedId(o.id)} className={`w-full rounded-xl border p-2.5 text-left transition ${selected?.id === o.id ? 'border-brand-300 bg-brand-50/40 ring-1 ring-brand-500/10' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
              <div className="flex items-center justify-between gap-2"><span className="font-mono text-[10px] text-slate-500">{o.ref}</span><Badge tone={TONE[o.status]}>{o.status}</Badge></div>
              <p className="mt-0.5 truncate text-[11px] font-medium text-slate-700">{o.memberName}</p>
              <p className="text-[9px] text-slate-400">{o.items.length} item(s) · {o.fulfillment} · {o.payment}</p>
              <div className="mt-0.5 flex items-center justify-between"><span className="text-[8.5px] text-slate-400">{shortDate(o.createdAt.slice(0, 10))}</span><span className="num text-[10.5px] font-semibold text-slate-700">{peso(o.total)}</span></div>
            </button>
          ))}
          {orders.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 py-10 text-center text-[10.5px] text-slate-400">No orders in this status.</p>}
        </div>

        {selected ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-1.5"><h2 className="text-[14px] font-semibold text-slate-900">{selected.ref}</h2><Badge tone={TONE[selected.status]}>{selected.status}</Badge><Badge tone={selected.paymentStatus === 'Paid' || selected.paymentStatus === 'Approved' ? 'positive' : 'warning'}>{selected.paymentStatus}</Badge></div>
                <p className="mt-0.5 text-[9.5px] text-slate-400">{selected.id} · placed {selected.createdAt.replace('T', ' ').slice(0, 16)}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Button size="xs" icon={<ShieldCheck size={10} />} onClick={() => toast({ tone: 'success', title: 'Member verified', message: `${selected.memberName} · ${selected.memberNo}` })}>Verify member</Button>
                {actions.map((a) => <Button key={a.label} size="xs" variant={a.tone} icon={<a.icon size={10} />} onClick={() => act(a.status)}>{a.label}</Button>)}
              </div>
            </div>

            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Member</p>
                <div className="mt-1 rounded-lg border border-slate-100 p-2 text-[10.5px]">
                  <p className="font-medium text-slate-700">{selected.memberName}</p>
                  <p className="text-[9px] text-slate-400">Member no. {selected.memberNo} · {selected.contact}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-[9px] text-emerald-600"><ShieldCheck size={9} /> Active member · credit checked</p>
                </div>
                <p className="mt-2 text-[9px] font-semibold uppercase tracking-wide text-slate-400">Fulfillment</p>
                <div className="mt-1 rounded-lg border border-slate-100 p-2 text-[10px] text-slate-500">
                  <p className="flex items-center gap-1 font-medium text-slate-700">{selected.fulfillment === 'Pickup' ? <Store size={11} /> : <Truck size={11} />} {selected.fulfillment}</p>
                  {selected.fulfillment === 'Pickup' ? <p>{selected.branch} · {selected.pickupDate} {selected.pickupTime}</p> : <p className="flex items-start gap-1"><MapPin size={9} className="mt-0.5 shrink-0" /> {selected.address}</p>}
                  {selected.instructions && <p className="mt-0.5 text-[9px] italic text-slate-400">“{selected.instructions}”</p>}
                </div>
                <p className="mt-2 text-[9px] font-semibold uppercase tracking-wide text-slate-400">Payment</p>
                <div className="mt-1 flex items-center justify-between rounded-lg border border-slate-100 p-2 text-[10px]">
                  <span className="flex items-center gap-1 text-slate-600"><CreditCard size={10} /> {selected.payment}</span>
                  <Badge tone={selected.paymentStatus === 'For Approval' ? 'warning' : selected.paymentStatus === 'Paid' || selected.paymentStatus === 'Approved' ? 'positive' : 'neutral'}>{selected.paymentStatus}</Badge>
                </div>
              </div>

              <div>
                <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Items ({selected.items.length})</p>
                <div className="mt-1 rounded-lg border border-slate-100">
                  {selected.items.map((i) => (
                    <div key={i.code} className="flex items-center justify-between border-b border-slate-50 px-2 py-1 text-[10px] last:border-0">
                      <span className="min-w-0 truncate text-slate-600">{i.qty} × {i.name}</span>
                      <span className="flex shrink-0 items-center gap-2"><span className="text-[8.5px] text-slate-400">{reservedQty(state, i.code)} reserved · {availableQty(state, i.code)} avail.</span><span className="num">{peso(i.memberPrice * i.qty)}</span></span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-slate-200 px-2 py-1 text-[10.5px] font-semibold"><span>Order total</span><span className="num">{peso(selected.total)}</span></div>
                </div>
                <p className="mt-2 text-[9px] font-semibold uppercase tracking-wide text-slate-400">Status timeline</p>
                <div className="mt-1 space-y-1">
                  {selected.timeline.slice(-5).map((t, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-[9.5px]"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /><span className="text-slate-600">{t.status}</span><span className="ml-auto text-[8.5px] text-slate-400">{t.at.replace('T', ' ').slice(0, 16)} · {t.by}</span></div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[9.5px] text-slate-500">
              <span className="flex items-center gap-1"><ShoppingBag size={10} /> Shared with Member Hub · updates appear instantly in the member's order tracking.</span>
              {!['Completed', 'Cancelled', 'Refunded'].includes(selected.status) && <Button size="xs" variant="danger" onClick={() => act('Cancelled')}>Cancel order</Button>}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center rounded-2xl border border-dashed border-slate-300 py-16 text-[11px] text-slate-400">Select an order to manage it.</div>
        )}
      </div>
    </div>
  )
}
