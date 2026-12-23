import { ArrowRight, BadgePercent, ChevronRight, Clock3, Gift, Heart, Plus, Search, ShoppingBag, Sparkles, Star, Tag, Ticket, Truck, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge, Button, useToast } from '../../components/ui'
import { peso } from '../../lib/format'
import { GROCERY_CATEGORIES, availableQty, memberById, useDemo } from '../../store/demoStore'
import type { Product } from '../../data/demo'
import { CategoryArt } from './MemberShop'
import { BUNDLES, SUBCATS, VOUCHERS, brandOf, ratingOf, shopCategoryOf, soldOf, voucherStatus } from './marketHelpers'
import { MPageHeader } from './MemberApp'

/* ------------------------------ shared helpers ---------------------------- */

export function Stars({ rating, size = 10 }: { rating: number; size?: number }) {
  return <span className="inline-flex items-center gap-0.5 text-amber-400">{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={size} fill={n <= Math.round(rating) ? 'currentColor' : 'none'} className={n <= Math.round(rating) ? '' : 'text-slate-200'} />)}</span>
}

export function Countdown() {
  const [secs, setSecs] = useState(4 * 3600 + 32 * 60 + 18)
  useEffect(() => {
    const t = window.setInterval(() => setSecs((s) => Math.max(0, s - 1)), 1000)
    return () => window.clearInterval(t)
  }, [])
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold text-rose-600">
      <Clock3 size={10} /> Ends in {pad(Math.floor(secs / 3600))}:{pad(Math.floor((secs % 3600) / 60))}:{pad(secs % 60)}
    </span>
  )
}

/* -------------------------------- product card ---------------------------- */

export function MarketProduct({ p, width = 'w-full' }: { p: Product; width?: string }) {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const available = availableQty(state, p.code)
  const rate = state.settings.posDiscount
  const mp = Math.round(p.price * (1 - rate / 100) * 100) / 100
  const fav = state.favorites.includes(p.code)
  return (
    <div className={`group relative flex ${width} shrink-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-px hover:border-brand-300 hover:shadow`}>
      <Link to={`/member-portal/product/${p.code}`} className="relative block">
        <CategoryArt category={shopCategoryOf(p)} className="h-24 w-full rounded-none" />
        <span className="absolute left-1 top-1 rounded bg-rose-500 px-1 py-px text-[8px] font-bold text-white">−{rate + 5}%</span>
        <span className={`absolute bottom-1 left-1 rounded px-1 py-px text-[7.5px] font-semibold ${available === 0 ? 'bg-slate-700 text-white' : 'bg-white/90 text-emerald-700'}`}>{available === 0 ? 'Out of stock' : `${available} in stock`}</span>
      </Link>
      <button onClick={() => dispatch({ type: 'FAVORITE_TOGGLE', code: p.code })} className={`absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white/90 shadow-sm ${fav ? 'text-rose-500' : 'text-slate-400'}`} aria-label="Add to favorites">
        <Heart size={10} fill={fav ? 'currentColor' : 'none'} />
      </button>
      <div className="flex flex-1 flex-col p-2">
        <Link to={`/member-portal/product/${p.code}`} className="line-clamp-2 min-h-[26px] text-[9.5px] font-medium leading-snug text-slate-700 hover:text-brand-700">{p.name}</Link>
        <span className="text-[7.5px] text-slate-400">{brandOf(p)} · per {p.unit}</span>
        <div className="mt-0.5 flex items-baseline gap-1">
          <span className="num text-[11.5px] font-bold text-navy-900">{peso(mp)}</span>
          <span className="num text-[7.5px] text-slate-400 line-through">{peso(p.price)}</span>
        </div>
        <span className="flex items-center gap-0.5 text-[8px] text-amber-500"><Star size={8} fill="currentColor" /> {ratingOf(p).toFixed(1)} <span className="text-slate-300">· {soldOf(p, state.posSales)} sold</span></span>
        <Button size="xs" variant="primary" className="mt-1 w-full justify-center" disabled={available === 0} onClick={() => { dispatch({ type: 'CART_ADD', code: p.code }); toast({ tone: 'success', title: 'Added to cart', message: p.name }) }}>
          <Plus size={10} /> Add
        </Button>
      </div>
    </div>
  )
}

function SectionHeader({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mt-4">
      <div className="mb-2 flex items-end justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-1.5 text-[12.5px] font-bold text-slate-800">{title}{subtitle && <span className="text-[9px] font-normal text-slate-400">{subtitle}</span>}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

const Row = ({ products }: { products: Product[] }) => (
  <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
    {products.map((p) => (
      <MarketProduct key={p.code} p={p} width="w-[142px]" />
    ))}
  </div>
)

/* ------------------------------- marketplace home -------------------------- */

export function MarketplaceHome() {
  const { state, dispatch } = useDemo()
  const member = memberById(state, state.memberSessionId)!
  const navigate = useNavigate()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [focus, setFocus] = useState(false)
  const products = state.products
  const bestSellers = [...products].sort((a, b) => soldOf(b, state.posSales) - soldOf(a, state.posSales)).slice(0, 8)
  const recommended = products.slice(0, 8)
  const newArrivals = [...products].slice(-8).reverse()
  const deals = products.filter((_, i) => i % 3 === 0).slice(0, 8)
  const recently = state.recentlyViewed.map((c) => products.find((p) => p.code === c)).filter((p): p is Product => Boolean(p)).slice(0, 6)
  const purchaseCodes = [...new Set(state.onlineOrders.filter((o) => o.memberId === member.id).flatMap((o) => o.items.map((i) => i.code)))]
  const frequently = (purchaseCodes.length ? purchaseCodes.map((c) => products.find((p) => p.code === c)).filter((p): p is Product => Boolean(p)) : bestSellers.slice(0, 4)).slice(0, 6)

  const submitSearch = () => {
    if (q.trim()) dispatch({ type: 'RECORD_SEARCH', term: q.trim() })
    navigate(`/member-portal/shop/search${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`)
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] text-slate-400">Good morning, {member.name.split(' ')[0]} 👋</p>
          <h1 className="text-[17px] font-bold leading-tight tracking-tight text-navy-900">LOFT Member Market</h1>
        </div>
        <Link to="/member-portal/notifications" className="rounded-full border border-slate-200 bg-white p-2 text-slate-500" aria-label="Notifications"><Gift size={15} /></Link>
        <Link to="/member-portal/cart" className="relative rounded-full border border-slate-200 bg-white p-2 text-slate-600" aria-label="Cart">
          <ShoppingBag size={15} />
          {state.cart.reduce((s, c) => s + c.qty, 0) > 0 && <span className="absolute -right-1 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-rose-500 px-0.5 text-[8px] font-bold text-white">{state.cart.reduce((s, c) => s + c.qty, 0)}</span>}
        </Link>
      </div>

      <div className="relative mt-2">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => window.setTimeout(() => setFocus(false), 150)}
          onKeyDown={(e) => e.key === 'Enter' && submitSearch()}
          placeholder="Search groceries, brands, SKU…"
          className="h-10 w-full rounded-full border border-slate-200 bg-white pl-9 pr-20 text-[12px] shadow-sm outline-none focus:border-brand-400"
        />
        <button onClick={submitSearch} className="absolute right-1 top-1 h-8 rounded-full bg-brand-600 px-3 text-[10.5px] font-semibold text-white">Search</button>
        {focus && state.recentSearches.length > 0 && (
          <div className="absolute inset-x-0 top-11 z-20 rounded-xl border border-slate-200 bg-white p-2 shadow-pop">
            <p className="px-1 text-[8.5px] font-bold uppercase tracking-wide text-slate-400">Recent searches</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {state.recentSearches.map((t) => <button key={t} onMouseDown={() => { setQ(t); navigate(`/member-portal/shop/search?q=${encodeURIComponent(t)}`) }} className="rounded-full bg-slate-50 px-2 py-0.5 text-[9.5px] text-slate-500 ring-1 ring-inset ring-slate-200">{t}</button>)}
            </div>
            <p className="mt-1.5 px-1 text-[8.5px] font-bold uppercase tracking-wide text-slate-400">Popular</p>
            <div className="mt-1 flex flex-wrap gap-1">{['rice', 'coffee', 'milk', 'sardines', 'shampoo'].map((t) => <button key={t} onMouseDown={() => { setQ(t); navigate(`/member-portal/shop/search?q=${encodeURIComponent(t)}`) }} className="rounded-full bg-brand-50 px-2 py-0.5 text-[9.5px] text-brand-700">{t}</button>)}</div>
          </div>
        )}
      </div>

      <div className="-mx-1 mt-2.5 flex gap-2 overflow-x-auto px-1 pb-1">
        {[
          { title: 'Fresh market weekend', sub: 'Up to 20% off produce', cta: 'Shop produce', to: '/member-portal/shop/category/Fruits%20%26%20Vegetables', tone: 'from-emerald-600 to-teal-800', icon: Sparkles },
          { title: 'Voucher center', sub: 'Claim up to ₱200 off', cta: 'View vouchers', to: '/member-portal/vouchers', tone: 'from-brand-600 to-navy-900', icon: Ticket },
          { title: 'Coop account credit', sub: 'Shop now, settle monthly', cta: 'How it works', to: '/member-portal/accounts', tone: 'from-violet-600 to-indigo-900', icon: BadgePercent },
        ].map((b) => (
          <Link key={b.title} to={b.to} className={`relative w-[250px] shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br ${b.tone} p-3.5 text-white`}>
            <b.icon size={40} className="absolute -right-2 -top-2 text-white/10" />
            <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-white/60">Member exclusive</p>
            <p className="mt-0.5 text-[13px] font-bold leading-tight">{b.title}</p>
            <p className="text-[9.5px] text-white/70">{b.sub}</p>
            <span className="mt-2 inline-flex items-center gap-0.5 rounded-full bg-white/15 px-2 py-0.5 text-[8.5px] font-medium">{b.cta} <ArrowRight size={8} /></span>
          </Link>
        ))}
      </div>

      <SectionHeader title="Categories" action={<Link to="/member-portal/categories" className="text-[9.5px] font-medium text-brand-600">See all →</Link>}>
        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-5">
          {GROCERY_CATEGORIES.slice(0, 10).map((c) => (
            <Link key={c} to={`/member-portal/shop/category/${encodeURIComponent(c)}`} className="flex flex-col items-center gap-1 rounded-xl bg-white p-1.5 ring-1 ring-slate-100 hover:ring-brand-200">
              <CategoryArt category={c} className="h-9 w-9 rounded-full" />
              <span className="line-clamp-2 h-[20px] text-center text-[7.5px] font-medium leading-tight text-slate-500">{c}</span>
            </Link>
          ))}
        </div>
      </SectionHeader>

      <SectionHeader title="⚡ Flash Deals" subtitle="limited time" action={<Countdown />}>
        <Row products={deals} />
      </SectionHeader>

      <section className="mt-4 rounded-xl border border-brand-100 bg-gradient-to-r from-brand-50 to-sky-50 p-2.5">
        <div className="mb-1.5 flex items-center justify-between">
          <p className="flex items-center gap-1 text-[10.5px] font-bold text-brand-900"><Ticket size={11} /> Member vouchers</p>
          <Link to="/member-portal/vouchers" className="text-[8.5px] font-medium text-brand-600">Voucher center →</Link>
        </div>
        <div className="flex gap-1.5 overflow-x-auto">
          {VOUCHERS.slice(0, 4).map((v) => {
            const claimed = state.claimedVouchers.includes(v.code)
            return (
              <div key={v.code} className="flex w-[150px] shrink-0 items-center gap-1.5 rounded-lg border border-dashed border-brand-200 bg-white px-2 py-1.5">
                <Tag size={12} className="shrink-0 text-brand-500" />
                <div className="min-w-0 flex-1"><p className="truncate text-[8.5px] font-semibold text-slate-700">{v.title}</p><p className="truncate text-[7.5px] text-slate-400">{v.desc}</p></div>
                <button disabled={claimed} onClick={() => dispatch({ type: 'CLAIM_VOUCHER', code: v.code })} className={`shrink-0 rounded px-1 py-0.5 text-[7.5px] font-semibold ${claimed ? 'bg-slate-100 text-slate-400' : 'bg-brand-600 text-white'}`}>{claimed ? 'Claimed' : 'Claim'}</button>
              </div>
            )
          })}
        </div>
      </section>

      <SectionHeader title="Best Sellers" subtitle="most purchased" action={<Link to="/member-portal/shop/search" className="text-[9.5px] font-medium text-brand-600">Browse →</Link>}><Row products={bestSellers} /></SectionHeader>

      <SectionHeader title="Grocery Bundles" subtitle="save more">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {BUNDLES.map((b) => {
            const items = b.codes.map((c) => state.products.find((p) => p.code === c)).filter((p): p is Product => Boolean(p))
            const total = items.reduce((s, p) => s + p.price, 0)
            const bundlePrice = Math.round(total * 0.9 * 100) / 100
            return (
              <div key={b.id} className="w-[190px] shrink-0 rounded-xl border border-slate-200 bg-white p-2.5">
                <div className="flex -space-x-2">
                  {items.slice(0, 3).map((p) => <CategoryArt key={p.code} category={shopCategoryOf(p)} className="h-8 w-8 rounded-full ring-2 ring-white" />)}
                </div>
                <p className="mt-1 line-clamp-1 text-[10px] font-semibold text-slate-700">{b.name}</p>
                <p className="text-[8px] text-slate-400">{b.desc} · {items.length} items</p>
                <p className="num text-[11px] font-bold text-navy-900">{peso(bundlePrice)} <span className="text-[8px] font-normal text-slate-400 line-through">{peso(total)}</span></p>
                <Button size="xs" variant="primary" className="mt-1 w-full justify-center" onClick={() => { b.codes.forEach((c) => dispatch({ type: 'CART_ADD', code: c })); toast({ tone: 'success', title: 'Bundle added to cart', message: b.name }) }}>Add bundle</Button>
              </div>
            )
          })}
        </div>
      </SectionHeader>

      <SectionHeader title="Recommended for you" subtitle="based on member activity"><Row products={recommended} /></SectionHeader>
      <SectionHeader title="New Arrivals"><Row products={newArrivals} /></SectionHeader>
      {frequently.length > 0 && <SectionHeader title="Frequently Purchased"><Row products={frequently} /></SectionHeader>}
      {recently.length > 0 && <SectionHeader title="Recently Viewed"><Row products={recently} /></SectionHeader>}

      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3 text-center">
        <p className="flex items-center justify-center gap-1 text-[10px] font-semibold text-slate-600"><Truck size={11} className="text-brand-600" /> Pickup at any branch or home delivery</p>
        <p className="text-[8.5px] text-slate-400">Members-only grocery · fresh, frozen and household essentials · demo prices</p>
      </div>
    </div>
  )
}

/* -------------------------------- categories ------------------------------- */

export function MemberCategories() {
  const { state } = useDemo()
  return (
    <div>
      <MPageHeader title="Shop Categories" subtitle="Browse the members-only grocery catalog by category" />
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
        {GROCERY_CATEGORIES.map((c) => {
          const items = state.products.filter((p) => shopCategoryOf(p) === c)
          return (
            <div key={c} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <Link to={`/member-portal/shop/category/${encodeURIComponent(c)}`}>
                <CategoryArt category={c} className="h-20 w-full rounded-none" />
              </Link>
              <div className="p-2">
                <Link to={`/member-portal/shop/category/${encodeURIComponent(c)}`} className="flex items-center justify-between text-[10.5px] font-semibold text-slate-700 hover:text-brand-700">{c}<ChevronRight size={10} className="text-slate-300" /></Link>
                <p className="text-[8.5px] text-slate-400">{items.length} product(s)</p>
                <div className="mt-1 flex flex-wrap gap-0.5">
                  {(SUBCATS[c] ?? []).map((sub) => (
                    <Link key={sub} to={`/member-portal/shop/search?q=${encodeURIComponent(sub)}`} className="rounded bg-slate-50 px-1 py-px text-[7.5px] text-slate-500 ring-1 ring-inset ring-slate-100 hover:bg-brand-50 hover:text-brand-700">{sub}</Link>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* --------------------------------- vouchers -------------------------------- */

export function MemberVouchers() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const used = state.onlineOrders.map((o) => o.voucherCode)
  const rows = VOUCHERS.map((v) => ({ ...v, status: voucherStatus(v, state.claimedVouchers, used) }))
  const [tab, setTab] = useState('Available')
  const tabs = ['Available', 'Claimed', 'Used', 'Expired']
  const shown = rows.filter((r) => r.status === tab)
  return (
    <div>
      <MPageHeader title="Voucher Center" subtitle="Claim member vouchers and apply them at checkout" actions={<Link to="/member-portal/cart" className="inline-flex h-8 items-center rounded-lg bg-brand-600 px-3 text-[11.5px] font-medium text-white hover:bg-brand-700">Go to cart</Link>} />
      <div className="mb-3 flex gap-1 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap rounded-full px-3 py-1 text-[10.5px] font-medium ${tab === t ? 'bg-navy-900 text-white' : 'bg-white text-slate-500 ring-1 ring-inset ring-slate-200'}`}>{t} ({rows.filter((r) => r.status === t).length})</button>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {shown.map((v) => (
          <div key={v.code} className={`flex overflow-hidden rounded-xl border bg-white ${v.status === 'Expired' || v.status === 'Used' ? 'border-slate-100 opacity-70' : 'border-brand-200'}`}>
            <div className="flex w-20 shrink-0 flex-col items-center justify-center bg-gradient-to-br from-brand-50 to-sky-50 p-2 text-brand-700">
              <Ticket size={16} />
              <span className="mt-0.5 text-[8px] font-bold uppercase tracking-wide">{v.type === 'percent' ? `${v.value}%` : v.type === 'delivery' ? 'Free' : `₱${v.value}`}</span>
            </div>
            <div className="flex min-w-0 flex-1 items-center gap-2 p-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-[10.5px] font-semibold text-slate-700">{v.title}</p>
                <p className="text-[8.5px] text-slate-400">{v.desc}</p>
                <p className="mt-0.5 font-mono text-[8px] text-slate-400">{v.code} · valid until {v.expires}</p>
              </div>
              {v.status === 'Available' ? (
                <Button size="xs" variant="primary" onClick={() => { dispatch({ type: 'CLAIM_VOUCHER', code: v.code }); toast({ tone: 'success', title: 'Voucher claimed', message: v.title }) }}>Claim</Button>
              ) : (
                <Badge tone={v.status === 'Claimed' ? 'positive' : v.status === 'Used' ? 'neutral' : 'warning'}>{v.status}</Badge>
              )}
            </div>
          </div>
        ))}
        {shown.length === 0 && <p className="col-span-full rounded-xl border border-dashed border-slate-300 py-10 text-center text-[11px] text-slate-400">No vouchers in this tab.</p>}
      </div>
      <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-[9.5px] leading-relaxed text-amber-900">
        <p className="flex items-center gap-1 font-semibold"><Zap size={11} /> How vouchers work</p>
        Claim a voucher, then select it in the cart or at checkout. Vouchers validate the minimum purchase, expiry and usage. Each voucher can be used once – fully simulated for this demo.
      </div>
    </div>
  )
}
