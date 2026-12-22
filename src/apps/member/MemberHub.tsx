import { ArrowLeft, Bell, Check, CheckCircle2, ChevronRight, CreditCard, Download, FileText, Gift, HandCoins, Landmark, LifeBuoy, LogOut, Package, PiggyBank, QrCode, RotateCcw, Settings, ShieldCheck, ShoppingBag, ShoppingCart, Ticket, Trash2, UserRound, Wallet, XCircle } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Badge, Button, ConfirmDialog, Field, Modal, useToast } from '../../components/ui'
import { peso, shortDate } from '../../lib/format'
import {
  activeInstallmentBalance,
  ledgerFor,
  memberById,
  ordersFor,
  outstandingLoans,
  savingsTotal,
  shareTotal,
  useDemo,
} from '../../store/demoStore'
import { MCard, MPageHeader } from './MemberApp'

const ORDER_TONE: Record<string, 'positive' | 'warning' | 'info' | 'neutral' | 'danger'> = {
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

/* --------------------------------- orders --------------------------------- */

export function MemberOrders() {
  const { state } = useDemo()
  const member = memberById(state, state.memberSessionId)!
  const orders = ordersFor(state, member)
  const [tab, setTab] = useState('All')
  const bucket = (o: (typeof orders)[number]) =>
    o.status === 'Completed' ? 'Completed'
    : o.status === 'Cancelled' || o.status === 'Refunded' ? 'Cancelled'
    : o.status === 'Ready for Pickup' ? 'Ready for Pickup'
    : o.status === 'Out for Delivery' ? 'To Receive'
    : o.paymentStatus === 'Pending' ? 'To Pay'
    : 'To Prepare'
  const tabs = ['All', 'To Pay', 'To Prepare', 'Ready for Pickup', 'To Receive', 'Completed', 'Cancelled']
  const shown = orders.filter((o) => tab === 'All' || bucket(o) === tab)
  return (
    <div>
      <MPageHeader title="My Orders" subtitle="Grocery orders and their live status" actions={<Link to="/member-portal/shop" className="inline-flex h-8 items-center rounded-lg bg-brand-600 px-3 text-[11.5px] font-medium text-white hover:bg-brand-700">Shop again</Link>} />
      <div className="mb-3 flex gap-1 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-medium ${tab === t ? 'bg-navy-900 text-white' : 'bg-white text-slate-500 ring-1 ring-inset ring-slate-200'}`}>{t} ({t === 'All' ? orders.length : orders.filter((o) => bucket(o) === t).length})</button>
        ))}
      </div>
      {shown.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <Package size={28} className="mx-auto text-slate-200" />
          <p className="mt-2 text-[12px] font-medium text-slate-500">{orders.length === 0 ? 'No orders yet' : 'No orders in this tab'}</p>
          <p className="text-[10.5px] text-slate-400">Your grocery orders will appear here and in the Consumer Store POS.</p>
          <Link to="/member-portal/shop" className="mt-3 inline-flex h-8 items-center rounded-lg bg-brand-600 px-3 text-[11px] font-medium text-white">Start shopping</Link>
        </div>
      ) : (
        <div className="space-y-2">
          {shown.map((o) => (
            <Link key={o.id} to={`/member-portal/orders/${o.id}`} className="block rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:border-brand-300 hover:shadow">
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><ShoppingBag size={15} /></span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-800">{o.ref} <Badge tone={ORDER_TONE[o.status]}>{o.status}</Badge></p>
                  <p className="text-[9.5px] text-slate-400">{shortDate(o.createdAt.slice(0, 10))} · {o.items.length} item(s) · {o.fulfillment}{o.branch ? ` · ${o.branch}` : ''} · {o.payment}</p>
                </div>
                <div className="text-right">
                  <p className="num text-[12.5px] font-semibold text-slate-800">{peso(o.total)}</p>
                  <p className="text-[8.5px] text-slate-400">Payment: {o.paymentStatus}</p>
                </div>
                <ChevronRight size={14} className="text-slate-300" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export function MemberOrderTracking() {
  const { state, dispatch } = useDemo()
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [cancelOpen, setCancelOpen] = useState(false)
  const order = state.onlineOrders.find((o) => o.id === id || o.ref === id)
  if (!order) return <div className="card p-8 text-center text-[12px] text-slate-500">Order not found. <Link to="/member-portal/orders" className="text-brand-600 hover:underline">Back to my orders</Link></div>

  const flow = order.fulfillment === 'Delivery' ? ['Pending Confirmation', 'Confirmed', 'Accepted', 'Preparing', 'Out for Delivery', 'Completed'] : ['Pending Confirmation', 'Confirmed', 'Accepted', 'Preparing', 'Ready for Pickup', 'Completed']
  const currentIdx = flow.indexOf(order.status)
  const cancelled = order.status === 'Cancelled' || order.status === 'Refunded'
  const canCancel = ['Pending Confirmation', 'Pending Payment', 'Confirmed'].includes(order.status)

  return (
    <div>
      <button onClick={() => navigate('/member-portal/orders')} className="mb-3 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-brand-600"><ArrowLeft size={13} /> Back to my orders</button>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-1.5"><h1 className="text-[16px] font-semibold text-slate-900">Order {order.ref}</h1><Badge tone={ORDER_TONE[order.status]}>{order.status}</Badge><Badge tone={order.paymentStatus === 'Paid' || order.paymentStatus === 'Approved' ? 'positive' : order.paymentStatus === 'Pending' ? 'warning' : 'info'}>{order.paymentStatus}</Badge></div>
            <p className="mt-0.5 text-[10.5px] text-slate-400">Placed {shortDate(order.createdAt.slice(0, 10))} · {order.fulfillment}{order.branch ? ` at ${order.branch}` : ''} · {order.payment}</p>
          </div>
          {canCancel && <Button size="sm" variant="danger" icon={<XCircle size={12} />} onClick={() => setCancelOpen(true)}>Cancel order</Button>}
        </div>

        <div className="mt-3 rounded-xl bg-slate-50/70 p-3">
          {cancelled ? (
            <p className="flex items-center gap-2 text-[11px] font-medium text-rose-600"><XCircle size={14} /> This order was {order.status.toLowerCase()}.</p>
          ) : (
            <div className="space-y-0">
              {flow.map((step, i) => {
                const done = i < currentIdx
                const active = i === currentIdx
                const event = order.timeline.find((t) => t.status === step)
                return (
                  <div key={step} className="flex gap-2.5">
                    <div className="flex flex-col items-center">
                      <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[8.5px] font-bold ${done ? 'bg-emerald-500 text-white' : active ? 'bg-brand-600 text-white ring-4 ring-brand-100' : 'bg-slate-200 text-slate-400'}`}>{done ? <Check size={10} /> : i + 1}</span>
                      {i < flow.length - 1 && <span className={`my-0.5 w-0.5 flex-1 ${done ? 'bg-emerald-300' : 'bg-slate-200'}`} style={{ minHeight: 18 }} />}
                    </div>
                    <div className="pb-4">
                      <p className={`text-[10.5px] font-medium ${active ? 'text-brand-800' : done ? 'text-slate-700' : 'text-slate-400'}`}>{step}</p>
                      <p className="text-[8.5px] text-slate-400">{event ? `${event.at.replace('T', ' ').slice(0, 16)} · ${event.by}` : active ? 'In progress…' : 'Pending'}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          <div>
            <h3 className="mb-1 text-[11.5px] font-semibold text-slate-700">Items</h3>
            <div className="rounded-xl border border-slate-200">
              {order.items.map((i) => (
                <div key={i.code} className="flex items-center justify-between border-b border-slate-100 px-3 py-1.5 text-[10.5px] last:border-0"><span className="text-slate-600">{i.qty} × {i.name}</span><span className="num">{peso(i.memberPrice * i.qty)}</span></div>
              ))}
              <div className="flex justify-between border-t border-slate-200 px-3 py-1.5 text-[11px] font-semibold"><span>Total</span><span className="num">{peso(order.total)}</span></div>
            </div>
          </div>
          <div>
            <h3 className="mb-1 text-[11.5px] font-semibold text-slate-700">Order details</h3>
            <div className="rounded-xl border border-slate-200 p-2.5 text-[10px]">
              {[['Order reference', order.ref], ['Payment method', order.payment], ['Payment status', order.paymentStatus], ['Fulfillment', order.fulfillment], [order.fulfillment === 'Pickup' ? 'Pickup branch' : 'Delivery address', order.fulfillment === 'Pickup' ? `${order.branch ?? ''} · ${order.pickupDate ?? ''} ${order.pickupTime ?? ''}` : order.address ?? ''], ['Contact', order.contact ?? ''], ['Instructions', order.instructions || 'None']].map(([a, b]) => (
                <p key={a} className="flex justify-between gap-4 border-b border-slate-50 py-1 last:border-0"><span className="text-slate-400">{a}</span><span className="max-w-[200px] truncate text-right font-medium text-slate-600">{String(b)}</span></p>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Link to="/member-portal/shop" className="inline-flex h-7 items-center rounded-lg border border-slate-300 px-2.5 text-[10px] font-medium text-slate-600 hover:bg-slate-50">Shop again</Link>
              <button onClick={() => { order.items.forEach((i) => dispatch({ type: 'CART_ADD', code: i.code, qty: i.qty })); toast({ tone: 'success', title: 'Items added back to cart' }); navigate('/member-portal/cart') }} className="inline-flex h-7 items-center rounded-lg border border-slate-300 px-2.5 text-[10px] font-medium text-slate-600 hover:bg-slate-50">Reorder</button>
              <Link to="/consumer-store/online-orders" className="inline-flex h-7 items-center rounded-lg border border-slate-300 px-2.5 text-[10px] font-medium text-slate-600 hover:bg-slate-50">Store view</Link>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => { dispatch({ type: 'ORDER_STATUS', orderId: order.id, status: 'Cancelled', by: 'Member', note: 'Cancelled by member before processing' }); toast({ tone: 'warning', title: 'Order cancelled', message: 'Stock reservation released (demo).' }) }}
        title="Cancel this order?"
        tone="danger"
        confirmLabel="Cancel order"
        message={`${order.ref} will be cancelled and any reserved stock released. This cannot be undone.`}
      />
    </div>
  )
}

/* -------------------------------- accounts -------------------------------- */

export function MemberAccounts() {
  const { state } = useDemo()
  const member = memberById(state, state.memberSessionId)!
  const ledger = ledgerFor(state, member).slice(0, 5)
  const cards = [
    { label: 'Share Capital', value: peso(shareTotal(state, member)), hint: 'Paid-up equity', path: '/member-portal/share-capital', icon: Landmark, tone: 'bg-violet-50 text-violet-600' },
    { label: 'Savings & Deposits', value: peso(savingsTotal(state, member)), hint: 'Available balance', path: '/member-portal/savings', icon: PiggyBank, tone: 'bg-emerald-50 text-emerald-600' },
    { label: 'Loans', value: peso(outstandingLoans(state, member)), hint: 'Outstanding balance', path: '/member-portal/loans', icon: HandCoins, tone: 'bg-amber-50 text-amber-600' },
    { label: 'Installments', value: peso(activeInstallmentBalance(state, member)), hint: 'Active contracts', path: '/member-portal/installments', icon: ShoppingBag, tone: 'bg-sky-50 text-sky-600' },
  ]
  return (
    <div>
      <MPageHeader title="My Accounts" subtitle="All your cooperative accounts in one place" actions={<Link to="/member-portal/member-card" className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-[11.5px] font-medium text-slate-600 hover:bg-slate-50"><CreditCard size={12} /> Member card</Link>} />
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} to={c.path} className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:border-brand-300 hover:shadow">
            <div className="flex items-start justify-between"><p className="text-[9.5px] font-medium uppercase tracking-wide text-slate-400">{c.label}</p><span className={`flex h-6.5 w-6.5 items-center justify-center rounded-lg ${c.tone}`}><c.icon size={12} /></span></div>
            <p className="num mt-1.5 text-[17px] font-semibold text-slate-900">{c.value}</p>
            <p className="text-[9px] text-slate-400">{c.hint}</p>
          </Link>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Link to="/member-portal/vouchers" className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm hover:border-brand-300">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><Ticket size={14} /></span>
          <div><p className="text-[10.5px] font-semibold text-slate-700">My vouchers</p><p className="text-[9px] text-slate-400">{state.claimedVouchers.length} claimed · view center</p></div>
        </Link>
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><Gift size={14} /></span>
          <div><p className="text-[10.5px] font-semibold text-slate-700">Loyalty points</p><p className="text-[9px] text-slate-400">{120 + Math.floor(state.onlineOrders.filter((o) => o.memberId === member.id && o.status === 'Completed').reduce((s, o) => s + o.total, 0) / 100)} points earned</p></div>
        </div>
        <Link to="/member-portal/orders" className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm hover:border-brand-300">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><ShoppingBag size={14} /></span>
          <div><p className="text-[10.5px] font-semibold text-slate-700">Shopping history</p><p className="text-[9px] text-slate-400">{state.onlineOrders.filter((o) => o.memberId === member.id).length} orders</p></div>
        </Link>
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <MCard title="Recent transactions" action={<Link to="/member-portal/payments" className="text-[10px] font-medium text-brand-600 hover:underline">View all →</Link>}>
          <div className="divide-y divide-slate-100">
            {ledger.map((t) => (
              <div key={t.id} className="flex items-center gap-2 py-1.5 text-[10.5px] first:pt-0 last:pb-0">
                <span className={`flex h-5 w-5 items-center justify-center rounded-full ${t.amount < 0 ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-600'}`}>{t.amount < 0 ? '−' : '+'}</span>
                <span className="min-w-0 flex-1 truncate text-slate-600">{t.description}</span>
                <span className="text-[8.5px] text-slate-400">{shortDate(t.date)}</span>
                <span className="num font-medium text-slate-700">{peso(t.amount)}</span>
              </div>
            ))}
          </div>
        </MCard>
        <MCard title="Account services">
          <div className="grid grid-cols-2 gap-1.5">
            {[{ label: 'Deposit', path: '/member-portal/savings', icon: PiggyBank }, { label: 'Pay loan', path: '/member-portal/payments', icon: Wallet }, { label: 'Apply loan', path: '/member-portal/loans', icon: HandCoins }, { label: 'Statement', path: '/member-portal/documents', icon: FileText }, { label: 'Installment shop', path: '/member-portal/installments', icon: ShoppingBag }, { label: 'Support', path: '/member-portal/support', icon: LifeBuoy }].map((a) => (
              <Link key={a.label} to={a.path} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-[10.5px] font-medium text-slate-600 hover:border-brand-300 hover:text-brand-700"><a.icon size={12} /> {a.label}</Link>
            ))}
          </div>
        </MCard>
      </div>
    </div>
  )
}

/* ------------------------------- member card ------------------------------ */

function QrVisual({ value, size = 108 }: { value: string; size?: number }) {
  const n = 21
  let seed = 7
  for (let i = 0; i < value.length; i++) seed = (seed * 31 + value.charCodeAt(i)) >>> 0
  const filled = (x: number, y: number) => {
    const v = Math.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453
    return v - Math.floor(v) > 0.55
  }
  const inFinder = (x: number, y: number, ox: number, oy: number) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7
  const finderOn = (x: number, y: number, ox: number, oy: number) => {
    if (!inFinder(x, y, ox, oy)) return false
    const dx = x - ox, dy = y - oy
    return dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4)
  }
  const cells = []
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const finder = finderOn(x, y, 0, 0) || finderOn(x, y, n - 7, 0) || finderOn(x, y, 0, n - 7)
    const reserved = inFinder(x, y, 0, 0) || inFinder(x, y, n - 7, 0) || inFinder(x, y, 0, n - 7)
    cells.push(<span key={`${x}-${y}`} className={finder || (!reserved && filled(x, y)) ? 'bg-navy-900' : 'bg-transparent'} />)
  }
  return <div style={{ width: size, height: size, display: 'grid', gridTemplateColumns: `repeat(${n}, 1fr)`, gap: 1 }} className="rounded-md bg-white p-1.5 ring-1 ring-slate-200" aria-label="Demo QR code">{cells}</div>
}

export function MemberCard() {
  const { state } = useDemo()
  const toast = useToast()
  const member = memberById(state, state.memberSessionId)!
  const [verifyOpen, setVerifyOpen] = useState(false)
  const [scanned, setScanned] = useState(false)

  return (
    <div>
      <MPageHeader title="Digital Member Card" subtitle="Present this at the cooperative, store or partner merchants" />
      <div className="mx-auto max-w-lg">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-brand-900 to-brand-700 p-5 text-white shadow-xl">
          <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-sky-400/10 blur-2xl" />
          <div className="relative flex items-start justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-[15px] font-black ring-1 ring-inset ring-white/20">L</span>
              <div><p className="text-[12px] font-bold leading-tight">LOFT COOP</p><p className="text-[7.5px] uppercase tracking-[0.16em] text-white/50">Member Card</p></div>
            </div>
            <span className="rounded-md bg-white/10 px-2 py-0.5 text-[8.5px] font-medium text-emerald-200 ring-1 ring-inset ring-white/15">{member.status}</span>
          </div>
          <div className="relative mt-6 flex items-end justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/10 text-[16px] font-bold ring-1 ring-inset ring-white/20">{member.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>
              <div>
                <p className="text-[8.5px] uppercase tracking-[0.14em] text-white/40">Member name</p>
                <p className="text-[14px] font-semibold leading-tight">{member.name}</p>
                <p className="mt-1 font-mono text-[10px] text-white/60">Member no. {member.memberNo}</p>
              </div>
            </div>
            <QrVisual value={`LOFT-MEMBER-${member.memberNo}`} size={86} />
          </div>
          <div className="relative mt-5 flex items-end justify-between border-t border-white/10 pt-3 text-[8px] text-white/50">
            <div><p className="uppercase tracking-wide">Issued</p><p className="text-[9.5px] text-white/75">January 2022</p></div>
            <div><p className="uppercase tracking-wide">Branch</p><p className="text-[9.5px] text-white/75">{member.branch}</p></div>
            <div className="text-right"><p className="uppercase tracking-wide">Valid until</p><p className="text-[9.5px] text-white/75">December 2027</p></div>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button icon={<QrCode size={13} />} onClick={() => { setScanned(false); setVerifyOpen(true) }}>Verification QR</Button>
          <Button icon={<Download size={13} />} onClick={() => toast({ tone: 'info', title: 'Save card', message: 'Card download is simulated in this demo.' })}>Save card</Button>
        </div>
        <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3 text-[10px] leading-relaxed text-slate-500">
          <p className="flex items-center gap-1 font-semibold text-slate-700"><ShieldCheck size={11} className="text-emerald-600" /> Safe by design</p>
          The card QR contains only a demo member reference – never financial information. Store staff verify your identity against the member record. This card is not a payment instrument.
        </div>
      </div>

      <Modal open={verifyOpen} onClose={() => setVerifyOpen(false)} title="Member verification (POS)" description="Simulated scan at a cooperative store terminal." size="sm" footer={<Button onClick={() => setVerifyOpen(false)}>Close</Button>}>
        <div className="flex flex-col items-center">
          <QrVisual value={`LOFT-MEMBER-${member.memberNo}`} size={150} />
          <p className="mt-2 font-mono text-[10px] text-slate-400">MEMBER-{member.memberNo} · DEMO TOKEN</p>
          {scanned ? (
            <div className="mt-3 w-full rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center">
              <CheckCircle2 size={22} className="mx-auto text-emerald-600" />
              <p className="mt-1 text-[12px] font-semibold text-emerald-800">Member verified</p>
              <p className="text-[10px] text-emerald-700">{member.name} · {member.memberNo} · {member.status}</p>
              <p className="mt-0.5 text-[9px] text-emerald-600">Branch: {member.branch} · KYC verified</p>
            </div>
          ) : (
            <Button variant="primary" className="mt-3 w-full" icon={<QrCode size={13} />} onClick={() => setScanned(true)}>Simulate POS scan</Button>
          )}
          <p className="mt-2 text-center text-[8.5px] text-slate-400">Demo verification only · no financial data encoded.</p>
        </div>
      </Modal>
    </div>
  )
}

/* --------------------------------- profile -------------------------------- */

export function MemberProfileHub() {
  const { state, dispatch } = useDemo()
  const navigate = useNavigate()
  const toast = useToast()
  const member = memberById(state, state.memberSessionId)!
  const [confirmReset, setConfirmReset] = useState(false)
  const demoMembers = ['M-2016-0001', 'M-2019-0388', 'M-2020-0531', 'M-2024-0912', 'M-2020-0588'].map((id) => state.members.find((m) => m.id === id)).filter((m): m is NonNullable<typeof m> => Boolean(m))

  return (
    <div>
      <MPageHeader title="My Profile" subtitle="Personal details, preferences, security and demo controls" />
      <div className="grid gap-3 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <MCard>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-[14px] font-bold text-brand-700">{member.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5"><p className="text-[14px] font-semibold text-slate-900">{member.name}</p><Badge tone="positive">{member.status}</Badge><Badge tone="info">{member.category}</Badge></div>
                <p className="text-[10.5px] text-slate-400">{member.memberNo} · {member.branch} · Joined {shortDate(member.joined)}</p>
                <p className="text-[10px] text-slate-400">{member.phone} · {member.email}</p>
              </div>
            </div>
          </MCard>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[{ label: 'My Membership', path: '/member-portal/membership', icon: UserRound }, { label: 'Account Settings', path: '/member-portal/settings', icon: Settings }, { label: 'Member Card', path: '/member-portal/member-card', icon: CreditCard }, { label: 'My Documents', path: '/member-portal/documents', icon: FileText }, { label: 'Notifications', path: '/member-portal/notifications', icon: Bell }, { label: 'Help & Support', path: '/member-portal/support', icon: LifeBuoy }].map((a) => (
              <Link key={a.label} to={a.path} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2.5 text-[10.5px] font-medium text-slate-600 shadow-sm hover:border-brand-300 hover:text-brand-700"><a.icon size={13} /> {a.label}</Link>
            ))}
          </div>

          <MCard title="Demo controls" subtitle="Member Hub only – the ERP demo controls stay in System Administration → Demo Environment">
            <div className="grid gap-2 sm:grid-cols-2">
              <Button size="sm" icon={<Trash2 size={12} />} onClick={() => { dispatch({ type: 'CLEAR_ORDERS' }); toast({ tone: 'warning', title: 'Demo orders cleared', message: 'Online orders were removed. The seeded dataset can be restored with a full reset.' }) }}>Clear demo orders</Button>
              <Button size="sm" icon={<ShoppingCart size={12} />} onClick={() => { dispatch({ type: 'CART_CLEAR' }); toast({ tone: 'info', title: 'Cart reset' }) }}>Reset cart</Button>
              <Button size="sm" icon={<RotateCcw size={12} />} onClick={() => setConfirmReset(true)}>Restore default demo data</Button>
              <Button size="sm" variant="danger" icon={<LogOut size={12} />} onClick={() => { dispatch({ type: 'CART_CLEAR' }); dispatch({ type: 'MEMBER_LOGOUT' }); navigate('/member-portal/login') }}>Reset demo session</Button>
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <Field label="Select demo member">
                <select className="field-input" value={member.id} onChange={(e) => { const next = state.members.find((m) => m.id === e.target.value); if (next) { dispatch({ type: 'MEMBER_LOGIN', memberId: next.id }); toast({ tone: 'info', title: `Now signed in as ${next.name}`, message: `Status: ${next.status}` }) } }}>
                  {demoMembers.map((m) => <option key={m.id} value={m.id}>{m.memberNo} · {m.name} ({m.status})</option>)}
                </select>
              </Field>
              <Field label="Select demo application">
                <select className="field-input" value="" onChange={(e) => e.target.value && navigate(e.target.value)}>
                  <option value="">Choose an application…</option>
                  <option value="/member-portal">LOFT Member Hub</option>
                  <option value="/consumer-store">LOFT Consumer Store / POS</option>
                  <option value="/dashboard/executive">LOFT COOP ERP</option>
                </select>
              </Field>
            </div>
            <p className="mt-1.5 text-[9px] text-slate-400">Restoring defaults resets the shared demo dataset (all three applications) back to its presentation baseline.</p>
          </MCard>
        </div>

        <div className="space-y-3">
          <MCard title="Membership status">
            <div className="flex items-center justify-between text-[10.5px]"><span className="text-slate-400">Standing</span><Badge tone={member.status === 'Active' ? 'positive' : member.status === 'Pending' ? 'warning' : 'danger'}>{member.status}</Badge></div>
            <p className="mt-1.5 text-[10px] leading-relaxed text-slate-500">{member.status === 'Active' ? 'You have full access to the members-only grocery store and all member services.' : member.status === 'Pending' ? 'Grocery shopping opens after your membership is approved.' : 'Shopping is unavailable while your account is suspended. Contact your branch.'}</p>
            <Link to="/member-portal/membership" className="mt-1.5 inline-block text-[10px] font-medium text-brand-600 hover:underline">View membership details →</Link>
          </MCard>
          <MCard title="App version">
            <p className="text-[10.5px] text-slate-500">LOFT Member Hub · v1.5.0</p>
            <p className="text-[9.5px] text-slate-400">Demo build · The Loft I.T. Solutions</p>
            <p className="mt-1 flex items-center gap-1 text-[9px] text-emerald-600"><ShieldCheck size={10} /> No real credentials or payments</p>
          </MCard>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => { dispatch({ type: 'RESET' }); toast({ tone: 'warning', title: 'Demo data restored', message: 'All three applications were returned to the baseline dataset.' }) }}
        title="Restore default demo data?"
        tone="danger"
        confirmLabel="Restore defaults"
        message="This resets the shared demo dataset for the Member Hub, Consumer Store and ERP. Any orders, cart items and transactions created during this session will be lost."
      />
    </div>
  )
}
