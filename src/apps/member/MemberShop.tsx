import { ArrowLeft, ArrowRight, Banknote, Building2, CheckCircle2, Clock3, CreditCard, Heart, Minus, Package, Plus, Search, Share2, ShieldAlert, ShieldCheck, ShoppingCart, Smartphone, Star, Store, Trash2, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Badge, Button, Field, useToast } from '../../components/ui'
import { peso } from '../../lib/format'
import {
  GROCERY_CATEGORIES,
  availableQty,
  cartCount,
  cartLines,
  creditLimit,
  creditUsed,
  memberById,
  useDemo,
} from '../../store/demoStore'
import type { OnlineOrder, OrderItem } from '../../store/demoStore'
import { MCard, MPageHeader } from './MemberApp'
import { VOUCHERS, brandOf, isPromo, ratingOf, shopCategoryOf, soldOf, voucherDiscountFor } from './marketHelpers'
import type { Product as ProductType } from '../../data/demo'

const CATEGORY_IMAGE: Record<string, string> = {
  'Rice & Grains': 'rice-grains',
  'Canned Goods': 'canned-goods',
  Beverages: 'beverages',
  Snacks: 'snacks',
  'Dairy Products': 'dairy',
  'Frozen Goods': 'frozen',
  'Meat & Seafood': 'meat-seafood',
  'Fruits & Vegetables': 'fruits-vegetables',
  'Household Essentials': 'household',
  'Personal Care': 'personal-care',
}

const CATEGORY_TONE: Record<string, string> = {
  'Rice & Grains': 'from-amber-100 to-orange-50 text-amber-700',
  'Canned Goods': 'from-rose-100 to-orange-50 text-rose-700',
  Beverages: 'from-sky-100 to-cyan-50 text-sky-700',
  Snacks: 'from-yellow-100 to-amber-50 text-yellow-700',
  'Dairy Products': 'from-blue-100 to-slate-50 text-blue-700',
  'Frozen Goods': 'from-cyan-100 to-sky-50 text-cyan-700',
  'Meat & Seafood': 'from-red-100 to-rose-50 text-red-700',
  'Fruits & Vegetables': 'from-lime-100 to-emerald-50 text-lime-700',
  'Household Essentials': 'from-violet-100 to-slate-50 text-violet-700',
  'Personal Care': 'from-pink-100 to-rose-50 text-pink-700',
}

export function CategoryArt({ category, className = '' }: { category: string; className?: string }) {
  const slug = CATEGORY_IMAGE[category]
  const tone = CATEGORY_TONE[category] ?? 'from-slate-100 to-slate-50 text-slate-600'
  return (
    <div className={`relative flex items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br ${tone} ${className}`}>
      {slug && <img src={`/images/grocery/${slug}.png`} alt="" className="absolute inset-0 h-full w-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none' }} />}
      <Package size={22} className="relative opacity-60" />
    </div>
  )
}

const memberPriceOf = (p: ProductType, rate: number) => Math.round(p.price * (1 - rate / 100) * 100) / 100

/* ---------------------------------- shop ---------------------------------- */

function ShopRestricted({ status, name }: { status: string; name: string }) {
  const pending = status === 'Pending'
  return (
    <div>
      <MPageHeader title="Members-Only Grocery Store" subtitle="Exclusive to active cooperative members" />
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${pending ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'}`}>
          <ShieldAlert size={26} />
        </div>
        <h2 className="mt-3 text-[16px] font-semibold text-slate-900">{pending ? 'Account verification required' : 'Shopping access unavailable'}</h2>
        <p className="mx-auto mt-1.5 max-w-sm text-[12px] leading-relaxed text-slate-500">
          {pending
            ? `Hi ${name.split(' ')[0]}, your membership application is still pending. The grocery store opens once your membership is approved and activated. You can continue using the rest of your member dashboard.`
            : `Hi ${name.split(' ')[0]}, your membership is currently ${status.toLowerCase()}. Members-only shopping is unavailable until your account is reinstated. Please contact your branch or the Membership Desk.`}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Link to="/member-portal" className="inline-flex h-8 items-center rounded-lg bg-brand-600 px-3 text-[11.5px] font-medium text-white hover:bg-brand-700">Back to dashboard</Link>
          <Link to="/member-portal/support" className="inline-flex h-8 items-center rounded-lg border border-slate-300 px-3 text-[11.5px] font-medium text-slate-600 hover:bg-slate-50">Contact support</Link>
        </div>
        <p className="mt-3 text-[9.5px] text-slate-400">Demo: membership status <b>{status}</b> · access rules are simulated.</p>
      </div>
    </div>
  )
}

export function ShopResults() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const { category } = useParams()
  const [params] = useSearchParams()
  const member = memberById(state, state.memberSessionId)!
  const [q, setQ] = useState(params.get('q') ?? '')
  const [cat, setCat] = useState(category ?? 'All')
  const [sort, setSort] = useState('Recommended')
  const [brand, setBrand] = useState('All brands')
  const [maxPrice, setMaxPrice] = useState('')
  const [inStock, setInStock] = useState(false)
  const [promo, setPromo] = useState(false)

  if (member.status !== 'Active') return <ShopRestricted status={member.status} name={member.name} />

  const rate = state.settings.posDiscount
  const list = state.products
    .filter((p) => cat === 'All' || shopCategoryOf(p) === cat)
    .filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase()) || p.code.toLowerCase().includes(q.toLowerCase()))
    .filter((p) => brand === 'All brands' || brandOf(p) === brand)
    .filter((p) => !maxPrice || p.price <= Number(maxPrice))
    .filter((p) => !inStock || availableQty(state, p.code) > 0)
    .filter((p) => !promo || isPromo(p))
    .sort((a, b) =>
      sort === 'Price: low to high'
        ? a.price - b.price
        : sort === 'Price: high to low'
          ? b.price - a.price
          : sort === 'Best Selling'
            ? soldOf(b, state.posSales) - soldOf(a, state.posSales)
            : sort === 'Highest Rated'
              ? ratingOf(b) - ratingOf(a)
              : sort === 'Newest'
                ? b.code.localeCompare(a.code)
                : a.name.localeCompare(b.name),
    )

  const count = cartCount(state)

  return (
    <div>
      <MPageHeader
        title="Members-Only Grocery Store"
        subtitle="Fresh groceries and household essentials at member prices – pickup or delivery"
        actions={<Link to="/member-portal/cart" className="relative inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-600 px-3 text-[11.5px] font-medium text-white hover:bg-brand-700"><ShoppingCart size={13} /> Cart {count > 0 && <span className="rounded-full bg-white/25 px-1.5 text-[10px]">{count}</span>}</Link>}
      />

      <div className="mb-3 rounded-2xl bg-gradient-to-r from-emerald-50 via-brand-50 to-white p-3.5 ring-1 ring-inset ring-emerald-100">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white"><ShieldCheck size={13} /></span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold text-slate-800">Active member verified · {member.name} ({member.memberNo})</p>
            <p className="text-[9.5px] text-slate-500">Member pricing is applied automatically. Cooperative credit available: {peso(Math.max(0, creditLimit(state, member) - creditUsed(state, member)))}</p>
          </div>
          <Badge tone="positive">Shopping enabled</Badge>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products or SKU…" className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-2.5 text-[12px] outline-none focus:border-brand-400" />
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-[11px] text-slate-600 outline-none">
          {['Recommended', 'Best Selling', 'Price: low to high', 'Price: high to low', 'Newest', 'Highest Rated'].map((s) => <option key={s}>{s}</option>)}
        </select>
        <span className="ml-auto text-[10px] text-slate-400">{list.length} products · DEMO DATA</span>
      </div>

      <div className="mb-3 flex gap-1 overflow-x-auto pb-1">
        {['All', ...GROCERY_CATEGORIES].map((c) => (
          <button key={c} onClick={() => setCat(c)} className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10.5px] font-medium transition ${cat === c ? 'bg-navy-900 text-white' : 'bg-white text-slate-500 ring-1 ring-inset ring-slate-200 hover:bg-slate-50'}`}>{c}</button>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-1.5 text-[10px]">
        <select value={brand} onChange={(e) => setBrand(e.target.value)} className="h-7 rounded-md border border-slate-200 bg-white px-2 text-[10px] text-slate-600">
          {['All brands', ...Array.from(new Set(state.products.map(brandOf)))].map((b) => <option key={b}>{b}</option>)}
        </select>
        <input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Max price ₱" inputMode="numeric" className="h-7 w-24 rounded-md border border-slate-200 bg-white px-2 text-[10px] outline-none focus:border-brand-400" />
        <label className="flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 text-slate-500"><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="accent-brand-600" /> In stock</label>
        <label className="flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 text-slate-500"><input type="checkbox" checked={promo} onChange={(e) => setPromo(e.target.checked)} className="accent-brand-600" /> Promotions</label>
        <span className="flex h-7 items-center rounded-md bg-emerald-50 px-2 font-medium text-emerald-700">Member-exclusive catalog</span>
        {(brand !== 'All brands' || maxPrice || inStock || promo || q) && (
          <button onClick={() => { setBrand('All brands'); setMaxPrice(''); setInStock(false); setPromo(false); setQ('') }} className="h-7 rounded-md px-2 font-medium text-brand-600 hover:bg-brand-50">Clear filters</button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {list.map((p) => {
          const available = availableQty(state, p.code)
          return (
            <div key={p.code} className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-px hover:border-brand-300 hover:shadow">
              <Link to={`/member-portal/product/${p.code}`} className="block">
                <CategoryArt category={shopCategoryOf(p)} className="h-24 w-full rounded-none" />
              </Link>
              <div className="flex flex-1 flex-col p-2.5">
                <Link to={`/member-portal/product/${p.code}`} className="line-clamp-2 min-h-[28px] text-[10.5px] font-medium leading-snug text-slate-700 hover:text-brand-700">{p.name}</Link>
                <p className="mt-0.5 text-[8.5px] text-slate-400">{p.code} · per {p.unit}</p>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="num text-[12.5px] font-semibold text-navy-900">{peso(memberPriceOf(p, rate))}</span>
                  <span className="num text-[9px] text-slate-400 line-through">{peso(p.price)}</span>
                </div>
                <span className="text-[8px] font-medium text-emerald-600">Member price · save {rate}%</span>
                <span className={`mt-0.5 text-[8.5px] ${available === 0 ? 'text-rose-500' : 'text-slate-400'}`}>{available === 0 ? 'Out of stock' : `${available} available`}</span>
                <Button
                  size="xs"
                  variant="primary"
                  className="mt-1.5 w-full justify-center"
                  disabled={available === 0}
                  onClick={() => {
                    dispatch({ type: 'CART_ADD', code: p.code })
                    toast({ tone: 'success', title: 'Added to cart', message: p.name })
                  }}
                >
                  <Plus size={11} /> Add to cart
                </Button>
              </div>
            </div>
          )
        })}
      </div>
      {list.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 py-12 text-center text-[11px] text-slate-400">No products match your search.</p>}
    </div>
  )
}

/* -------------------------------- product --------------------------------- */

export function MemberProduct() {
  const { state, dispatch } = useDemo()
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const member = memberById(state, state.memberSessionId)!
  const product = state.products.find((p) => p.code === id)
  const [qty, setQty] = useState(1)
  useEffect(() => {
    if (product) dispatch({ type: 'VIEW_PRODUCT', code: product.code })
  }, [product?.code]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!product) return <Navigate to="/member-portal/shop" replace />
  if (member.status !== 'Active') return <ShopRestricted status={member.status} name={member.name} />
  const available = availableQty(state, product.code)
  const rate = state.settings.posDiscount
  const mp = memberPriceOf(product, rate)

  return (
    <div>
      <button onClick={() => navigate(-1)} className="mb-3 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-brand-600"><ArrowLeft size={13} /> Back to shop</button>
      <div className="grid gap-3 lg:grid-cols-[360px_1fr]">
        <CategoryArt category={shopCategoryOf(product)} className="h-64 w-full lg:h-80" />
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="neutral">{shopCategoryOf(product)}</Badge>
            <Badge tone={available > 0 ? 'positive' : 'danger'}>{available > 0 ? `${available} available` : 'Out of stock'}</Badge>
            <span className="text-[9px] text-slate-400">DEMO DATA</span>
          </div>
          <h1 className="mt-2 text-[19px] font-semibold tracking-tight text-slate-900">{product.name}</h1>
          <p className="text-[10.5px] text-slate-400">SKU {product.code} · sold per {product.unit} · {product.warehouse}</p>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px]">
            <span className="rounded bg-slate-50 px-1.5 py-0.5 font-medium text-slate-500 ring-1 ring-inset ring-slate-200">{brandOf(product)}</span>
            <span className="flex items-center gap-1 text-amber-500"><Star size={10} fill="currentColor" /> {ratingOf(product).toFixed(1)} <span className="text-slate-400">({18 + (product.code.charCodeAt(5) % 60)} reviews · {soldOf(product, state.posSales)} sold)</span></span>
            <button onClick={() => dispatch({ type: 'FAVORITE_TOGGLE', code: product.code })} className={`flex items-center gap-1 rounded-md border px-1.5 py-0.5 ${state.favorites.includes(product.code) ? 'border-rose-200 bg-rose-50 text-rose-600' : 'border-slate-200 text-slate-500'}`}>
              <Heart size={10} fill={state.favorites.includes(product.code) ? 'currentColor' : 'none'} /> {state.favorites.includes(product.code) ? 'Favorited' : 'Favorite'}
            </button>
            <button
              onClick={() => {
                if (navigator.share) void navigator.share({ title: product.name, text: `Check out ${product.name} at the LOFT Member Market`, url: window.location.href }).catch(() => {})
                else toast({ tone: 'info', title: 'Share product', message: `${window.location.origin}/member-portal/product/${product.code}` })
              }}
              className="flex items-center gap-1 rounded-md border border-slate-200 px-1.5 py-0.5 text-slate-500"
            >
              <Share2 size={10} /> Share
            </button>
          </div>

          <div className="mt-3 flex items-end gap-2">
            <p className="num text-[28px] font-semibold leading-none text-navy-900">{peso(mp)}</p>
            <p className="text-[11.5px] text-slate-400 line-through">{peso(product.price)}</p>
            <Badge tone="positive">Member −{rate}%</Badge>
          </div>
          <p className="mt-1 text-[10px] text-slate-500">Regular price {peso(product.price)} · you save {peso(product.price - mp)} per {product.unit}</p>

          <p className="mt-3 text-[10.5px] leading-relaxed text-slate-500">{product.name} from {brandOf(product)} – a member-favorite {shopCategoryOf(product).toLowerCase()} item at the LOFT Consumer Store. Quality checked and sold per {product.unit}.</p>
          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-0.5 rounded-lg bg-slate-50 p-2 text-[9.5px] text-slate-500">
            {[['SKU', product.code], ['Category', shopCategoryOf(product)], ['Brand', brandOf(product)], ['Unit', product.unit], ['Warehouse', product.warehouse], ['Stock on hand', `${product.stock} ${product.unit}`]].map(([a, b]) => (
              <p key={a} className="flex justify-between"><span className="text-slate-400">{a}</span><span className="font-medium text-slate-600">{b}</span></p>
            ))}
          </div>

          <div className="mt-3">
            <p className="text-[11px] font-semibold text-slate-700">Customer reviews (demo)</p>
            {[{ name: 'Maria D.', text: 'Fresh and well-packed. The member price is a big help.', stars: 5 }, { name: 'Juan P.', text: 'Good value, pickup was quick at the Main Office.', stars: 4 }, { name: 'Lourdes B.', text: 'Quality is consistent. Will buy again.', stars: 5 }].map((r) => (
              <div key={r.name} className="border-b border-slate-100 py-1.5 last:border-0">
                <p className="flex items-center gap-1 text-[10px] font-medium text-slate-600">{r.name} <span className="text-amber-400">{'★'.repeat(r.stars)}</span></p>
                <p className="text-[9.5px] text-slate-400">{r.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-3">
            <p className="text-[11px] font-semibold text-slate-700">Frequently bought together</p>
            <div className="mt-1 flex gap-1.5 overflow-x-auto">
              {state.products.filter((x) => x.code !== product.code && shopCategoryOf(x) === shopCategoryOf(product)).slice(0, 3).map((x) => (
                <Link key={x.code} to={`/member-portal/product/${x.code}`} className="flex w-[100px] shrink-0 flex-col rounded-lg border border-slate-200 p-1.5">
                  <CategoryArt category={shopCategoryOf(x)} className="h-12 w-full" />
                  <span className="mt-0.5 line-clamp-2 text-[8px] leading-tight text-slate-500">{x.name}</span>
                  <span className="num text-[9px] font-semibold">{peso(x.price)}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-3">
            <p className="text-[11px] font-semibold text-slate-700">Related products</p>
            <div className="mt-1 grid grid-cols-4 gap-1.5">
              {state.products.filter((x) => x.code !== product.code && shopCategoryOf(x) === shopCategoryOf(product)).slice(0, 4).map((x) => (
                <Link key={x.code} to={`/member-portal/product/${x.code}`} className="rounded-lg border border-slate-200 p-1">
                  <CategoryArt category={shopCategoryOf(x)} className="h-10 w-full" />
                  <span className="mt-0.5 line-clamp-1 text-[7.5px] text-slate-500">{x.name}</span>
                  <span className="num block text-[8px] font-semibold">{peso(x.price)}</span>
                </Link>
              ))}
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <div className="flex items-center rounded-lg border border-slate-200">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-1.5 text-slate-500 hover:bg-slate-50"><Minus size={12} /></button>
              <span className="num w-8 text-center text-[12px] font-semibold">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(available, q + 1))} className="p-1.5 text-slate-500 hover:bg-slate-50"><Plus size={12} /></button>
            </div>
            <Button
              variant="primary"
              size="md"
              disabled={available === 0}
              icon={<ShoppingCart size={14} />}
              onClick={() => {
                dispatch({ type: 'CART_ADD', code: product.code, qty })
                toast({ tone: 'success', title: 'Added to cart', message: `${qty} × ${product.name}` })
              }}
            >
              Add to cart
            </Button>
            <Link to="/member-portal/cart" className="text-[11px] font-medium text-brand-600 hover:underline">View cart ({cartCount(state)})</Link>
            <Button variant="dark" size="md" onClick={() => { dispatch({ type: 'CART_ADD', code: product.code, qty }); navigate('/member-portal/checkout') }}>Buy now</Button>
          </div>

          <div className="mt-5 grid gap-2 border-t border-slate-100 pt-4 sm:grid-cols-3">
            {[[<Store key="s" size={13} />, 'Store pickup', 'Main Office · free'], [<Truck key="t" size={13} />, 'Home delivery', 'From ₱50 · 1–2 days'], [<ShieldCheck key="c" size={13} />, 'Member credit', `${peso(Math.max(0, creditLimit(state, member) - creditUsed(state, member)))} available`]].map(([icon, title, desc]) => (
              <div key={String(title)} className="flex items-start gap-2 rounded-lg border border-slate-100 p-2">
                <span className="mt-0.5 text-brand-600">{icon}</span>
                <div><p className="text-[10px] font-medium text-slate-700">{title}</p><p className="text-[9px] text-slate-400">{desc}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------- cart ---------------------------------- */

export function MemberCart() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const member = memberById(state, state.memberSessionId)!
  if (member.status !== 'Active') return <ShopRestricted status={member.status} name={member.name} />
  const lines = cartLines(state)
  const selected = lines.filter((l) => l.selected)
  const subtotal = selected.reduce((s, l) => s + l.lineTotal, 0)
  const memberTotal = selected.reduce((s, l) => s + l.memberTotal, 0)
  const savings = subtotal - memberTotal
  const claimed = VOUCHERS.filter((v) => state.claimedVouchers.includes(v.code))
  const voucher = claimed.find((v) => v.code === state.cartVoucher)
  const voucherResult = voucher ? voucherDiscountFor(voucher, memberTotal, 0) : null
  const total = Math.max(0, memberTotal - (voucherResult?.ok ? voucherResult.discount : 0))
  const saved = state.savedForLater

  return (
    <div>
      <MPageHeader title="Shopping Cart" subtitle="Review your items before checkout" />
      {lines.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <ShoppingCart size={30} className="mx-auto text-slate-200" />
          <p className="mt-2 text-[12px] font-medium text-slate-500">Your cart is empty</p>
          <p className="text-[10.5px] text-slate-400">Browse the members-only grocery store to add products.</p>
          <Link to="/member-portal/shop" className="mt-3 inline-flex h-8 items-center rounded-lg bg-brand-600 px-3 text-[11px] font-medium text-white hover:bg-brand-700">Go shopping</Link>
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-[1fr_320px]">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-2.5">
              <input type="checkbox" checked={lines.length > 0 && lines.every((l) => l.selected)} onChange={(e) => dispatch({ type: 'CART_SELECT_ALL', selected: e.target.checked })} className="accent-brand-600" aria-label="Select all" />
              <p className="text-[12px] font-semibold text-slate-800">{selected.length} of {lines.length} selected</p>
              <button onClick={() => dispatch({ type: 'CART_CLEAR' })} className="ml-auto text-[10px] font-medium text-slate-400 hover:text-rose-500">Clear cart</button>
            </div>
            <div className="divide-y divide-slate-100">
              {lines.map((l) => {
                const available = l.market ? l.product.stock : availableQty(state, l.code)
                return (
                  <div key={l.code} className="flex flex-wrap items-center gap-3 px-4 py-3">
                    <input type="checkbox" checked={l.selected} onChange={() => dispatch({ type: 'CART_TOGGLE', code: l.code })} className="accent-brand-600" aria-label={`Select ${l.product.name}`} />
                    <CategoryArt category={shopCategoryOf(l.product)} className="h-12 w-12 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <Link to={l.market ? `/member-portal/listing/${l.code}` : `/member-portal/product/${l.code}`} className="truncate text-[11.5px] font-medium text-slate-700 hover:text-brand-700">{l.product.name}</Link>
                      <p className="text-[9.5px] text-slate-400">{l.code} · {peso(l.product.price)} / {l.product.unit} · {available} available{l.market && <span className="text-emerald-600"> · Sold by {l.sellerName}</span>}</p>
                    </div>
                    <div className="flex items-center rounded-lg border border-slate-200">
                      <button onClick={() => dispatch({ type: 'CART_SET', code: l.code, qty: l.qty - 1 })} className="p-1 text-slate-500 hover:bg-slate-50"><Minus size={11} /></button>
                      <span className="num w-7 text-center text-[10.5px] font-semibold">{l.qty}</span>
                      <button onClick={() => { if (l.qty >= available) { toast({ tone: 'warning', title: 'Stock limit reached' }); return } dispatch({ type: 'CART_SET', code: l.code, qty: l.qty + 1 }) }} className="p-1 text-slate-500 hover:bg-slate-50"><Plus size={11} /></button>
                    </div>
                    <span className="num w-20 text-right text-[11.5px] font-semibold text-slate-800">{peso(l.memberTotal)}</span>
                    <button onClick={() => dispatch({ type: 'SAVE_FOR_LATER', code: l.code })} className="text-[9px] font-medium text-slate-400 hover:text-brand-600">Save</button>
                    <button onClick={() => dispatch({ type: 'CART_REMOVE', code: l.code })} className="text-slate-300 hover:text-rose-500"><Trash2 size={13} /></button>
                  </div>
                )
              })}
            </div>
            <div className="border-t border-slate-100 px-4 py-2">
              <Link to="/member-portal/shop" className="inline-flex items-center gap-1 text-[10.5px] font-medium text-brand-600 hover:underline"><ArrowLeft size={11} /> Continue shopping</Link>
            </div>
            {saved.length > 0 && (
              <div className="border-t border-slate-100 px-4 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Saved for later ({saved.length})</p>
                {saved.map((l) => {
                  const p = state.products.find((x) => x.code === l.code)
                  return (
                    <div key={l.code} className="flex items-center gap-2 border-b border-slate-50 py-1.5 text-[10.5px] last:border-0">
                      <span className="min-w-0 flex-1 truncate text-slate-600">{p?.name ?? l.code}</span>
                      <span className="num text-slate-400">{peso(p?.price ?? 0)}</span>
                      <button onClick={() => dispatch({ type: 'MOVE_TO_CART', code: l.code })} className="font-medium text-brand-600 hover:underline">Move to cart</button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="h-fit rounded-2xl border border-slate-200 bg-white p-4">
            <h3 className="text-[12px] font-semibold text-slate-800">Order summary</h3>
            <div className="mt-2 space-y-1 text-[11px]">
              <p className="flex justify-between text-slate-500"><span>Subtotal ({selected.reduce((s, l) => s + l.qty, 0)} items)</span><span className="num text-slate-700">{peso(subtotal)}</span></p>
              <p className="flex justify-between text-slate-500"><span>Member discount</span><span className="num text-emerald-600">− {peso(savings)}</span></p>
              <select
                value={state.cartVoucher ?? ''}
                onChange={(e) => dispatch({ type: 'SET_CART_VOUCHER', code: e.target.value || null })}
                className="h-7 w-full rounded-md border border-slate-200 bg-white px-1.5 text-[10px] text-slate-600"
              >
                <option value="">Apply a voucher…</option>
                {claimed.map((v) => <option key={v.code} value={v.code}>{v.title} · {v.desc}</option>)}
              </select>
              {voucher && (
                <p className={`flex justify-between text-[10px] ${voucherResult?.ok ? 'text-emerald-600' : 'text-rose-500'}`}>
                  <span>{voucherResult?.ok ? `Voucher ${voucher.code}` : voucherResult?.reason}</span>
                  <span className="num">{voucherResult?.ok ? `− ${peso(voucherResult.discount)}` : ''}</span>
                </p>
              )}
              <p className="flex justify-between text-slate-500"><span>Delivery fee</span><span className="text-slate-400">From ₱50 at checkout</span></p>
              <p className="flex justify-between border-t border-dashed border-slate-200 pt-1.5 text-[13px] font-semibold"><span>Estimated total</span><span className="num">{peso(total)}</span></p>
            </div>
            {selected.length > 0 ? (
              <Link to="/member-portal/checkout" className="mt-3 flex h-9 items-center justify-center gap-1 rounded-lg bg-brand-600 text-[12px] font-medium text-white hover:bg-brand-700">Proceed to checkout <ArrowRight size={12} /></Link>
            ) : (
              <span className="mt-3 flex h-9 items-center justify-center rounded-lg bg-slate-100 text-[12px] font-medium text-slate-400">Select items to checkout</span>
            )}
            <p className="mt-1.5 text-center text-[8.5px] text-slate-400">Prices include VAT where applicable · demo order</p>
          </div>
        </div>
      )}
    </div>
  )
}

/* -------------------------------- checkout -------------------------------- */

const PAYMENTS = [
  { id: 'Cash on Pickup', desc: 'Pay at the branch counter', icon: Banknote },
  { id: 'Cash on Delivery', desc: 'Pay the rider on delivery', icon: Truck },
  { id: 'GCash', desc: 'Simulated e-wallet payment', icon: Smartphone },
  { id: 'Maya', desc: 'Simulated e-wallet payment', icon: Smartphone },
  { id: 'Bank Transfer', desc: 'Simulated bank transfer', icon: Building2 },
  { id: 'Cooperative Account Credit', desc: 'Charge to your member credit', icon: CreditCard },
]

const BRANCHES = ['Main Office', 'Branch 2 – Bauang', 'Branch 3 – Agoo']
const DELIVERY_FEE = 50

export function MemberCheckout() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const member = memberById(state, state.memberSessionId)!
  const [step, setStep] = useState(0)
  const [fulfillment, setFulfillment] = useState<'Pickup' | 'Delivery'>('Pickup')
  const [branch, setBranch] = useState('Main Office')
  const [pickupDate, setPickupDate] = useState('2025-12-20')
  const [pickupTime, setPickupTime] = useState('10:00 AM')
  const [contact, setContact] = useState(member.phone)
  const [address, setAddress] = useState(member.address)
  const [instructions, setInstructions] = useState('')
  const [payment, setPayment] = useState('Cash on Pickup')
  const [placed, setPlaced] = useState<OnlineOrder | null>(null)
  const [creditDecision, setCreditDecision] = useState<'Pending' | 'Approved' | 'Declined'>('Pending')
  const lines = cartLines(state).filter((l) => l.selected)
  if (member.status !== 'Active') return <ShopRestricted status={member.status} name={member.name} />

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0)
  const discount = lines.reduce((s, l) => s + (l.lineTotal - l.memberTotal), 0)
  const deliveryFee = fulfillment === 'Delivery' ? DELIVERY_FEE : 0
  const claimed = VOUCHERS.filter((v) => state.claimedVouchers.includes(v.code))
  const voucher = claimed.find((v) => v.code === state.cartVoucher)
  const voucherResult = voucher ? voucherDiscountFor(voucher, subtotal - discount, deliveryFee) : null
  const voucherDiscount = voucherResult?.ok ? voucherResult.discount : 0
  const finalDelivery = voucherResult?.ok ? voucherResult.delivery : deliveryFee
  const total = Math.max(0, subtotal - discount + finalDelivery - voucherDiscount)
  const availableCredit = Math.max(0, creditLimit(state, member) - creditUsed(state, member))
  const creditExceeded = payment === 'Cooperative Account Credit' && total > availableCredit

  const steps = ['Fulfillment', 'Payment', 'Review']

  const placeOrder = () => {
    if (lines.length === 0) {
      toast({ tone: 'error', title: 'Your cart is empty' })
      return
    }
    const short = lines.find((l) => l.qty > (l.market ? l.product.stock : availableQty(state, l.code)))
    if (short) {
      toast({ tone: 'error', title: 'Stock changed', message: `${short.product.name} has only ${short.market ? short.product.stock : availableQty(state, short.code)} available.` })
      return
    }
    if (creditExceeded) {
      toast({ tone: 'error', title: 'Credit limit exceeded', message: `Available credit is ${peso(availableCredit)}.` })
      return
    }
    if (payment === 'Cooperative Account Credit' && creditDecision === 'Declined') {
      toast({ tone: 'error', title: 'Credit declined', message: 'Choose another payment method or simulate an approval.' })
      return
    }
    const items: OrderItem[] = lines.map((l) => ({ code: l.code, name: l.product.name, qty: l.qty, price: l.product.price, memberPrice: Math.round((l.memberTotal / l.qty) * 100) / 100, sellerId: l.sellerId, sellerName: l.sellerName ?? undefined }))
    const sellerIds = Array.from(new Set(lines.map((l) => l.sellerId).filter(Boolean)))
    const seq = state.onlineOrders.length + 1
    const order: OnlineOrder = {
      id: `ONL-2025-${String(seq).padStart(4, '0')}`,
      ref: `MH-2025-${String(seq).padStart(4, '0')}`,
      memberId: member.id,
      memberName: member.name,
      memberNo: member.memberNo,
      items,
      subtotal,
      discount,
      deliveryFee,
      total,
      payment,
      paymentStatus: payment === 'Cooperative Account Credit' ? (creditDecision === 'Approved' ? 'Approved' : 'For Approval') : ['GCash', 'Maya', 'Bank Transfer'].includes(payment) ? 'Paid' : 'Pending',
      fulfillment,
      branch: fulfillment === 'Pickup' ? branch : undefined,
      pickupDate: fulfillment === 'Pickup' ? pickupDate : undefined,
      pickupTime: fulfillment === 'Pickup' ? pickupTime : undefined,
      address: fulfillment === 'Delivery' ? address : undefined,
      contact,
      instructions: fulfillment === 'Delivery' ? instructions : undefined,
      status: 'Pending Confirmation',
      timeline: [{ status: 'Pending Confirmation', at: '2025-12-19T10:42:00', by: 'Member' }],
      createdAt: '2025-12-19T10:42:00',
      voucherCode: voucher?.code,
      voucherDiscount,
      sellerId: sellerIds.length === 1 ? (sellerIds[0] as string) : undefined,
      sellerName: sellerIds.length === 1 ? lines.find((l) => l.sellerId)?.sellerName ?? undefined : undefined,
    }
    dispatch({ type: 'PLACE_ORDER', order })
    setPlaced(order)
    toast({ tone: 'success', title: 'Demo order placed', message: `${order.ref} · appears instantly in the Consumer Store POS.` })
  }

  if (placed) {
    return (
      <div className="mx-auto max-w-xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 size={28} /></div>
          <h1 className="mt-3 text-[17px] font-semibold text-slate-900">Order confirmed (demo)</h1>
          <p className="mt-1 text-[12px] text-slate-500">Your grocery order <span className="font-mono font-medium text-slate-700">{placed.ref}</span> was received by the Consumer Store.</p>
          <div className="mx-auto mt-3 max-w-sm rounded-xl bg-slate-50 p-3 text-left text-[10.5px]">
            <p className="flex justify-between"><span className="text-slate-400">Reference</span><span className="font-mono">{placed.ref}</span></p>
            <p className="flex justify-between"><span className="text-slate-400">Total</span><span className="num font-semibold">{peso(placed.total)}</span></p>
            <p className="flex justify-between"><span className="text-slate-400">Payment</span><span>{placed.payment} · {placed.paymentStatus}</span></p>
            <p className="flex justify-between"><span className="text-slate-400">Fulfillment</span><span>{placed.fulfillment}{placed.branch ? ` · ${placed.branch}` : ''}</span></p>
            <p className="flex justify-between"><span className="text-slate-400">Status</span><span>{placed.status}</span></p>
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link to={`/member-portal/orders/${placed.id}`} className="inline-flex h-8 items-center rounded-lg bg-brand-600 px-3 text-[11.5px] font-medium text-white hover:bg-brand-700">Track my order</Link>
            <Link to="/consumer-store/online-orders" className="inline-flex h-8 items-center rounded-lg border border-slate-300 px-3 text-[11.5px] font-medium text-slate-600 hover:bg-slate-50">Open in Store POS</Link>
            <Link to="/member-portal/shop" className="inline-flex h-8 items-center rounded-lg px-3 text-[11.5px] font-medium text-slate-500 hover:bg-slate-100">Keep shopping</Link>
          </div>
          <p className="mt-3 text-[9px] text-slate-400">SIMULATED ORDER · no payment was processed and no stock was reserved until the store accepts it.</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <MPageHeader title="Checkout" subtitle="Fulfillment, payment and order review" />
      <div className="mb-3 flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[9.5px] font-bold ${i === step ? 'bg-brand-600 text-white' : i < step ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}>{i < step ? '✓' : i + 1}</span>
            <span className={`text-[10.5px] ${i === step ? 'font-semibold text-slate-800' : 'text-slate-400'}`}>{s}</span>
            {i < 2 && <span className="h-px w-5 bg-slate-200" />}
          </div>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          {step === 0 && (
            <MCard title="Fulfillment" subtitle="How would you like to receive your order?">
              <div className="grid gap-2 sm:grid-cols-2">
                {[{ id: 'Pickup' as const, title: 'Store Pickup', desc: 'Free · collect at a branch', icon: Store }, { id: 'Delivery' as const, title: 'Home Delivery', desc: `₱${DELIVERY_FEE} · 1–2 days`, icon: Truck }].map((f) => (
                  <button key={f.id} onClick={() => setFulfillment(f.id)} className={`flex items-start gap-2 rounded-xl border p-3 text-left transition ${fulfillment === f.id ? 'border-brand-400 bg-brand-50/50 ring-1 ring-brand-500/10' : 'border-slate-200 hover:border-slate-300'}`}>
                    <f.icon size={16} className={fulfillment === f.id ? 'text-brand-600' : 'text-slate-400'} />
                    <span><span className="block text-[11px] font-semibold text-slate-700">{f.title}</span><span className="block text-[9.5px] text-slate-400">{f.desc}</span></span>
                  </button>
                ))}
              </div>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {fulfillment === 'Pickup' ? (
                  <>
                    <Field label="Pickup branch"><select className="field-input" value={branch} onChange={(e) => setBranch(e.target.value)}>{BRANCHES.map((b) => <option key={b}>{b}</option>)}</select></Field>
                    <Field label="Contact number"><input className="field-input" value={contact} onChange={(e) => setContact(e.target.value)} /></Field>
                    <Field label="Pickup date"><input type="date" className="field-input" value={pickupDate} onChange={(e) => setPickupDate(e.target.value)} /></Field>
                    <Field label="Pickup time"><select className="field-input" value={pickupTime} onChange={(e) => setPickupTime(e.target.value)}>{['8:00 AM', '10:00 AM', '1:00 PM', '3:00 PM'].map((t) => <option key={t}>{t}</option>)}</select></Field>
                  </>
                ) : (
                  <>
                    <div className="sm:col-span-2"><Field label="Delivery address"><input className="field-input" value={address} onChange={(e) => setAddress(e.target.value)} /></Field></div>
                    <Field label="Contact number"><input className="field-input" value={contact} onChange={(e) => setContact(e.target.value)} /></Field>
                    <Field label="Delivery instructions"><input className="field-input" value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Optional" /></Field>
                  </>
                )}
              </div>
            </MCard>
          )}

          {step === 1 && (
            <MCard title="Payment method" subtitle="All payment methods are simulated">
              <div className="grid gap-2 sm:grid-cols-2">
                {PAYMENTS.filter((p) => fulfillment === 'Pickup' || p.id !== 'Cash on Delivery').map((p) => (
                  <button key={p.id} onClick={() => setPayment(p.id)} className={`flex items-start gap-2 rounded-xl border p-2.5 text-left transition ${payment === p.id ? 'border-brand-400 bg-brand-50/50 ring-1 ring-brand-500/10' : 'border-slate-200 hover:border-slate-300'}`}>
                    <p.icon size={15} className={payment === p.id ? 'text-brand-600' : 'text-slate-400'} />
                    <span><span className="block text-[10.5px] font-semibold text-slate-700">{p.id}</span><span className="block text-[9px] text-slate-400">{p.desc}</span></span>
                  </button>
                ))}
              </div>

              {payment === 'Cooperative Account Credit' && (
                <div className="mt-3 rounded-xl border border-brand-100 bg-brand-50/50 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-brand-700">Cooperative account credit</p>
                  <div className="mt-1 grid grid-cols-3 gap-2 text-center">
                    {[['Credit limit', creditLimit(state, member)], ['Existing usage', creditUsed(state, member)], ['Available', availableCredit]].map(([a, b]) => (
                      <div key={a as string} className="rounded-lg bg-white p-2"><p className="text-[8px] uppercase tracking-wide text-slate-400">{a}</p><p className="num text-[12px] font-semibold text-slate-700">{peso(b as number)}</p></div>
                    ))}
                  </div>
                  <p className="mt-1.5 flex justify-between text-[10.5px]"><span className="text-slate-500">This order</span><span className="num font-semibold">{peso(total)}</span></p>
                  <p className="flex justify-between text-[10.5px]"><span className="text-slate-500">Remaining after purchase</span><span className={`num font-semibold ${creditExceeded ? 'text-rose-600' : 'text-emerald-600'}`}>{peso(Math.max(0, availableCredit - total))}</span></p>
                  {creditExceeded ? (
                    <p className="mt-1.5 rounded-lg bg-rose-50 px-2 py-1.5 text-[9.5px] text-rose-700">This order exceeds your available credit by {peso(total - availableCredit)}. Reduce the cart or use another payment method.</p>
                  ) : (
                    <p className="mt-1.5 rounded-lg bg-amber-50 px-2 py-1.5 text-[9.5px] text-amber-800">Credit orders require store approval before release (simulated). Your payment status will show <b>For Approval</b>.</p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-1">
                    <span className="text-[8.5px] font-medium text-slate-400">Demo decision:</span>
                    {(['Pending', 'Approved', 'Declined'] as const).map((d) => (
                      <button key={d} onClick={() => setCreditDecision(d)} className={`rounded px-1.5 py-0.5 text-[8.5px] font-medium ${creditDecision === d ? (d === 'Declined' ? 'bg-rose-600 text-white' : d === 'Approved' ? 'bg-emerald-600 text-white' : 'bg-slate-600 text-white') : 'bg-white text-slate-500 ring-1 ring-inset ring-slate-200'}`}>{d}</button>
                    ))}
                    <span className="ml-auto text-[8.5px] text-slate-400">{creditDecision === 'Declined' ? 'Order cannot be placed' : creditDecision === 'Approved' ? 'Will be marked approved' : 'Will be marked for approval'}</span>
                  </div>
                </div>
              )}

              {['GCash', 'Maya', 'Bank Transfer'].includes(payment) && (
                <div className="mt-3 rounded-xl border border-dashed border-slate-300 p-3 text-[10px] text-slate-500">
                  <p className="font-semibold text-slate-600">Simulated {payment} payment</p>
                  <p className="mt-0.5">A payment request would be sent to your {payment} account. Reference: <span className="font-mono">MH-DEMO-{member.memberNo}</span>.</p>
                  <div className="mt-1.5 flex items-center gap-2 rounded-lg bg-slate-50 p-2"><Clock3 size={12} className="text-amber-500" /> <span>Waiting for confirmation… (auto-confirmed in demo)</span></div>
                  <p className="mt-1 text-[9px] font-semibold text-amber-700">DEMO ONLY · no real wallet or bank is contacted.</p>
                </div>
              )}
              {payment.startsWith('Cash') && <p className="mt-3 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[9.5px] text-slate-500">Pay {fulfillment === 'Pickup' ? 'at the branch counter when you collect' : 'the rider on delivery'}. The store will mark the payment as received.</p>}
            </MCard>
          )}

          {step === 2 && (
            <MCard title="Review your order" subtitle="Check everything before confirming">
              <div className="rounded-xl border border-slate-200">
                {lines.map((l) => (
                  <div key={l.code} className="flex items-center justify-between border-b border-slate-100 px-3 py-1.5 text-[10.5px] last:border-0"><span className="text-slate-600">{l.qty} × {l.product.name}</span><span className="num font-medium">{peso(l.memberTotal)}</span></div>
                ))}
              </div>
              <div className="mt-2 grid gap-x-6 gap-y-1 text-[10.5px] sm:grid-cols-2">
                <p className="flex justify-between"><span className="text-slate-400">Fulfillment</span><span className="font-medium">{fulfillment}</span></p>
                <p className="flex justify-between"><span className="text-slate-400">{fulfillment === 'Pickup' ? 'Branch' : 'Address'}</span><span className="max-w-[190px] truncate font-medium">{fulfillment === 'Pickup' ? branch : address}</span></p>
                <p className="flex justify-between"><span className="text-slate-400">Contact</span><span className="font-medium">{contact}</span></p>
                <p className="flex justify-between"><span className="text-slate-400">Payment</span><span className="font-medium">{payment}</span></p>
              </div>
              <label className="mt-2 flex items-start gap-2 rounded-lg border border-slate-200 p-2.5 text-[10px] text-slate-500"><input type="checkbox" defaultChecked className="mt-0.5 accent-brand-600" /> I confirm this is a demo order and understand no real payment or delivery will happen.</label>
            </MCard>
          )}

          <div className="flex justify-between">
            <Button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>Back</Button>
            {step < 2 ? <Button variant="primary" onClick={() => setStep((s) => s + 1)}>Continue</Button> : <Button variant="primary" onClick={placeOrder}>Confirm demo order</Button>}
          </div>
        </div>

        <div className="h-fit rounded-2xl border border-slate-200 bg-white p-4">
          <h3 className="text-[12px] font-semibold text-slate-800">Order summary</h3>
          <div className="mt-2 space-y-1 text-[11px]">
            <p className="flex justify-between text-slate-500"><span>Subtotal</span><span className="num text-slate-700">{peso(subtotal)}</span></p>
            <p className="flex justify-between text-slate-500"><span>Member discount</span><span className="num text-emerald-600">− {peso(discount)}</span></p>
            <select value={state.cartVoucher ?? ''} onChange={(e) => dispatch({ type: 'SET_CART_VOUCHER', code: e.target.value || null })} className="h-7 w-full rounded-md border border-slate-200 bg-white px-1.5 text-[10px] text-slate-600">
              <option value="">Apply a voucher…</option>
              {claimed.map((v) => <option key={v.code} value={v.code}>{v.title} · {v.desc}</option>)}
            </select>
            {voucher && (
              <p className={`flex justify-between text-[10px] ${voucherResult?.ok ? 'text-emerald-600' : 'text-rose-500'}`}><span>Voucher {voucher.code}</span><span className="num">{voucherResult?.ok ? `− ${peso(voucherDiscount)}` : voucherResult?.reason}</span></p>
            )}
            <p className="flex justify-between text-slate-500"><span>Delivery fee</span><span className="num text-slate-700">{finalDelivery ? peso(finalDelivery) : 'Free'}</span></p>
            <p className="flex justify-between border-t border-dashed border-slate-200 pt-1.5 text-[13px] font-semibold"><span>Total</span><span className="num">{peso(total)}</span></p>
          </div>
          <div className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[9px] text-slate-500">Member price applied ({state.settings.posDiscount}%). You save {peso(discount)} on this order.</div>
          {payment === 'Cooperative Account Credit' && <div className={`mt-2 rounded-lg px-2.5 py-1.5 text-[9px] ${creditExceeded ? 'bg-rose-50 text-rose-700' : creditDecision === 'Declined' ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>{creditExceeded ? 'Credit limit exceeded' : creditDecision === 'Declined' ? 'Credit simulation: declined' : `Available credit after order: ${peso(availableCredit - total)}`}</div>}
        </div>
      </div>
    </div>
  )
}
