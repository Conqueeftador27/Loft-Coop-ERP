// Shared marketplace data and pure helpers (no React, no UI imports).
import type { Product } from '../../data/demo'

export const shopCategoryOf = (p: Product): string => {
  if (['Dairy Products', 'Frozen Goods', 'Meat & Seafood', 'Fruits & Vegetables'].includes(p.category)) return p.category
  const n = p.name.toLowerCase()
  if (/rice|sugar|egg/.test(n)) return 'Rice & Grains'
  if (/milk|coffee|water|juice/.test(n)) return 'Beverages'
  if (/shampoo|toothpaste|soap|lotion/.test(n)) return 'Personal Care'
  if (/detergent|laundry|dishwash|towel|umbrella|bulb|ballpen|notebook/.test(n)) return 'Household Essentials'
  if (/biscuit|peanut/.test(n)) return 'Snacks'
  if (p.category === 'Beverages') return 'Beverages'
  if (p.category === 'Household') return 'Household Essentials'
  if (p.category === 'Personal care') return 'Personal Care'
  return 'Canned Goods'
}

export const BRAND_BY_CATEGORY: Record<string, string> = {
  'Rice & Grains': 'Loft Harvest',
  'Canned Goods': 'Loft Pantry',
  Beverages: 'Loft Daily',
  Snacks: 'Loft Snacks',
  'Dairy Products': 'Loft Fresh',
  'Frozen Goods': 'Loft Fresh',
  'Meat & Seafood': 'Loft Fresh',
  'Fruits & Vegetables': 'Loft Harvest',
  'Household Essentials': 'Loft Home',
  'Personal Care': 'Loft Care',
}

export const brandOf = (p: Product) => BRAND_BY_CATEGORY[shopCategoryOf(p)] ?? 'Loft Select'

export const ratingOf = (p: Product) => {
  let h = 0
  for (const c of p.code) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return 4.1 + (h % 9) / 10
}

export const soldOf = (p: Product, sales: { lines: { code: string; qty: number }[] }[]) =>
  12 + sales.reduce((s, sale) => s + sale.lines.filter((l) => l.code === p.code).reduce((t, l) => t + l.qty, 0), 0)

export const isPromo = (p: Product) => (p.code.charCodeAt(5) + p.code.charCodeAt(p.code.length - 1)) % 3 === 0

export const SUBCATS: Record<string, string[]> = {
  'Rice & Grains': ['Rice', 'Sugar', 'Eggs'],
  'Canned Goods': ['Sardines', 'Tuna', 'Noodles', 'Sauce'],
  Beverages: ['Water', 'Coffee', 'Milk', 'Juice'],
  Snacks: ['Biscuits', 'Peanuts', 'Chips'],
  'Dairy Products': ['Cheese', 'Yogurt', 'Milk'],
  'Frozen Goods': ['Vegetables', 'Ice Cream'],
  'Meat & Seafood': ['Pork', 'Chicken', 'Fish'],
  'Fruits & Vegetables': ['Bananas', 'Apples', 'Carrots'],
  'Household Essentials': ['Laundry', 'Cleaning', 'Towel'],
  'Personal Care': ['Shampoo', 'Toothpaste', 'Soap'],
}

export const BUNDLES = [
  { id: 'BND-1', name: 'Family Rice & Pantry Bundle', codes: ['PRD-1001', 'PRD-1002', 'PRD-1015'], desc: 'Rice, sardines and sugar' },
  { id: 'BND-2', name: 'Breakfast Starter Bundle', codes: ['PRD-1003', 'PRD-1013', 'PRD-1020'], desc: 'Coffee, milk and biscuits' },
  { id: 'BND-3', name: 'Household Essentials Bundle', codes: ['PRD-1004', 'PRD-1012', 'PRD-1019'], desc: 'Laundry, dishwashing and soap' },
]

export type Voucher = { code: string; title: string; desc: string; type: 'amount' | 'percent' | 'delivery'; value: number; min: number; max?: number; expires: string }

export const VOUCHERS: Voucher[] = [
  { code: 'VCH-10', title: '10% member discount', desc: 'Max ₱200 off · min ₱300', type: 'percent', value: 10, max: 200, min: 300, expires: '2026-02-28' },
  { code: 'VCH-50', title: '₱50 off', desc: 'Minimum ₱500 purchase', type: 'amount', value: 50, min: 500, expires: '2026-01-31' },
  { code: 'VCH-FD', title: 'Free delivery', desc: 'On home delivery orders', type: 'delivery', value: 0, min: 0, expires: '2026-01-15' },
  { code: 'VCH-BUNDLE', title: '₱100 bundle discount', desc: 'Min ₱1,000 · grocery bundles', type: 'amount', value: 100, min: 1000, expires: '2026-01-31' },
  { code: 'VCH-25', title: '₱25 off new arrivals', desc: 'Min ₱250 purchase', type: 'amount', value: 25, min: 250, expires: '2025-12-31' },
  { code: 'VCH-EXP', title: '₱150 holiday promo', desc: 'Expired voucher', type: 'amount', value: 150, min: 1000, expires: '2025-11-30' },
]

export const voucherStatus = (v: Voucher, claimed: string[], used: (string | undefined)[]): 'Available' | 'Claimed' | 'Used' | 'Expired' => {
  if (used.includes(v.code)) return 'Used'
  if (v.expires < '2025-12-19') return 'Expired'
  if (claimed.includes(v.code)) return 'Claimed'
  return 'Available'
}

export function voucherDiscountFor(v: Voucher, subtotal: number, deliveryFee: number): { discount: number; delivery: number; ok: boolean; reason?: string } {
  if (subtotal < v.min) return { discount: 0, delivery: deliveryFee, ok: false, reason: `Minimum purchase ${v.min.toLocaleString('en-PH', { style: 'currency', currency: 'PHP' })}` }
  if (v.type === 'delivery') return { discount: 0, delivery: 0, ok: true }
  if (v.type === 'percent') return { discount: Math.min(v.max ?? 999999, Math.round(subtotal * v.value) / 100), delivery: deliveryFee, ok: true }
  return { discount: v.value, delivery: deliveryFee, ok: true }
}
