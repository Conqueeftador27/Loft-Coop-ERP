import { ArrowLeft, BadgeCheck, ChevronRight, MapPin, Minus, Package, Plus, Search, ShieldCheck, ShoppingBag, Star, Store } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Badge, Button, useToast } from '../../components/ui'
import { peso, shortDate } from '../../lib/format'
import { memberById, useDemo } from '../../store/demoStore'
import type { MarketListing } from '../../store/demoStore'
import { CategoryArt } from './MemberShop'
import { MPageHeader } from './MemberApp'

export function ListingCard({ listing }: { listing: MarketListing }) {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const seller = state.merchants.find((m) => m.id === listing.sellerId)
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-brand-300 hover:shadow">
      <Link to={`/member-portal/listing/${listing.id}`}>
        <CategoryArt category={listing.category} className="h-24 w-full rounded-none" />
      </Link>
      <div className="flex flex-1 flex-col p-2">
        <p className="truncate text-[8px] text-emerald-600">
          Sold by <Link to={`/member-portal/merchant/${listing.sellerId}`} className="font-medium hover:underline">{seller?.name}</Link>
        </p>
        <Link to={`/member-portal/listing/${listing.id}`} className="line-clamp-2 min-h-[26px] text-[10px] font-medium leading-snug text-slate-700 hover:text-brand-700">{listing.name}</Link>
        <p className="num text-[11.5px] font-bold text-navy-900">{peso(listing.price)} <span className="text-[8px] font-normal text-slate-400">/ {listing.unit}</span></p>
        <p className="text-[8px] text-slate-400">{listing.stock} available · {seller?.barangay}</p>
        <Button size="xs" variant="primary" className="mt-1 w-full justify-center" disabled={listing.stock === 0} onClick={() => { dispatch({ type: 'CART_ADD', code: listing.id, sellerId: listing.sellerId }); toast({ tone: 'success', title: 'Added to cart', message: listing.name }) }}>
          <Plus size={10} /> Add
        </Button>
      </div>
    </div>
  )
}

export function LocalMarketplace() {
  const { state } = useDemo()
  const member = memberById(state, state.memberSessionId)!
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const merchants = state.merchants.filter((m) => m.status === 'Active')
  const listings = state.marketListings
    .filter((l) => l.status === 'Active' || l.status === 'Out of Stock')
    .filter((l) => cat === 'All' || l.category === cat)
    .filter((l) => !q || l.name.toLowerCase().includes(q.toLowerCase()))
  const cats = ['All', ...Array.from(new Set(state.marketListings.map((l) => l.category)))]

  if (member.status !== 'Active') {
    return (
      <div>
        <MPageHeader title="Local Merchant Marketplace" subtitle="Products from local cooperative suppliers" />
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <ShieldCheck size={26} className="mx-auto text-amber-500" />
          <p className="mt-2 text-[13px] font-semibold text-slate-800">Active membership required</p>
          <p className="mx-auto mt-1 max-w-sm text-[11px] text-slate-500">Your membership is <b>{member.status.toLowerCase()}</b>. Marketplace shopping opens once your account is active.</p>
          <Link to="/member-portal" className="mt-3 inline-flex h-8 items-center rounded-lg bg-brand-600 px-3 text-[11px] font-medium text-white">Back to dashboard</Link>
        </div>
      </div>
    )
  }

  return (
    <div>
      <MPageHeader title="Local Merchant Marketplace" subtitle="Shop products posted by local merchants and cooperative suppliers" actions={<Link to="/member-portal/shop" className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-[11px] font-medium text-slate-600 hover:bg-slate-50"><Store size={12} /> Coop Grocery</Link>} />

      <div className="mb-3 rounded-2xl bg-gradient-to-r from-emerald-700 via-teal-800 to-navy-900 p-4 text-white">
        <p className="text-[8.5px] font-semibold uppercase tracking-[0.16em] text-white/60">Community commerce</p>
        <p className="mt-0.5 text-[15px] font-bold">Support local sellers, delivered by your cooperative.</p>
        <p className="mt-0.5 text-[10px] text-white/70">{merchants.length} verified merchants · pickup at any branch or home delivery · demo listings</p>
      </div>

      <div className="mb-2 flex items-end justify-between">
        <p className="text-[11px] font-bold text-slate-700">Merchant stores</p>
        <span className="text-[9px] text-slate-400">Verified by the cooperative</span>
      </div>
      <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">
        {merchants.map((m) => (
          <Link key={m.id} to={`/member-portal/merchant/${m.id}`} className="flex w-[170px] shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm hover:border-brand-300">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[10px] font-bold text-emerald-700">{m.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
            <span className="min-w-0">
              <span className="block truncate text-[9.5px] font-semibold text-slate-700">{m.name}</span>
              <span className="flex items-center gap-0.5 text-[8px] text-amber-500"><Star size={7} fill="currentColor" /> {m.rating} <span className="text-slate-300">· {m.barangay.split(',')[0]}</span></span>
            </span>
          </Link>
        ))}
      </div>

      <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
        <div className="relative min-w-[160px] flex-1 sm:max-w-[230px]">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search merchant products…" className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-2 text-[11px] outline-none focus:border-brand-400" />
        </div>
        <div className="flex gap-1 overflow-x-auto">
          {cats.map((c) => <button key={c} onClick={() => setCat(c)} className={`whitespace-nowrap rounded-full px-2 py-1 text-[9.5px] font-medium ${cat === c ? 'bg-navy-900 text-white' : 'bg-white text-slate-500 ring-1 ring-inset ring-slate-200'}`}>{c}</button>)}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {listings.map((l) => <ListingCard key={l.id} listing={l} />)}
      </div>
      {listings.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 py-12 text-center text-[11px] text-slate-400">No merchant products match your search.</p>}
    </div>
  )
}

export function MerchantStorefront() {
  const { state } = useDemo()
  const { id } = useParams()
  const merchant = state.merchants.find((m) => m.id === id)
  const listings = state.marketListings.filter((l) => l.sellerId === id && (l.status === 'Active' || l.status === 'Out of Stock'))
  if (!merchant) return <div className="card p-8 text-center text-[12px] text-slate-500">Merchant not found. <Link to="/member-portal/marketplace" className="text-brand-600">Back to marketplace</Link></div>
  return (
    <div>
      <Link to="/member-portal/marketplace" className="mb-3 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-brand-600"><ArrowLeft size={13} /> Marketplace</Link>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-800 text-[15px] font-bold text-white">{merchant.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5"><h1 className="text-[15px] font-semibold text-slate-900">{merchant.name}</h1><Badge tone={merchant.status === 'Active' ? 'positive' : 'warning'}>{merchant.status}</Badge></div>
            <p className="text-[10px] text-slate-400">Owned by {merchant.owner} · {merchant.category}</p>
            <p className="flex flex-wrap items-center gap-x-3 text-[9.5px] text-slate-400"><span className="flex items-center gap-0.5 text-amber-500"><Star size={8} fill="currentColor" /> {merchant.rating} rating</span><span className="flex items-center gap-0.5"><MapPin size={8} /> {merchant.barangay}</span><span>Joined {shortDate(merchant.joined)}</span></p>
          </div>
          <span className="flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-[9px] font-medium text-emerald-700"><BadgeCheck size={11} /> Coop verified</span>
        </div>
      </div>
      <p className="mb-2 mt-3 text-[11px] font-bold text-slate-700">Products ({listings.length})</p>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
        {listings.map((l) => <ListingCard key={l.id} listing={l} />)}
      </div>
      {listings.length === 0 && <p className="py-10 text-center text-[11px] text-slate-400">This merchant has no active listings yet.</p>}
    </div>
  )
}

export function MarketListingDetail() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const navigate = useNavigate()
  const { id } = useParams()
  const listing = state.marketListings.find((l) => l.id === id)
  const seller = state.merchants.find((m) => m.id === listing?.sellerId)
  const [qty, setQty] = useState(1)
  if (!listing) return <div className="card p-8 text-center text-[12px] text-slate-500">Product not found. <Link to="/member-portal/marketplace" className="text-brand-600">Back to marketplace</Link></div>
  const related = state.marketListings.filter((l) => l.sellerId === listing.sellerId && l.id !== listing.id && l.status === 'Active').slice(0, 4)
  return (
    <div>
      <button onClick={() => navigate(-1)} className="mb-3 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-brand-600"><ArrowLeft size={13} /> Back</button>
      <div className="grid gap-3 lg:grid-cols-[340px_1fr]">
        <CategoryArt category={listing.category} className="h-60 w-full lg:h-72" />
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center gap-1.5"><Badge tone="neutral">{listing.category}</Badge><Badge tone={listing.stock > 0 ? 'positive' : 'danger'}>{listing.stock > 0 ? `${listing.stock} available` : 'Out of stock'}</Badge><span className="text-[8.5px] text-slate-400">DEMO LISTING</span></div>
          <h1 className="mt-1.5 text-[17px] font-semibold text-slate-900">{listing.name}</h1>
          <p className="text-[10px] text-slate-400">Listing {listing.id} · posted {shortDate(listing.postedAt)}</p>
          <div className="mt-2 flex items-center gap-2 rounded-lg bg-emerald-50/60 px-2.5 py-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-[9px] font-bold text-white">{seller?.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
            <div className="min-w-0 flex-1"><p className="truncate text-[10.5px] font-semibold text-emerald-900">{seller?.name}</p><p className="flex items-center gap-1 text-[8.5px] text-emerald-700/70"><Star size={7} fill="currentColor" /> {seller?.rating} · {seller?.barangay} · verified merchant</p></div>
            <Link to={`/member-portal/merchant/${listing.sellerId}`} className="text-[9px] font-medium text-emerald-700 hover:underline">Visit store →</Link>
          </div>
          <p className="num mt-3 text-[24px] font-bold text-navy-900">{peso(listing.price)} <span className="text-[11px] font-normal text-slate-400">per {listing.unit}</span></p>
          <p className="mt-1 text-[10.5px] leading-relaxed text-slate-500">{listing.description}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-lg border border-slate-200">
              <button onClick={() => setQty((x) => Math.max(1, x - 1))} className="p-1.5 text-slate-500"><Minus size={11} /></button>
              <span className="num w-7 text-center text-[11px] font-semibold">{qty}</span>
              <button onClick={() => setQty((x) => Math.min(listing.stock, x + 1))} className="p-1.5 text-slate-500"><Plus size={11} /></button>
            </div>
            <Button variant="primary" disabled={listing.stock === 0} icon={<ShoppingBagIcon />} onClick={() => { dispatch({ type: 'CART_ADD', code: listing.id, qty, sellerId: listing.sellerId }); toast({ tone: 'success', title: 'Added to cart', message: `${qty} × ${listing.name}` }) }}>Add to cart</Button>
            <Link to="/member-portal/cart" className="text-[10.5px] font-medium text-brand-600 hover:underline">View cart</Link>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-1.5 border-t border-slate-100 pt-2 text-[9px] text-slate-500">
            <span className="flex items-center gap-1"><ShieldCheck size={10} className="text-emerald-500" /> Coop verified seller</span>
            <span className="flex items-center gap-1"><Package size={10} /> Pickup or delivery</span>
            <span className="flex items-center gap-1"><ChevronRight size={10} /> Demo checkout</span>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <>
          <p className="mb-2 mt-4 text-[11px] font-bold text-slate-700">More from {seller?.name}</p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">{related.map((l) => <ListingCard key={l.id} listing={l} />)}</div>
        </>
      )}
    </div>
  )
}

function ShoppingBagIcon() {
  return <ShoppingBag size={13} />
}
