// Centralized demo data layer shared by the three LOFT COOP applications.
// In production these would be API calls to one backend; here a reducer + localStorage
// simulate the shared database so changes made in one application appear in the others.

import type { ReactNode } from 'react'
import { createContext, useContext, useEffect, useReducer, useRef } from 'react'
import { LOANS, LOAN_PRODUCTS, MEMBERS, PRODUCTS, SAVINGS, SHARE_ACCOUNTS } from '../data/demo'
import type { Loan, Member, Product, SavingsAccount } from '../data/demo'
import { useToast } from '../components/ui'

export const DEMO_NOW = '2025-12-19T10:42:00'

// Monotonic reference generator so rapid demo actions can never collide.
let demoRefSeq = 0
export const nextDemoRef = (prefix: string) => `${prefix}-${Date.now().toString(36).toUpperCase()}-${String(++demoRefSeq).padStart(3, '0')}`
export type ShareAccount = (typeof SHARE_ACCOUNTS)[number]
export type MemberRecord = Member & { memberNo: string }

export type LedgerEntry = {
  id: string
  memberId: string
  date: string
  type: 'Loan Payment' | 'Savings Deposit' | 'Savings Withdrawal' | 'Share Capital' | 'Store Purchase' | 'Dividend' | 'Loan Proceeds'
  description: string
  ref: string
  amount: number
  method?: string
  source: 'Member Portal' | 'Consumer Store' | 'ERP'
}

export type JournalLine = { account: string; name: string; debit: number; credit: number }

export type JournalEntry = {
  id: string
  date: string
  source: string
  sourceRef: string
  description: string
  lines: JournalLine[]
  status: 'Posted'
  createdAt: string
  sessionId?: string
}

export type AuditEntry = {
  id: string
  timestamp: string
  user: string
  module: string
  reference: string
  previous: string
  next: string
  status: string
  sessionId?: string
}

export type DemoRecordRef = {
  id: string
  entity: string
  module: string
  isDemoData: true
  sessionId: string
  createdBy: string
  createdAt: string
  resettable: true
  dataOrigin: 'demo'
}

export type DemoSession = { id: string; startedAt: string; startedBy: string; active: boolean; records: DemoRecordRef[] }

export type AutoCleanup = { enabled: boolean; interval: '30m' | '1h' | '2h' | '4h' | 'daily' | 'manual' }

export type ResetLog = {
  id: string
  timestamp: string
  user: string
  action: 'Reset Demo Data' | 'Clear Demo Entries' | 'Restore Default Dataset' | 'Auto Cleanup' | 'Start Session' | 'End Session'
  recordsCleared: number
  modulesRestored: string[]
  status: 'Success' | 'Failed'
}

export type InstallmentItem = {
  id: string
  name: string
  brand: string
  category: 'Appliances' | 'Electronics' | 'Motorcycles' | 'Gadgets' | 'Furniture'
  cashPrice: number
  downPaymentPct: number
  rate: number
  maxTerm: number
  stock: number
  warehouse: string
  specs: string
  status: 'Available' | 'Out of Stock'
}

export type InstallmentApplication = {
  id: string
  contractNo?: string
  memberId: string
  itemId: string
  term: number
  downPayment: number
  principal: number
  rate: number
  monthlyAmortization: number
  status: 'Submitted' | 'Approved' | 'Rejected' | 'Active' | 'Fully Paid'
  appliedAt: string
  approvedBy?: string
  releasedAt?: string
  balance: number
  paidToDate: number
}

export const installmentAmortization = (principal: number, annualRate: number, term: number) => {
  const r = annualRate / 100 / 12
  if (!term) return 0
  return r === 0 ? Math.round((principal / term) * 100) / 100 : Math.round(((principal * r) / (1 - Math.pow(1 + r, -term))) * 100) / 100
}

export type CartLine = { code: string; qty: number; selected: boolean; sellerId?: string }
export type OrderStatus = 'Pending Confirmation' | 'Pending Payment' | 'Confirmed' | 'Accepted' | 'Preparing' | 'Ready for Pickup' | 'Out for Delivery' | 'Completed' | 'Cancelled' | 'Refunded'
export type OrderItem = { code: string; name: string; qty: number; price: number; memberPrice: number; sellerId?: string; sellerName?: string }
export type OnlineOrder = {
  id: string
  ref: string
  memberId: string
  memberName: string
  memberNo: string
  items: OrderItem[]
  subtotal: number
  discount: number
  deliveryFee: number
  total: number
  payment: string
  paymentStatus: 'Pending' | 'Paid' | 'For Approval' | 'Approved' | 'Declined'
  fulfillment: 'Pickup' | 'Delivery'
  branch?: string
  pickupDate?: string
  pickupTime?: string
  address?: string
  contact?: string
  instructions?: string
  status: OrderStatus
  timeline: { status: string; at: string; by: string; note?: string }[]
  createdAt: string
  voucherCode?: string
  voucherDiscount?: number
  sellerId?: string
  sellerName?: string
}

export type LoanProduct = { code: string; name: string; rate: number; term: number; min: number; max: number; status: string; count: number; portfolio: number }

export type Merchant = {
  id: string
  name: string
  owner: string
  category: string
  barangay: string
  contact: string
  rating: number
  joined: string
  status: 'Active' | 'Pending' | 'Suspended'
}

export type MarketListing = {
  id: string
  sellerId: string
  name: string
  category: string
  price: number
  unit: string
  stock: number
  description: string
  postedAt: string
  status: 'Active' | 'Pending Approval' | 'Out of Stock' | 'Rejected'
}

export const ORDER_FLOW: OrderStatus[] = ['Pending Confirmation', 'Pending Payment', 'Confirmed', 'Accepted', 'Preparing', 'Ready for Pickup', 'Out for Delivery', 'Completed']
export const GROCERY_CATEGORIES = ['Rice & Grains', 'Canned Goods', 'Beverages', 'Snacks', 'Dairy Products', 'Frozen Goods', 'Meat & Seafood', 'Fruits & Vegetables', 'Household Essentials', 'Personal Care'] as const

export type PosLine = { code: string; name: string; qty: number; price: number; cost: number }

export type PosSale = {
  id: string
  receiptNo: string
  datetime: string
  memberId?: string
  memberName?: string
  cashier: string
  lines: PosLine[]
  subtotal: number
  discount: number
  tax: number
  total: number
  payment: 'Cash' | 'Member Credit'
  tendered: number
  change: number
  status: 'Completed' | 'Voided' | 'Refunded'
}

export type StockMovement = { id: string; date: string; code: string; name: string; type: 'Sale' | 'Stock In' | 'Adjustment' | 'Return' | 'Transfer'; qty: number; reference: string; user: string }

export type SyncLog = { id: string; timestamp: string; source: 'Member Portal' | 'Consumer Store' | 'ERP'; target: string; event: string; records: number; status: 'Success' | 'Failed' | 'Pending'; message?: string; sessionId?: string }

export type MemberNotification = { id: string; memberId: string; title: string; body: string; date: string; read: boolean; type: 'Loan' | 'Payment' | 'Announcement' | 'Transaction' }

export type SupportTicket = { id: string; memberId: string; type: string; subject: string; details?: string; date: string; status: 'Submitted' | 'Processing' | 'Completed'; assignee: string }

export type MemberRequest = { id: string; memberId: string; field: string; current: string; requested: string; status: 'Pending' | 'Approved' | 'Rejected'; date: string }

export type CashShift = { id: string; cashier: string; role: string; opened: string; closed: string | null; openingCash: number; cashIn: number; cashOut: number; cashSales: number; counted?: number; variance?: number; status: 'Open' | 'Closed' }

export type ConnectedApp = {
  id: 'member-portal' | 'consumer-store'
  name: string
  description: string
  url: string
  enabled: boolean
  status: 'Operational' | 'Syncing' | 'Degraded'
  activeUsers: number
  lastSync: string
  version: string
  apiBase: string
}

export type StoreSession = { userId: string; name: string; role: string }
export type ErpSession = { roleId: string; name: string }

export type DemoSettings = { posDiscount: number; vatRate: number; receiptHeader: string; receiptFooter: string; allowCredit: boolean; creditPin: string; autoSync: boolean; syncInterval: string }

export type DemoState = {
  members: MemberRecord[]
  savings: SavingsAccount[]
  shares: ShareAccount[]
  loans: Loan[]
  products: Product[]
  ledger: LedgerEntry[]
  posSales: PosSale[]
  movements: StockMovement[]
  syncLogs: SyncLog[]
  notifications: MemberNotification[]
  tickets: SupportTicket[]
  requests: MemberRequest[]
  shifts: CashShift[]
  apps: ConnectedApp[]
  settings: DemoSettings
  memberSessionId: string | null
  storeSession: StoreSession | null
  erpSession: ErpSession | null
  cashDrawer: { opening: number; in: number; out: number; status: 'Open' | 'Closed' }
  journal: JournalEntry[]
  auditLog: AuditEntry[]
  demoSession: DemoSession
  autoCleanup: AutoCleanup
  resetHistory: ResetLog[]
  lastActivityAt: string
  installmentItems: InstallmentItem[]
  installmentApps: InstallmentApplication[]
  cart: CartLine[]
  onlineOrders: OnlineOrder[]
  favorites: string[]
  savedForLater: CartLine[]
  claimedVouchers: string[]
  recentSearches: string[]
  recentlyViewed: string[]
  cartVoucher: string | null
  merchants: Merchant[]
  marketListings: MarketListing[]
  marketCategories: string[]
  loanProducts: LoanProduct[]
}

export type DemoAction =
  | { type: 'MEMBER_LOGIN'; memberId: string }
  | { type: 'MEMBER_LOGOUT' }
  | { type: 'STORE_LOGIN'; user: StoreSession }
  | { type: 'STORE_LOGOUT' }
  | { type: 'ERP_LOGIN'; user: ErpSession }
  | { type: 'ERP_LOGOUT' }
  | { type: 'POS_SALE'; sale: PosSale }
  | { type: 'VOID_SALE'; saleId: string; user: string }
  | { type: 'SUBMIT_LOAN'; loan: Loan; memberId: string }
  | { type: 'PAY_LOAN'; memberId: string; loanId: string; amount: number; orNo: string; method: string; sourceAccountId?: string }
  | { type: 'SAVINGS_DEPOSIT'; memberId: string; accountId: string; amount: number; orNo: string; method: string }
  | { type: 'MEMBER_REQUEST'; request: MemberRequest }
  | { type: 'SUPPORT_TICKET'; ticket: SupportTicket }
  | { type: 'ADD_MEMBER'; member: { name: string; phone: string; email: string; branch: string; category: string; address?: string; occupation?: string; initialShare?: number; initialSavings?: number; status?: string } }
  | { type: 'UPDATE_MEMBER_STATUS'; memberId: string; status: string; approver: string; remarks?: string }
  | { type: 'SHARE_CONTRIBUTION'; memberId: string; amount: number; method: string; ref: string }
  | { type: 'SAVINGS_WITHDRAWAL'; memberId: string; accountId: string; amount: number; approvedBy: string; ref: string }
  | { type: 'APPROVE_LOAN'; loanId: string; decision: 'Approved' | 'Rejected'; approver: string; remarks?: string }
  | { type: 'DISBURSE_LOAN'; loanId: string }
  | { type: 'RECEIVE_PO'; poNo: string; supplier: string; amount: number; items: { code: string; qty: number }[] }
  | { type: 'POST_PAYROLL'; period: string; gross: number; net: number; deductions: number }
  | { type: 'POST_DEPRECIATION'; period: string; amount: number }
  | { type: 'CLEAR_TRANSACTIONS' }
  | { type: 'READ_NOTIFICATION'; id: string }
  | { type: 'READ_ALL_NOTIFICATIONS'; memberId: string }
  | { type: 'OPEN_SHIFT'; shift: CashShift }
  | { type: 'CLOSE_SHIFT'; shiftId: string; counted: number }
  | { type: 'CASH_MOVEMENT'; kind: 'in' | 'out'; amount: number; note: string }
  | { type: 'UPDATE_APP'; id: ConnectedApp['id']; patch: Partial<ConnectedApp> }
  | { type: 'RETRY_SYNC'; logId: string }
  | { type: 'UPDATE_SETTINGS'; patch: Partial<DemoSettings> }
  | { type: 'START_DEMO_SESSION'; user: string }
  | { type: 'END_DEMO_SESSION'; user: string }
  | { type: 'RESET_DEMO_DATA'; user: string; scope?: 'full' | 'entries' | 'default'; simulateFailure?: boolean }
  | { type: 'CONFIGURE_AUTO_CLEANUP'; patch: Partial<AutoCleanup> }
  | { type: 'AUTO_CLEANUP'; now: number; lastActivity: number }
  | { type: 'TOUCH_ACTIVITY'; at: string }
  | { type: 'APPLY_INSTALLMENT'; memberId: string; itemId: string; term: number }
  | { type: 'APPROVE_INSTALLMENT'; appId: string; decision: 'Approved' | 'Rejected'; approver: string; remarks?: string }
  | { type: 'RELEASE_INSTALLMENT'; appId: string; user: string }
  | { type: 'PAY_INSTALLMENT'; appId: string; amount: number; orNo: string; method: string; sourceAccountId?: string }
  | { type: 'CART_ADD'; code: string; qty?: number; sellerId?: string }
  | { type: 'CART_SET'; code: string; qty: number }
  | { type: 'CART_REMOVE'; code: string }
  | { type: 'CART_CLEAR' }
  | { type: 'CART_TOGGLE'; code: string }
  | { type: 'CART_SELECT_ALL'; selected: boolean }
  | { type: 'SAVE_FOR_LATER'; code: string }
  | { type: 'MOVE_TO_CART'; code: string }
  | { type: 'FAVORITE_TOGGLE'; code: string }
  | { type: 'CLAIM_VOUCHER'; code: string }
  | { type: 'RECORD_SEARCH'; term: string }
  | { type: 'VIEW_PRODUCT'; code: string }
  | { type: 'SET_CART_VOUCHER'; code: string | null }
  | { type: 'APPROVE_LISTING'; listingId: string; decision: 'Active' | 'Rejected'; approver: string }
  | { type: 'POST_LISTING'; sellerId: string; name: string; category: string; price: number; unit: string; stock: number; description: string }
  | { type: 'MERCHANT_STATUS'; merchantId: string; status: Merchant['status'] }
  | { type: 'ADD_MERCHANT'; merchant: { name: string; owner: string; category: string; barangay: string; contact: string; rating?: number } }
  | { type: 'ADD_MARKET_CATEGORY'; category: string }
  | { type: 'REMOVE_MARKET_CATEGORY'; category: string }
  | { type: 'ADJUST_STOCK'; source: 'coop' | 'market'; code: string; qty: number; reason: string }
  | { type: 'ADD_LOAN_PRODUCT'; product: { name: string; rate: number; term: number; min: number; max: number } }
  | { type: 'UPDATE_LOAN_PRODUCT'; code: string; patch: Partial<LoanProduct> }
  | { type: 'ADD_INSTALLMENT_ITEM'; item: Omit<InstallmentItem, 'id'> }
  | { type: 'UPDATE_INSTALLMENT_ITEM'; id: string; patch: Partial<InstallmentItem> }
  | { type: 'PLACE_ORDER'; order: OnlineOrder }
  | { type: 'ORDER_STATUS'; orderId: string; status: OrderStatus; by: string; note?: string }
  | { type: 'CLEAR_ORDERS' }
  | { type: 'RESET' }

/* --------------------------------- seeding --------------------------------- */

export const PORTAL_MEMBER_IDS = ['M-2016-0001', 'M-2019-0388', 'M-2020-0531'] as const

export const STORE_USERS: StoreSession[] = [
  { userId: 'SU-001', name: 'Marlon T. Cabrera', role: 'Cashier' },
  { userId: 'SU-002', name: 'Sheila M. Ramos', role: 'Store Supervisor' },
  { userId: 'SU-003', name: 'Dennis M. Olario', role: 'Store Manager' },
]

export const MEMBER_DEMO_PIN = 'demo1234'
export const STORE_DEMO_PIN = '1234'
export const ERP_DEMO_PIN = '1234'
export const CREDIT_AUTH_PIN = '2468'

const seedMembers = (): MemberRecord[] =>
  MEMBERS.map((m, i) => {
    const portalIdx = PORTAL_MEMBER_IDS.indexOf(m.id as (typeof PORTAL_MEMBER_IDS)[number])
    return { ...m, memberNo: portalIdx >= 0 ? String(10001 + portalIdx) : String(10004 + i) }
  })

const seedLedger = (members: MemberRecord[]): LedgerEntry[] =>
  members.slice(0, 6).flatMap((m, idx) => [
    { id: `LED-${m.memberNo}-1`, memberId: m.id, date: '2025-12-05', type: 'Loan Payment' as const, description: 'Loan amortization', ref: `OR-44820${idx}`, amount: -6643.81, method: 'Cash', source: 'Member Portal' as const },
    { id: `LED-${m.memberNo}-2`, memberId: m.id, date: '2025-12-01', type: 'Savings Deposit' as const, description: 'Cash deposit – regular savings', ref: `OR-44811${idx}`, amount: 5000, method: 'Cash', source: 'Member Portal' as const },
    { id: `LED-${m.memberNo}-3`, memberId: m.id, date: '2025-11-28', type: 'Share Capital' as const, description: 'Share capital contribution', ref: `OR-44789${idx}`, amount: -10000, method: 'Salary deduction', source: 'ERP' as const },
    { id: `LED-${m.memberNo}-4`, memberId: m.id, date: '2025-10-30', type: 'Dividend' as const, description: '2025 dividend credit (5.2%)', ref: `DV-2025-00${idx + 1}`, amount: 25220, method: 'Credit', source: 'ERP' as const },
  ])

const seedSales = (members: MemberRecord[]): PosSale[] => {
  const line = (code: string, qty: number): PosLine => {
    const p = PRODUCTS.find((x) => x.code === code)!
    return { code, name: p.name, qty, price: p.price, cost: p.cost }
  }
  const mk = (n: number, memberIdx: number | null, cashier: string, payment: 'Cash' | 'Member Credit', lines: PosLine[], tendered?: number): PosSale => {
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0)
    const discount = memberIdx !== null ? Math.round(subtotal * 0.05 * 100) / 100 : 0
    const total = Math.round((subtotal - discount) * 100) / 100
    const member = memberIdx !== null ? members[memberIdx] : undefined
    return {
      id: `PS-${String(n).padStart(4, '0')}`,
      receiptNo: `POS-${91870 + n}`,
      datetime: `2025-12-${String(19 - (n % 4)).padStart(2, '0')}T${String(8 + (n % 8)).padStart(2, '0')}:${String(10 + n).padStart(2, '0')}:00`,
      memberId: member?.id,
      memberName: member?.name,
      cashier,
      lines,
      subtotal,
      discount,
      tax: Math.round((total - total / 1.12) * 100) / 100,
      total,
      payment,
      tendered: tendered ?? total,
      change: Math.max(0, (tendered ?? total) - total),
      status: 'Completed',
    }
  }
  return [
    mk(1, 0, 'Marlon T. Cabrera', 'Cash', [line('PRD-1001', 1), line('PRD-1002', 4)], 2000),
    mk(2, 4, 'Marlon T. Cabrera', 'Member Credit', [line('PRD-1008', 6), line('PRD-1014', 10), line('PRD-1020', 3)]),
    mk(3, null, 'Liza M. Ocampo', 'Cash', [line('PRD-1004', 2), line('PRD-1019', 3), line('PRD-1012', 1)], 500),
    mk(4, 2, 'Marlon T. Cabrera', 'Cash', [line('PRD-1013', 2), line('PRD-1021', 3)], 500),
    mk(5, null, 'Liza M. Ocampo', 'Cash', [line('PRD-1015', 2), line('PRD-1018', 1)], 300),
    mk(6, 0, 'Marlon T. Cabrera', 'Cash', [line('PRD-1005', 1), line('PRD-1016', 1)], 300),
    mk(7, null, 'Liza M. Ocampo', 'Cash', [line('PRD-1014', 6), line('PRD-1017', 1)], 200),
    mk(8, 3, 'Marlon T. Cabrera', 'Member Credit', [line('PRD-1022', 1), line('PRD-1009', 2)]),
  ]
}

export function seedState(): DemoState {
  const members = seedMembers()
  const sales = seedSales(members)
  return {
    members,
    savings: SAVINGS,
    shares: SHARE_ACCOUNTS,
    loans: LOANS,
    products: PRODUCTS,
    ledger: seedLedger(members),
    posSales: sales,
    movements: sales.flatMap((s) => s.lines.slice(0, 1).map((l, i) => ({ id: `${s.id}-M${i + 1}`, date: s.datetime.slice(0, 10), code: l.code, name: l.name, type: 'Sale' as const, qty: -l.qty, reference: s.receiptNo, user: s.cashier }))),
    syncLogs: [
      { id: 'SYN-0008', timestamp: '2025-12-19T10:40:00', source: 'Consumer Store', target: 'ERP · Sales & Inventory', event: 'POS sales batch', records: 8, status: 'Success' },
      { id: 'SYN-0007', timestamp: '2025-12-19T10:38:00', source: 'Member Portal', target: 'ERP · Loan Applications', event: 'Loan application LN-2025-0484', records: 1, status: 'Success' },
      { id: 'SYN-0006', timestamp: '2025-12-19T10:30:00', source: 'Consumer Store', target: 'ERP · Inventory', event: 'Stock movement sync', records: 14, status: 'Success' },
      { id: 'SYN-0005', timestamp: '2025-12-19T10:12:00', source: 'Member Portal', target: 'ERP · Payments', event: 'Payment posting OR-448210', records: 1, status: 'Failed', message: 'ERP ledger period is locked for posting. Retry after period re-open.' },
      { id: 'SYN-0004', timestamp: '2025-12-19T09:58:00', source: 'Consumer Store', target: 'ERP · Member Credit', event: 'Credit sale authorization', records: 2, status: 'Success' },
      { id: 'SYN-0003', timestamp: '2025-12-19T09:45:00', source: 'Member Portal', target: 'ERP · Membership', event: 'Profile update request', records: 1, status: 'Success' },
      { id: 'SYN-0002', timestamp: '2025-12-19T09:20:00', source: 'ERP', target: 'Member Portal', event: 'Balance refresh (master data)', records: 2500, status: 'Success' },
      { id: 'SYN-0001', timestamp: '2025-12-19T09:00:00', source: 'ERP', target: 'Consumer Store', event: 'Product catalog publication', records: 22, status: 'Success' },
    ],
    notifications: members.slice(0, 3).flatMap((m, i) => [
      { id: `NTF-${m.memberNo}-1`, memberId: m.id, title: 'Loan amortization reminder', body: 'Your next amortization is due on December 20, 2025.', date: '2025-12-18', read: false, type: 'Payment' as const },
      { id: `NTF-${m.memberNo}-2`, memberId: m.id, title: 'Dividend posted', body: 'Your 2025 dividend has been credited to your share capital account.', date: '2025-12-15', read: i !== 0, type: 'Transaction' as const },
      { id: `NTF-${m.memberNo}-3`, memberId: m.id, title: 'Annual General Assembly 2026', body: 'The AGM will be held on January 24, 2026 at 9:00 AM. Members in good standing may attend and vote.', date: '2025-12-01', read: i === 2, type: 'Announcement' as const },
    ]),
    tickets: [
      { id: 'SR-2025-0421', memberId: 'M-2016-0001', type: 'Statement of Account', subject: 'Certified statement for visa application', date: '2025-11-28', status: 'Processing', assignee: 'Membership Desk' },
      { id: 'SR-2025-0419', memberId: 'M-2019-0388', type: 'Certificate Request', subject: 'Certificate of Good Standing', date: '2025-11-22', status: 'Completed', assignee: 'Membership Desk' },
      { id: 'SR-2025-0415', memberId: 'M-2020-0531', type: 'Account Inquiry', subject: 'Question on loan application status', date: '2025-11-15', status: 'Completed', assignee: 'Loans Department' },
    ],
    requests: [
      { id: 'MR-2025-0088', memberId: 'M-2020-0531', field: 'Mobile number', current: '0916-673-8845', requested: '0917-555-0192', status: 'Pending', date: '2025-12-16' },
      { id: 'MR-2025-0087', memberId: 'M-2016-0001', field: 'Email address', current: 'mel.delacruz@gmail.com', requested: 'maria.delacruz@deped.gov.ph', status: 'Approved', date: '2025-11-20' },
    ],
    shifts: [
      { id: 'SH-2025-0388', cashier: 'Marlon T. Cabrera', role: 'Cashier', opened: '2025-12-19T08:00:00', closed: null, openingCash: 5000, cashIn: 1200, cashOut: 300, cashSales: 18420, status: 'Open' },
      { id: 'SH-2025-0387', cashier: 'Liza M. Ocampo', role: 'Cashier', opened: '2025-12-18T08:00:00', closed: '2025-12-18T17:02:00', openingCash: 5000, cashIn: 0, cashOut: 0, cashSales: 9860, counted: 14860, variance: 0, status: 'Closed' },
    ],
    apps: [
      { id: 'member-portal', name: 'LOFT Member Portal', description: 'Member self-service banking portal', url: '/member-portal', enabled: true, status: 'Operational', activeUsers: 1684, lastSync: '2025-12-19T10:38:00', version: '1.4.0', apiBase: '/api/member-portal' },
      { id: 'consumer-store', name: 'LOFT Consumer Store / POS', description: 'Retail store and point-of-sale platform', url: '/consumer-store', enabled: true, status: 'Syncing', activeUsers: 412, lastSync: '2025-12-19T10:40:00', version: '2.1.0', apiBase: '/api/consumer-store' },
    ],
    settings: {
      posDiscount: 5,
      vatRate: 12,
      receiptHeader: 'LOFT COOP Consumer Store',
      receiptFooter: 'Thank you for supporting your cooperative!',
      allowCredit: true,
      creditPin: CREDIT_AUTH_PIN,
      autoSync: true,
      syncInterval: 'Every 5 minutes',
    },
    memberSessionId: null,
    storeSession: null,
    erpSession: null,
    cashDrawer: { opening: 5000, in: 19620, out: 300, status: 'Open' },
    journal: [
      { id: 'JE-2025-0004', date: '2025-12-05', source: 'Share Capital', sourceRef: 'SC-SEED-001', description: 'Share capital contribution – demo member', lines: [{ account: '1000', name: 'Cash and Cash Equivalents', debit: 50000, credit: 0 }, { account: '3000', name: 'Share Capital', debit: 0, credit: 50000 }], status: 'Posted', createdAt: '2025-12-05T09:40:00' },
      { id: 'JE-2025-0003', date: '2025-12-05', source: 'POS', sourceRef: 'POS-91870', description: 'POS sale POS-91870', lines: [{ account: '1000', name: 'Cash and Cash Equivalents', debit: 1245.5, credit: 0 }, { account: '4200', name: 'Store Sales', debit: 0, credit: 1112.05 }, { account: '2400', name: 'VAT Payable', debit: 0, credit: 133.45 }, { account: '5600', name: 'Cost of Goods Sold', debit: 900, credit: 0 }, { account: '1300', name: 'Inventory – Consumer Store', debit: 0, credit: 900 }], status: 'Posted', createdAt: '2025-12-05T09:22:00' },
      { id: 'JE-2025-0002', date: '2025-12-05', source: 'Collections', sourceRef: 'OR-448201', description: 'Loan payment – M. Dela Cruz', lines: [{ account: '1000', name: 'Cash and Cash Equivalents', debit: 6643.81, credit: 0 }, { account: '1100', name: 'Loans Receivable', debit: 0, credit: 4793.81 }, { account: '4000', name: 'Interest Income – Loans', debit: 0, credit: 1850 }], status: 'Posted', createdAt: '2025-12-05T08:55:00' },
      { id: 'JE-2025-0001', date: '2025-12-04', source: 'Loans', sourceRef: 'DISB-LN-2025-0438', description: 'Loan disbursement – E. Padilla', lines: [{ account: '1100', name: 'Loans Receivable', debit: 280000, credit: 0 }, { account: '1000', name: 'Cash and Cash Equivalents', debit: 0, credit: 280000 }], status: 'Posted', createdAt: '2025-12-04T15:30:00' },
    ],
    auditLog: [
      { id: 'AUD-00003', timestamp: '2025-12-05T09:22:00', user: 'Marlon T. Cabrera', module: 'POS', reference: 'POS-91870', previous: 'Stock 142 sacks', next: 'Stock 141 sacks', status: 'Posted' },
      { id: 'AUD-00002', timestamp: '2025-12-04T15:30:00', user: 'Jocelyn R. Fernandez', module: 'Loan Management', reference: 'CV-220114', previous: 'For Release', next: 'Released / Disbursed', status: 'Approved' },
      { id: 'AUD-00001', timestamp: '2025-12-04T10:02:00', user: 'Kevin A. Mercado', module: 'Membership', reference: 'M-2016-0001', previous: 'Email: mel.delacruz@gmail.com', next: 'Email: maria.delacruz@deped.gov.ph', status: 'Approved' },
    ],
    demoSession: { id: 'DS-2025-001', startedAt: '2025-12-19T08:00:00', startedBy: 'Rebecca V. Tolentino', active: true, records: [] },
    autoCleanup: { enabled: false, interval: '2h' },
    resetHistory: [{ id: 'RS-0001', timestamp: '2025-12-19T08:00:00', user: 'Rebecca V. Tolentino', action: 'Start Session', recordsCleared: 0, modulesRestored: [], status: 'Success' }],
    lastActivityAt: '2025-12-19T10:42:00',
    installmentItems: [
      { id: 'INS-001', name: 'Refrigerator 8 cu.ft.', brand: 'Condura', category: 'Appliances', cashPrice: 32000, downPaymentPct: 20, rate: 14, maxTerm: 24, stock: 6, warehouse: 'Main Warehouse', specs: 'Two-door, inverter, 8 cu.ft., 1-year warranty', status: 'Available' },
      { id: 'INS-002', name: 'LED TV 55"', brand: 'TCL', category: 'Electronics', cashPrice: 28500, downPaymentPct: 20, rate: 12, maxTerm: 18, stock: 8, warehouse: 'Main Warehouse', specs: '4K UHD, smart TV, 2 HDMI, wall mount ready', status: 'Available' },
      { id: 'INS-003', name: 'Laptop Aspire 14', brand: 'Acer', category: 'Electronics', cashPrice: 38000, downPaymentPct: 20, rate: 12, maxTerm: 24, stock: 5, warehouse: 'Main Warehouse', specs: 'Core i5, 16GB RAM, 512GB SSD, 14" FHD', status: 'Available' },
      { id: 'INS-004', name: 'Washing Machine 7kg', brand: 'Sharp', category: 'Appliances', cashPrice: 22000, downPaymentPct: 20, rate: 14, maxTerm: 18, stock: 4, warehouse: 'Main Warehouse', specs: 'Top load, 7kg capacity, dual tub', status: 'Available' },
      { id: 'INS-005', name: 'Microwave Oven 20L', brand: 'Samsung', category: 'Appliances', cashPrice: 9500, downPaymentPct: 20, rate: 12, maxTerm: 12, stock: 10, warehouse: 'Bauang Warehouse', specs: '20L, 700W, child lock, ceramic enamel', status: 'Available' },
      { id: 'INS-006', name: 'Electric Fan 16"', brand: 'Hanabishi', category: 'Appliances', cashPrice: 2800, downPaymentPct: 20, rate: 10, maxTerm: 6, stock: 24, warehouse: 'Agoo Warehouse', specs: '16", stand fan, 3-speed, 55W', status: 'Available' },
      { id: 'INS-007', name: 'Smartphone A78', brand: 'OPPO', category: 'Gadgets', cashPrice: 14000, downPaymentPct: 20, rate: 12, maxTerm: 12, stock: 12, warehouse: 'Main Warehouse', specs: '8GB RAM, 256GB, 50MP camera, 5000mAh', status: 'Available' },
      { id: 'INS-008', name: 'Motorcycle Click 125i', brand: 'Honda', category: 'Motorcycles', cashPrice: 128000, downPaymentPct: 25, rate: 15, maxTerm: 36, stock: 3, warehouse: 'Main Warehouse', specs: '125cc, automatic, with helmet and registration assistance', status: 'Available' },
      { id: 'INS-009', name: 'Sofa Set 3-seater', brand: 'Loft Home', category: 'Furniture', cashPrice: 18000, downPaymentPct: 20, rate: 12, maxTerm: 12, stock: 5, warehouse: 'Bauang Warehouse', specs: 'Fabric 3-seater, hardwood frame', status: 'Available' },
    ],
    installmentApps: [
      { id: 'IA-2025-0003', contractNo: 'CT-2025-0003', memberId: 'M-2016-0001', itemId: 'INS-007', term: 12, downPayment: 2800, principal: 11200, rate: 12, monthlyAmortization: installmentAmortization(11200, 12, 12), status: 'Active', appliedAt: '2025-10-12', approvedBy: 'Rebecca V. Tolentino', releasedAt: '2025-10-15', balance: 7800, paidToDate: 3400 },
      { id: 'IA-2025-0002', memberId: 'M-2020-0531', itemId: 'INS-002', term: 18, downPayment: 5700, principal: 22800, rate: 12, monthlyAmortization: installmentAmortization(22800, 12, 18), status: 'Submitted', appliedAt: '2025-12-16', balance: 0, paidToDate: 0 },
      { id: 'IA-2025-0001', memberId: 'M-2019-0388', itemId: 'INS-005', term: 12, downPayment: 1900, principal: 7600, rate: 12, monthlyAmortization: installmentAmortization(7600, 12, 12), status: 'Approved', appliedAt: '2025-12-10', approvedBy: 'Rebecca V. Tolentino', balance: 0, paidToDate: 0 },
    ],
    cart: [],
    favorites: ['PRD-1001', 'PRD-1003'],
    savedForLater: [],
    claimedVouchers: ['VCH-10'],
    recentSearches: ['rice', 'coffee'],
    recentlyViewed: ['PRD-1002', 'PRD-1004'],
    cartVoucher: null,
    marketCategories: ['Fruits & Vegetables', 'Snacks', 'Household Essentials', 'Beverages', 'Meat & Seafood', 'Personal Care', 'Dairy Products', 'Frozen Goods', 'Rice & Grains', 'Canned Goods', 'Other'],
    loanProducts: LOAN_PRODUCTS.map((p) => ({ ...p })),
    merchants: [
      { id: 'MER-001', name: "Aling Nena's Fresh Produce", owner: 'Nena R. Baltazar', category: 'Fruits & Vegetables', barangay: 'Brgy. Sevilla, San Fernando', contact: '0917-441-2200', rating: 4.8, joined: '2024-03-12', status: 'Active' },
      { id: 'MER-002', name: 'Bauang Homemade Delights', owner: 'Cora M. de Guzman', category: 'Snacks & Bakery', barangay: 'Bauang', contact: '0918-332-7741', rating: 4.7, joined: '2024-06-02', status: 'Active' },
      { id: 'MER-003', name: 'Agoo Hardware & Home', owner: 'Arturo S. Bautista', category: 'Household Essentials', barangay: 'Agoo', contact: '0920-118-4477', rating: 4.5, joined: '2023-11-18', status: 'Active' },
      { id: 'MER-004', name: 'La Union Coffee Roasters', owner: 'Paolo D. Mendoza', category: 'Beverages', barangay: 'San Fernando', contact: '0916-889-0022', rating: 4.9, joined: '2025-10-04', status: 'Pending' },
      { id: 'MER-005', name: 'North Fresh Seafood', owner: 'Eddie L. Ramos', category: 'Meat & Seafood', barangay: 'Bauang', contact: '0995-220-7710', rating: 4.6, joined: '2024-01-22', status: 'Active' },
      { id: 'MER-006', name: "Tita Baby's Care Corner", owner: 'Baby A. Ocampo', category: 'Personal Care', barangay: 'San Fernando', contact: '0917-556-7788', rating: 4.4, joined: '2025-02-09', status: 'Active' },
    ],
    marketListings: [
      { id: 'MKT-2001', sellerId: 'MER-001', name: 'Fresh Tomatoes 1kg', category: 'Fruits & Vegetables', price: 65, unit: 'kg', stock: 40, description: 'Vine-ripened tomatoes from Bacnotan farms.', postedAt: '2025-12-12', status: 'Active' },
      { id: 'MKT-2002', sellerId: 'MER-001', name: 'Pechay Bundle', category: 'Fruits & Vegetables', price: 25, unit: 'bundle', stock: 60, description: 'Crisp native pechay, harvested this morning.', postedAt: '2025-12-15', status: 'Active' },
      { id: 'MKT-2003', sellerId: 'MER-001', name: 'Carabao Mango 1kg', category: 'Fruits & Vegetables', price: 120, unit: 'kg', stock: 25, description: 'Sweet carabao mangoes from La Union.', postedAt: '2025-12-14', status: 'Active' },
      { id: 'MKT-2004', sellerId: 'MER-002', name: 'Bibingka (4 pcs)', category: 'Snacks', price: 120, unit: 'pack', stock: 15, description: 'Rice cake with salted egg and cheese.', postedAt: '2025-12-16', status: 'Active' },
      { id: 'MKT-2005', sellerId: 'MER-002', name: 'Tupig (6 pcs)', category: 'Snacks', price: 90, unit: 'pack', stock: 20, description: 'Grilled sticky rice in banana leaf.', postedAt: '2025-12-15', status: 'Active' },
      { id: 'MKT-2006', sellerId: 'MER-002', name: 'Homemade Peanut Brittle', category: 'Snacks', price: 75, unit: 'jar', stock: 18, description: 'Crunchy local peanut brittle.', postedAt: '2025-12-10', status: 'Pending Approval' },
      { id: 'MKT-2007', sellerId: 'MER-003', name: 'Broom (soft tambo)', category: 'Household Essentials', price: 85, unit: 'pc', stock: 30, description: 'Handmade tambo broom.', postedAt: '2025-11-28', status: 'Active' },
      { id: 'MKT-2008', sellerId: 'MER-003', name: 'Plastic Pail 12L', category: 'Household Essentials', price: 150, unit: 'pc', stock: 14, description: 'Heavy-duty household pail.', postedAt: '2025-11-30', status: 'Active' },
      { id: 'MKT-2009', sellerId: 'MER-003', name: 'Dust Pan & Brush Set', category: 'Household Essentials', price: 110, unit: 'set', stock: 9, description: 'Household cleaning set.', postedAt: '2025-12-05', status: 'Active' },
      { id: 'MKT-2010', sellerId: 'MER-004', name: 'Robusta Coffee Beans 500g', category: 'Beverages', price: 280, unit: 'pack', stock: 22, description: 'Locally roasted La Union robusta.', postedAt: '2025-12-18', status: 'Pending Approval' },
      { id: 'MKT-2011', sellerId: 'MER-004', name: 'Cold Brew Bottle 500ml', category: 'Beverages', price: 160, unit: 'bottle', stock: 12, description: 'Ready-to-drink cold brew.', postedAt: '2025-12-18', status: 'Pending Approval' },
      { id: 'MKT-2012', sellerId: 'MER-005', name: 'Fresh Bangus 1kg', category: 'Meat & Seafood', price: 190, unit: 'kg', stock: 16, description: 'Catch of the day from Bauang.', postedAt: '2025-12-17', status: 'Active' },
      { id: 'MKT-2013', sellerId: 'MER-005', name: 'Tiger Prawns 500g', category: 'Meat & Seafood', price: 260, unit: 'pack', stock: 8, description: 'Fresh tiger prawns.', postedAt: '2025-12-16', status: 'Active' },
      { id: 'MKT-2014', sellerId: 'MER-005', name: 'Squid 1kg', category: 'Meat & Seafood', price: 220, unit: 'kg', stock: 10, description: 'Cleaned fresh squid.', postedAt: '2025-12-15', status: 'Active' },
      { id: 'MKT-2015', sellerId: 'MER-006', name: 'Herbal Soap 3-pack', category: 'Personal Care', price: 135, unit: 'pack', stock: 26, description: 'Handmade calamansi herbal soap.', postedAt: '2025-12-08', status: 'Active' },
      { id: 'MKT-2016', sellerId: 'MER-006', name: 'Coconut Oil 250ml', category: 'Personal Care', price: 95, unit: 'bottle', stock: 34, description: 'Cold-pressed virgin coconut oil.', postedAt: '2025-12-09', status: 'Active' },
      { id: 'MKT-2017', sellerId: 'MER-006', name: 'Lip Balm', category: 'Personal Care', price: 45, unit: 'pc', stock: 50, description: 'Beeswax lip balm.', postedAt: '2025-12-11', status: 'Active' },
      { id: 'MKT-2018', sellerId: 'MER-002', name: 'Kakanin Family Pack', category: 'Snacks', price: 210, unit: 'pack', stock: 0, description: 'Assorted native rice cakes.', postedAt: '2025-12-01', status: 'Out of Stock' },
    ],
    onlineOrders: [
      {
        id: 'ONL-2025-0002',
        ref: 'MH-2025-0002',
        memberId: 'M-2016-0001',
        memberName: 'Maria Elena B. Dela Cruz',
        memberNo: '10001',
        items: [
          { code: 'PRD-1001', name: 'Premium Rice 25kg', qty: 1, price: 1420, memberPrice: 1349 },
          { code: 'PRD-1002', name: 'Canned Sardines 155g', qty: 4, price: 29, memberPrice: 27.55 },
          { code: 'PRD-1008', name: 'Bottled Water 500ml', qty: 6, price: 15, memberPrice: 14.25 },
        ],
        subtotal: 1626,
        discount: 81.3,
        deliveryFee: 0,
        total: 1544.7,
        payment: 'Cash on Pickup',
        paymentStatus: 'Pending',
        fulfillment: 'Pickup',
        branch: 'Main Office',
        pickupDate: '2025-12-20',
        pickupTime: '10:00 AM',
        contact: '0917-845-2231',
        status: 'Pending Confirmation',
        timeline: [{ status: 'Pending Confirmation', at: '2025-12-19T09:30:00', by: 'Member' }],
        createdAt: '2025-12-19T09:30:00',
      },
      {
        id: 'ONL-2025-0001',
        ref: 'MH-2025-0001',
        memberId: 'M-2019-0388',
        memberName: 'Lourdes T. Bacani',
        memberNo: '10002',
        items: [
          { code: 'PRD-1003', name: 'Instant Coffee 100g', qty: 2, price: 105, memberPrice: 99.75 },
          { code: 'PRD-1004', name: 'Laundry Powder 1kg', qty: 1, price: 89, memberPrice: 84.55 },
          { code: 'PRD-1013', name: 'Fresh Milk 1L', qty: 2, price: 120, memberPrice: 114 },
        ],
        subtotal: 539,
        discount: 26.95,
        deliveryFee: 50,
        total: 562.05,
        payment: 'GCash',
        paymentStatus: 'Paid',
        fulfillment: 'Delivery',
        address: '45 Gov. Luna St., San Fernando City, La Union',
        contact: '0917-221-5566',
        instructions: 'Leave with the guard if nobody is home.',
        status: 'Preparing',
        timeline: [
          { status: 'Pending Confirmation', at: '2025-12-18T14:10:00', by: 'Member' },
          { status: 'Confirmed', at: '2025-12-18T14:20:00', by: 'Store Supervisor' },
          { status: 'Accepted', at: '2025-12-18T14:25:00', by: 'Store Supervisor' },
          { status: 'Preparing', at: '2025-12-19T08:15:00', by: 'Cashier' },
        ],
        createdAt: '2025-12-18T14:10:00',
      },
    ],
  }
}

/* --------------------------------- reducer --------------------------------- */

const productStatus = (p: Product) => (p.stock === 0 ? 'Out of Stock' : p.stock <= p.reorder ? 'Low Stock' : 'In Stock')

const logId = (state: DemoState) => `SYN-${String(state.syncLogs.length + 1).padStart(4, '0')}`

/* -------------------------- accounting engine ----------------------------- */

export const GL: Record<string, { code: string; name: string }> = {
  cash: { code: '1000', name: 'Cash and Cash Equivalents' },
  loansReceivable: { code: '1100', name: 'Loans Receivable' },
  installmentReceivable: { code: '1120', name: 'Installment Receivables' },
  ar: { code: '1200', name: 'Accounts Receivable – Members' },
  inventory: { code: '1300', name: 'Inventory – Consumer Store' },
  ppe: { code: '1500', name: 'Property and Equipment' },
  accumDep: { code: '1550', name: 'Accumulated Depreciation' },
  savingsPayable: { code: '2000', name: 'Savings Deposits Payable' },
  accountsPayable: { code: '2200', name: 'Accounts Payable' },
  vatPayable: { code: '2400', name: 'VAT Payable' },
  statutory: { code: '2500', name: 'Statutory Payables' },
  memberAdvances: { code: '2950', name: 'Member Advances' },
  shareCapital: { code: '3000', name: 'Share Capital' },
  interestIncome: { code: '4000', name: 'Interest Income – Loans' },
  salesRevenue: { code: '4200', name: 'Store Sales' },
  installmentSales: { code: '4210', name: 'Installment Sales' },
  salaries: { code: '5100', name: 'Salaries and Benefits' },
  depreciation: { code: '5300', name: 'Depreciation Expense' },
  cogs: { code: '5600', name: 'Cost of Goods Sold' },
}

const round2 = (n: number) => Math.round(n * 100) / 100
const dr = (a: { code: string; name: string }, amount: number): JournalLine => ({ account: a.code, name: a.name, debit: round2(amount), credit: 0 })
const cr = (a: { code: string; name: string }, amount: number): JournalLine => ({ account: a.code, name: a.name, debit: 0, credit: round2(amount) })

/** Posts a balanced journal entry. Idempotent per sourceRef; rejects unbalanced entries. */
const postJournal = (state: DemoState, input: { source: string; sourceRef: string; description: string; lines: JournalLine[] }): DemoState => {
  if (state.journal.some((j) => j.sourceRef === input.sourceRef)) return state
  const debit = round2(input.lines.reduce((s, l) => s + l.debit, 0))
  const credit = round2(input.lines.reduce((s, l) => s + l.credit, 0))
  if (Math.abs(debit - credit) > 0.01) {
    const failed: SyncLog = { id: logId(state), timestamp: DEMO_NOW, source: 'ERP', target: 'Accounting · General Journal', event: `Unbalanced entry rejected (${input.sourceRef})`, records: 1, status: 'Failed', message: `Debits ${debit} ≠ credits ${credit}` }
    return { ...state, syncLogs: [failed, ...state.syncLogs] }
  }
  const entry: JournalEntry = { id: `JE-2025-${String(state.journal.length + 1).padStart(4, '0')}`, date: DEMO_NOW.slice(0, 10), source: input.source, sourceRef: input.sourceRef, description: input.description, lines: input.lines.filter((l) => l.debit !== 0 || l.credit !== 0), status: 'Posted', createdAt: DEMO_NOW, sessionId: state.demoSession.id }
  return { ...state, journal: [entry, ...state.journal] }
}

const addSync = (state: DemoState, input: { source: SyncLog['source']; target: string; event: string; records?: number; status?: SyncLog['status']; message?: string }): DemoState => {
  const log: SyncLog = { id: logId(state), timestamp: DEMO_NOW, source: input.source, target: input.target, event: input.event, records: input.records ?? 1, status: input.status ?? 'Success', message: input.message, sessionId: state.demoSession.id }
  return { ...state, syncLogs: [log, ...state.syncLogs] }
}

const writeAudit = (state: DemoState, input: { user: string; module: string; reference: string; previous: string; next: string; status?: string }): DemoState => {
  const entry: AuditEntry = { id: `AUD-${String(state.auditLog.length + 1).padStart(5, '0')}`, timestamp: DEMO_NOW, user: input.user, module: input.module, reference: input.reference, previous: input.previous, next: input.next, status: input.status ?? 'Completed', sessionId: state.demoSession.id }
  return { ...state, auditLog: [entry, ...state.auditLog] }
}

export function journalTotals(entries: JournalEntry[]) {
  const debit = round2(entries.reduce((s, e) => s + e.lines.reduce((t, l) => t + l.debit, 0), 0))
  const credit = round2(entries.reduce((s, e) => s + e.lines.reduce((t, l) => t + l.credit, 0), 0))
  return { debit, credit, balanced: Math.abs(debit - credit) < 0.01 }
}

export function accountBalances(entries: JournalEntry[]) {
  const map = new Map<string, { account: string; name: string; debit: number; credit: number }>()
  for (const e of entries) {
    for (const l of e.lines) {
      const cur = map.get(l.account) ?? { account: l.account, name: l.name, debit: 0, credit: 0 }
      cur.debit = round2(cur.debit + l.debit)
      cur.credit = round2(cur.credit + l.credit)
      map.set(l.account, cur)
    }
  }
  return [...map.values()].sort((a, b) => a.account.localeCompare(b.account))
}

/* ------------------------- demo session control --------------------------- */

export const AUTO_CLEANUP_MS: Record<AutoCleanup['interval'], number> = {
  '30m': 30 * 60_000,
  '1h': 60 * 60_000,
  '2h': 2 * 60 * 60_000,
  '4h': 4 * 60 * 60_000,
  daily: 24 * 60 * 60_000,
  manual: Number.POSITIVE_INFINITY,
}

export const AUTO_CLEANUP_OPTIONS: { value: AutoCleanup['interval']; label: string }[] = [
  { value: '30m', label: 'After 30 minutes of inactivity' },
  { value: '1h', label: 'After 1 hour of inactivity' },
  { value: '2h', label: 'After 2 hours of inactivity' },
  { value: '4h', label: 'After 4 hours of inactivity' },
  { value: 'daily', label: 'At the end of each day' },
  { value: 'manual', label: 'Manual reset only' },
]

export const cleanupDue = (auto: AutoCleanup, lastActivity: number, now: number) => auto.enabled && auto.interval !== 'manual' && now - lastActivity >= AUTO_CLEANUP_MS[auto.interval]

const nextSessionId = (state: DemoState) => `DS-2025-${String(state.resetHistory.length + 1).padStart(3, '0')}`
const nextResetId = (state: DemoState) => `RS-${String(state.resetHistory.length + 1).padStart(4, '0')}`

/** Atomic reset. Either the full baseline is restored or the state is left untouched. */
const resetDemo = (state: DemoState, scope: 'full' | 'entries' | 'default', user: string, opts: { simulateFailure?: boolean; label?: ResetLog['action'] } = {}): DemoState => {
  const baseline = seedState()
  const label: ResetLog['action'] = opts.label ?? (scope === 'entries' ? 'Clear Demo Entries' : scope === 'default' ? 'Restore Default Dataset' : 'Reset Demo Data')
  const makeLog = (status: ResetLog['status'], cleared: number, modules: string[]): ResetLog => ({ id: nextResetId(state), timestamp: DEMO_NOW, user, action: label, recordsCleared: cleared, modulesRestored: modules, status })

  if (opts.simulateFailure) return { ...state, resetHistory: [makeLog('Failed', 0, []), ...state.resetHistory] }

  const records = state.demoSession?.records ?? []
  const modules = [...new Set(records.map((r) => r.module))]
  const entry = makeLog('Success', records.length, modules.length ? modules : ['All modules'])
  const session: DemoSession = { id: nextSessionId(state), startedAt: DEMO_NOW, startedBy: user, active: true, records: [] }
  const common = { demoSession: session, resetHistory: [entry, ...state.resetHistory], lastActivityAt: DEMO_NOW, autoCleanup: state.autoCleanup, settings: state.settings, apps: state.apps }

  if (scope === 'entries') {
    return {
      ...state,
      ...common,
      members: baseline.members,
      savings: baseline.savings,
      shares: baseline.shares,
      loans: baseline.loans,
      products: baseline.products,
      ledger: baseline.ledger,
      posSales: baseline.posSales,
      movements: baseline.movements,
      syncLogs: baseline.syncLogs,
      notifications: baseline.notifications,
      tickets: baseline.tickets,
      requests: baseline.requests,
      shifts: baseline.shifts,
      journal: baseline.journal,
      auditLog: baseline.auditLog,
      cashDrawer: baseline.cashDrawer,
      installmentItems: baseline.installmentItems,
      installmentApps: baseline.installmentApps,
      cart: baseline.cart,
      onlineOrders: baseline.onlineOrders,
      favorites: baseline.favorites,
      savedForLater: baseline.savedForLater,
      claimedVouchers: baseline.claimedVouchers,
      recentSearches: baseline.recentSearches,
      recentlyViewed: baseline.recentlyViewed,
      cartVoucher: baseline.cartVoucher,
      merchants: baseline.merchants,
      marketListings: baseline.marketListings,
      marketCategories: baseline.marketCategories,
    }
  }
  return { ...baseline, ...common }
}

function baseReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'MEMBER_LOGIN':
      return { ...state, memberSessionId: action.memberId }
    case 'MEMBER_LOGOUT':
      return { ...state, memberSessionId: null }
    case 'STORE_LOGIN':
      return { ...state, storeSession: action.user }
    case 'STORE_LOGOUT':
      return { ...state, storeSession: null }
    case 'ERP_LOGIN':
      return { ...state, erpSession: action.user }
    case 'ERP_LOGOUT':
      return { ...state, erpSession: null }

    case 'POS_SALE': {
      const sale = action.sale
      if (state.posSales.some((s) => s.id === sale.id || s.receiptNo === sale.receiptNo)) return state
      const products = state.products.map((p) => {
        const qty = sale.lines.filter((l) => l.code === p.code).reduce((s, l) => s + l.qty, 0)
        if (!qty) return p
        const next = { ...p, stock: Math.max(0, p.stock - qty) }
        return { ...next, status: productStatus(next) }
      })
      const movements: StockMovement[] = sale.lines.map((l, i) => ({ id: `${sale.id}-M${i + 1}`, date: sale.datetime.slice(0, 10), code: l.code, name: l.name, type: 'Sale', qty: -l.qty, reference: sale.receiptNo, user: sale.cashier }))
      const sync: SyncLog = { id: logId(state), timestamp: DEMO_NOW, source: 'Consumer Store', target: 'ERP · Sales & Inventory', event: `POS sale ${sale.receiptNo}`, records: sale.lines.length, status: 'Success' }
      const notification: MemberNotification | null = sale.memberId
        ? { id: `NTF-POS-${sale.id}`, memberId: sale.memberId, title: sale.payment === 'Member Credit' ? 'Store purchase charged' : 'Store purchase receipt', body: `${sale.receiptNo} · ${new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(sale.total)} at the Consumer Store.`, date: sale.datetime.slice(0, 10), read: false, type: 'Transaction' }
        : null
      const entry: LedgerEntry | null = sale.memberId
        ? { id: `LED-${sale.id}`, memberId: sale.memberId, date: sale.datetime.slice(0, 10), type: 'Store Purchase', description: `Consumer Store purchase (${sale.payment})`, ref: sale.receiptNo, amount: -sale.total, method: sale.payment, source: 'Consumer Store' }
        : null
      const next: DemoState = {
        ...state,
        products,
        posSales: [sale, ...state.posSales],
        movements: [...movements, ...state.movements],
        syncLogs: [sync, ...state.syncLogs],
        notifications: notification ? [notification, ...state.notifications] : state.notifications,
        ledger: entry ? [entry, ...state.ledger] : state.ledger,
        cashDrawer: sale.payment === 'Cash' ? { ...state.cashDrawer, in: state.cashDrawer.in + sale.total } : state.cashDrawer,
      }
      const cogs = round2(sale.lines.reduce((s, l) => s + l.cost * l.qty, 0))
      let s = postJournal(next, {
        source: 'POS',
        sourceRef: sale.receiptNo,
        description: `POS sale ${sale.receiptNo}`,
        lines: [
          sale.payment === 'Cash' ? dr(GL.cash, sale.total) : dr(GL.ar, sale.total),
          cr(GL.salesRevenue, sale.total - sale.tax),
          cr(GL.vatPayable, sale.tax),
          dr(GL.cogs, cogs),
          cr(GL.inventory, cogs),
        ],
      })
      s = writeAudit(s, { user: sale.cashier, module: 'Consumer Store / POS', reference: sale.receiptNo, previous: `${sale.lines.length} line(s) in stock`, next: `Sold ${sale.lines.reduce((t, l) => t + l.qty, 0)} unit(s)`, status: 'Posted' })
      return s
    }

    case 'VOID_SALE': {
      const sale = state.posSales.find((s) => s.id === action.saleId)
      if (!sale || sale.status !== 'Completed') return state
      const products = state.products.map((p) => {
        const qty = sale.lines.filter((l) => l.code === p.code).reduce((s, l) => s + l.qty, 0)
        if (!qty) return p
        const next = { ...p, stock: p.stock + qty }
        return { ...next, status: productStatus(next) }
      })
      const movements: StockMovement[] = sale.lines.map((l, i) => ({ id: `${sale.id}-V${i + 1}`, date: DEMO_NOW.slice(0, 10), code: l.code, name: l.name, type: 'Return', qty: l.qty, reference: `VOID-${sale.receiptNo}`, user: action.user }))
      const sync: SyncLog = { id: logId(state), timestamp: DEMO_NOW, source: 'Consumer Store', target: 'ERP · Sales & Inventory', event: `Void ${sale.receiptNo}`, records: 1, status: 'Success' }
      const original = state.journal.find((j) => j.sourceRef === sale.receiptNo)
      const next: DemoState = {
        ...state,
        products,
        posSales: state.posSales.map((s) => (s.id === sale.id ? { ...s, status: 'Voided' } : s)),
        movements: [...movements, ...state.movements],
        syncLogs: [sync, ...state.syncLogs],
        cashDrawer: sale.payment === 'Cash' ? { ...state.cashDrawer, in: Math.max(0, state.cashDrawer.in - sale.total) } : state.cashDrawer,
      }
      let s = original
        ? postJournal(next, { source: 'POS', sourceRef: `VOID-${sale.receiptNo}`, description: `Void reversal – ${sale.receiptNo}`, lines: original.lines.map((l) => ({ ...l, debit: l.credit, credit: l.debit })) })
        : next
      s = writeAudit(s, { user: action.user, module: 'Consumer Store / POS', reference: sale.receiptNo, previous: 'Completed', next: 'Voided · stock restored', status: 'Reversed' })
      return s
    }

    case 'SUBMIT_LOAN': {
      const sync: SyncLog = { id: logId(state), timestamp: DEMO_NOW, source: 'Member Portal', target: 'ERP · Loan Applications', event: `Loan application ${action.loan.id}`, records: 1, status: 'Success' }
      const notification: MemberNotification = { id: `NTF-LN-${action.loan.id}`, memberId: action.memberId, title: 'Loan application received', body: `Application ${action.loan.id} for ${new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(action.loan.principal)} is now under credit investigation.`, date: DEMO_NOW.slice(0, 10), read: false, type: 'Loan' }
      const entry: LedgerEntry = { id: `LED-${action.loan.id}`, memberId: action.memberId, date: DEMO_NOW.slice(0, 10), type: 'Loan Proceeds', description: 'Loan application submitted (no proceeds yet)', ref: action.loan.id, amount: 0, source: 'Member Portal' }
      const next = { ...state, loans: [action.loan, ...state.loans], syncLogs: [sync, ...state.syncLogs], notifications: [notification, ...state.notifications], ledger: [entry, ...state.ledger] }
      return writeAudit(next, { user: action.loan.member, module: 'Loan Management', reference: action.loan.id, previous: 'No application', next: `${action.loan.product} · ${action.loan.principal}`, status: 'Submitted' })
    }

    case 'PAY_LOAN': {
      const loan = state.loans.find((l) => l.id === action.loanId)
      if (!loan || state.journal.some((j) => j.sourceRef === action.orNo)) return state
      const interestPart = Math.min(action.amount, round2((loan.balance * loan.rate) / 100 / 12))
      const principalPart = Math.min(loan.balance, round2(action.amount - interestPart))
      const excess = round2(action.amount - interestPart - principalPart)
      const newBalance = round2(loan.balance - principalPart)
      const loans = state.loans.map((l) => (l.id === loan.id ? { ...l, balance: newBalance, status: newBalance === 0 ? 'Fully Paid' : l.status } : l))
      const savings = action.sourceAccountId ? state.savings.map((s) => (s.id === action.sourceAccountId ? { ...s, balance: Math.max(0, s.balance - action.amount) } : s)) : state.savings
      const notification: MemberNotification = { id: `NTF-PAY-${action.orNo}`, memberId: action.memberId, title: 'Payment posted', body: `We received ${new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(action.amount)} for loan ${loan.id}. New balance: ${new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(newBalance)}.`, date: DEMO_NOW.slice(0, 10), read: false, type: 'Payment' }
      const entry: LedgerEntry = { id: `LED-${action.orNo}`, memberId: action.memberId, date: DEMO_NOW.slice(0, 10), type: 'Loan Payment', description: `Loan payment – ${loan.product}`, ref: action.orNo, amount: -action.amount, method: action.method, source: 'Member Portal' }
      let s: DemoState = { ...state, loans, savings, notifications: [notification, ...state.notifications], ledger: [entry, ...state.ledger], cashDrawer: action.sourceAccountId ? state.cashDrawer : { ...state.cashDrawer, in: state.cashDrawer.in + action.amount } }
      s = postJournal(s, {
        source: 'Collections',
        sourceRef: action.orNo,
        description: `Loan payment – ${loan.member}`,
        lines: [
          action.sourceAccountId ? dr(GL.savingsPayable, action.amount) : dr(GL.cash, action.amount),
          cr(GL.loansReceivable, principalPart),
          cr(GL.interestIncome, interestPart),
          ...(excess > 0 ? [cr(GL.memberAdvances, excess)] : []),
        ],
      })
      s = addSync(s, { source: 'Member Portal', target: 'Collections → Loans → Accounting', event: `Loan payment ${action.orNo}`, records: 1 })
      s = writeAudit(s, { user: loan.member, module: 'Loan Management', reference: action.orNo, previous: `Balance ${loan.balance}`, next: `Balance ${newBalance}`, status: 'Posted' })
      return s
    }

    case 'SAVINGS_DEPOSIT': {
      const memberName = state.members.find((m) => m.id === action.memberId)?.name ?? 'Member'
      const entry: LedgerEntry = { id: `LED-${action.orNo}`, memberId: action.memberId, date: DEMO_NOW.slice(0, 10), type: 'Savings Deposit', description: 'Savings deposit via Member Portal', ref: action.orNo, amount: action.amount, method: action.method, source: 'Member Portal' }
      const notification: MemberNotification = { id: `NTF-DEP-${action.orNo}`, memberId: action.memberId, title: 'Deposit received', body: `Your deposit of ${new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(action.amount)} was posted to your savings account.`, date: DEMO_NOW.slice(0, 10), read: false, type: 'Payment' }
      const next: DemoState = {
        ...state,
        savings: state.savings.map((s) => (s.id === action.accountId ? { ...s, balance: s.balance + action.amount } : s)),
        ledger: [entry, ...state.ledger],
        notifications: [notification, ...state.notifications],
      }
      let s = postJournal(next, { source: 'Savings', sourceRef: action.orNo, description: `Savings deposit – ${memberName}`, lines: [dr(GL.cash, action.amount), cr(GL.savingsPayable, action.amount)] })
      s = addSync(s, { source: 'Member Portal', target: 'Savings → Accounting', event: `Savings deposit ${action.orNo}`, records: 1 })
      s = writeAudit(s, { user: memberName, module: 'Savings', reference: action.orNo, previous: `Balance before deposit`, next: `Deposit +${action.amount}`, status: 'Posted' })
      return s
    }

    case 'MEMBER_REQUEST': {
      const sync: SyncLog = { id: logId(state), timestamp: DEMO_NOW, source: 'Member Portal', target: 'ERP · Membership', event: `Profile update request ${action.request.id}`, records: 1, status: 'Success' }
      return { ...state, requests: [action.request, ...state.requests], syncLogs: [sync, ...state.syncLogs] }
    }

    case 'SUPPORT_TICKET': {
      const sync: SyncLog = { id: logId(state), timestamp: DEMO_NOW, source: 'Member Portal', target: 'ERP · Member Services', event: `Service request ${action.ticket.id}`, records: 1, status: 'Success' }
      return { ...state, tickets: [action.ticket, ...state.tickets], syncLogs: [sync, ...state.syncLogs] }
    }

    case 'READ_NOTIFICATION':
      return { ...state, notifications: state.notifications.map((n) => (n.id === action.id ? { ...n, read: true } : n)) }

    case 'READ_ALL_NOTIFICATIONS':
      return { ...state, notifications: state.notifications.map((n) => (n.memberId === action.memberId ? { ...n, read: true } : n)) }

    case 'OPEN_SHIFT':
      return { ...state, shifts: [action.shift, ...state.shifts], cashDrawer: { opening: action.shift.openingCash, in: 0, out: 0, status: 'Open' } }

    case 'CLOSE_SHIFT': {
      const shift = state.shifts.find((s) => s.id === action.shiftId)
      if (!shift) return state
      const expected = shift.openingCash + shift.cashSales + shift.cashIn - shift.cashOut
      return {
        ...state,
        shifts: state.shifts.map((s) => (s.id === shift.id ? { ...s, status: 'Closed', closed: DEMO_NOW, counted: action.counted, variance: action.counted - expected } : s)),
        cashDrawer: { ...state.cashDrawer, status: 'Closed' },
      }
    }

    case 'CASH_MOVEMENT':
      return { ...state, cashDrawer: { ...state.cashDrawer, [action.kind]: state.cashDrawer[action.kind] + action.amount }, shifts: state.shifts.map((s) => (s.status === 'Open' ? { ...s, [action.kind === 'in' ? 'cashIn' : 'cashOut']: s[action.kind === 'in' ? 'cashIn' : 'cashOut'] + action.amount } : s)) }

    case 'UPDATE_APP':
      return { ...state, apps: state.apps.map((a) => (a.id === action.id ? { ...a, ...action.patch } : a)) }

    case 'RETRY_SYNC': {
      const log = state.syncLogs.find((l) => l.id === action.logId)
      if (!log) return state
      const retried: SyncLog = { ...log, id: logId(state), timestamp: DEMO_NOW, status: 'Success', message: 'Retry completed successfully.' }
      return { ...state, syncLogs: [retried, ...state.syncLogs.map((l) => (l.id === action.logId ? { ...l, status: 'Pending' as const } : l))] }
    }

    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.patch } }

    case 'ADD_MEMBER': {
      const numbers = state.members.map((m) => Number(m.memberNo)).filter((n) => !Number.isNaN(n))
      const memberNo = String(Math.max(10000, ...numbers) + 1)
      const id = `M-2026-${String(1000 + state.members.length)}`
      const share = action.member.initialShare ?? 0
      const savings = action.member.initialSavings ?? 0
      const member: MemberRecord = { id, memberNo, name: action.member.name, email: action.member.email, phone: action.member.phone, branch: action.member.branch, category: action.member.category, status: action.member.status ?? 'Active', joined: DEMO_NOW.slice(0, 10), shareCapital: share, savings, loans: 0, address: action.member.address ?? '', birthdate: '1990-01-01', occupation: action.member.occupation ?? '', tin: '', civilStatus: 'Single' }
      let s: DemoState = { ...state, members: [member, ...state.members] }
      if (share > 0) s = { ...s, shares: [{ id: `SC-${memberNo}`, member: member.name, subscribed: share, paidUp: share, certificates: 1, status: 'Active', lastPayment: DEMO_NOW.slice(0, 10) }, ...s.shares] }
      if (savings > 0) s = { ...s, savings: [{ id: `SA-${memberNo}-001`, member: member.name, type: 'Regular Savings', balance: savings, rate: 2.5, branch: member.branch, status: 'Active', opened: DEMO_NOW.slice(0, 10) }, ...s.savings] }
      s = addSync(s, { source: 'ERP', target: 'Membership → All modules', event: `New member registered ${memberNo}`, records: 1 })
      s = addSync(s, { source: 'ERP', target: 'Member Portal', event: `Portal access provisioned for ${memberNo}`, records: 1 })
      if (share > 0) s = postJournal(s, { source: 'Membership', sourceRef: `MBR-${memberNo}-SC`, description: `Initial share capital – ${member.name}`, lines: [dr(GL.cash, share), cr(GL.shareCapital, share)] })
      if (savings > 0) s = postJournal(s, { source: 'Membership', sourceRef: `MBR-${memberNo}-SD`, description: `Initial savings – ${member.name}`, lines: [dr(GL.cash, savings), cr(GL.savingsPayable, savings)] })
      s = writeAudit(s, { user: 'Membership Officer', module: 'Membership', reference: memberNo, previous: 'No member record', next: `${member.name} · ${member.category}`, status: 'Approved' })
      return s
    }

    case 'UPDATE_MEMBER_STATUS': {
      const member = state.members.find((m) => m.id === action.memberId)
      if (!member || member.status === action.status) return state
      let s: DemoState = { ...state, members: state.members.map((m) => (m.id === member.id ? { ...m, status: action.status } : m)) }
      s = addSync(s, { source: 'ERP', target: 'Membership → All modules', event: `Member ${member.memberNo} status → ${action.status}`, records: 1 })
      s = writeAudit(s, { user: action.approver, module: 'Membership', reference: member.memberNo, previous: member.status, next: action.status, status: action.status })
      s = {
        ...s,
        notifications: [
          {
            id: `NTF-MBR-${member.memberNo}-${action.status}`,
            memberId: member.id,
            title: action.status === 'Active' ? 'Membership approved' : action.status === 'Rejected' ? 'Membership application declined' : 'Membership status updated',
            body: `Your membership status is now ${action.status}.${action.remarks ? ` Remarks: ${action.remarks}` : ''}`,
            date: DEMO_NOW.slice(0, 10),
            read: false,
            type: 'Announcement',
          },
          ...s.notifications,
        ],
      }
      return s
    }

    case 'SHARE_CONTRIBUTION': {
      const member = state.members.find((m) => m.id === action.memberId)
      if (!member || state.journal.some((j) => j.sourceRef === action.ref)) return state
      let s: DemoState = {
        ...state,
        shares: state.shares.map((sh) => (sh.member === member.name ? { ...sh, paidUp: sh.paidUp + action.amount, lastPayment: DEMO_NOW.slice(0, 10) } : sh)),
        ledger: [{ id: `LED-${action.ref}`, memberId: member.id, date: DEMO_NOW.slice(0, 10), type: 'Share Capital', description: 'Share capital contribution (demo)', ref: action.ref, amount: -action.amount, method: action.method, source: 'Member Portal' }, ...state.ledger],
      }
      s = postJournal(s, { source: 'Share Capital', sourceRef: action.ref, description: `Share capital contribution – ${member.name}`, lines: [dr(GL.cash, action.amount), cr(GL.shareCapital, action.amount)] })
      s = addSync(s, { source: 'Member Portal', target: 'Share Capital → Accounting', event: `Share contribution ${action.ref}`, records: 1 })
      s = writeAudit(s, { user: member.name, module: 'Share Capital', reference: action.ref, previous: `Paid-up ${member.shareCapital}`, next: `Paid-up +${action.amount}`, status: 'Posted' })
      return s
    }

    case 'SAVINGS_WITHDRAWAL': {
      const account = state.savings.find((a) => a.id === action.accountId)
      if (!account || state.journal.some((j) => j.sourceRef === action.ref)) return state
      if (account.balance < action.amount) return addSync(state, { source: 'ERP', target: 'Savings → Accounting', event: `Withdrawal ${action.ref} rejected`, status: 'Failed', message: 'Insufficient available balance' })
      let s: DemoState = {
        ...state,
        savings: state.savings.map((a) => (a.id === account.id ? { ...a, balance: a.balance - action.amount } : a)),
        ledger: [{ id: `LED-${action.ref}`, memberId: action.memberId, date: DEMO_NOW.slice(0, 10), type: 'Savings Withdrawal', description: 'Savings withdrawal (approved, demo)', ref: action.ref, amount: -action.amount, method: 'Cash', source: 'ERP' }, ...state.ledger],
      }
      s = postJournal(s, { source: 'Savings', sourceRef: action.ref, description: `Savings withdrawal – ${account.member}`, lines: [dr(GL.savingsPayable, action.amount), cr(GL.cash, action.amount)] })
      s = addSync(s, { source: 'ERP', target: 'Savings → Accounting', event: `Savings withdrawal ${action.ref}`, records: 1 })
      s = writeAudit(s, { user: action.approvedBy, module: 'Savings', reference: action.ref, previous: `Balance ${account.balance}`, next: `Balance ${account.balance - action.amount}`, status: 'Approved' })
      return s
    }

    case 'APPROVE_LOAN': {
      const loan = state.loans.find((l) => l.id === action.loanId)
      if (!loan) return state
      const approved = action.decision === 'Approved'
      let s: DemoState = { ...state, loans: state.loans.map((l) => (l.id === loan.id ? { ...l, approval: action.decision, status: approved ? 'For Release' : 'Rejected' } : l)) }
      s = addSync(s, { source: 'ERP', target: 'Loan Management → Member Portal', event: `Loan ${action.decision.toLowerCase()} ${loan.id}`, records: 1 })
      s = writeAudit(s, { user: action.approver, module: 'Loan Management', reference: loan.id, previous: `${loan.approval} / ${loan.status}`, next: `${action.decision} / ${approved ? 'For Release' : 'Rejected'}`, status: action.decision })
      s = { ...s, notifications: [{ id: `NTF-APR-${loan.id}-${action.decision}`, memberId: loan.memberId, title: approved ? 'Loan approved' : 'Loan application declined', body: approved ? `Your loan ${loan.id} was approved and is ready for release.` : `Your loan ${loan.id} was not approved. Please contact your branch for details.`, date: DEMO_NOW.slice(0, 10), read: false, type: 'Loan' }, ...s.notifications] }
      return s
    }

    case 'DISBURSE_LOAN': {
      const loan = state.loans.find((l) => l.id === action.loanId)
      if (!loan || loan.approval !== 'Approved' || loan.released) return state
      if (state.journal.some((j) => j.sourceRef === `DISB-${loan.id}`)) return state
      let s: DemoState = { ...state, loans: state.loans.map((l) => (l.id === loan.id ? { ...l, status: 'Released', disbursement: 'Disbursed', released: DEMO_NOW.slice(0, 10), balance: l.principal } : l)) }
      s = postJournal(s, { source: 'Loans', sourceRef: `DISB-${loan.id}`, description: `Loan disbursement – ${loan.member}`, lines: [dr(GL.loansReceivable, loan.principal), cr(GL.cash, loan.principal)] })
      s = addSync(s, { source: 'ERP', target: 'Loans → Collections → Accounting', event: `Loan disbursed ${loan.id}`, records: 1 })
      s = writeAudit(s, { user: 'Loan Officer', module: 'Loan Management', reference: loan.id, previous: 'Approved / For Release', next: 'Released / Disbursed', status: 'Approved' })
      s = { ...s, notifications: [{ id: `NTF-DISB-${loan.id}`, memberId: loan.memberId, title: 'Loan released', body: `Your loan ${loan.id} has been disbursed (demo).`, date: DEMO_NOW.slice(0, 10), read: false, type: 'Loan' }, ...s.notifications] }
      return s
    }

    case 'RECEIVE_PO': {
      if (state.journal.some((j) => j.sourceRef === action.poNo) || state.movements.some((m) => m.reference === action.poNo)) return state
      const movements: StockMovement[] = action.items.map((i, idx) => {
        const p = state.products.find((x) => x.code === i.code)
        return { id: `${action.poNo}-R${idx + 1}`, date: DEMO_NOW.slice(0, 10), code: i.code, name: p?.name ?? i.code, type: 'Stock In', qty: i.qty, reference: action.poNo, user: 'Warehouse Officer' }
      })
      let s: DemoState = {
        ...state,
        products: state.products.map((p) => {
          const item = action.items.find((i) => i.code === p.code)
          if (!item) return p
          const next = { ...p, stock: p.stock + item.qty }
          return { ...next, status: productStatus(next) }
        }),
        movements: [...movements, ...state.movements],
      }
      s = postJournal(s, { source: 'Procurement', sourceRef: action.poNo, description: `Received PO ${action.poNo} – ${action.supplier}`, lines: [dr(GL.inventory, action.amount), cr(GL.accountsPayable, action.amount)] })
      s = addSync(s, { source: 'ERP', target: 'Procurement → Inventory → Accounting', event: `PO received ${action.poNo}`, records: action.items.length })
      s = writeAudit(s, { user: 'Warehouse Officer', module: 'Procurement', reference: action.poNo, previous: 'PO approved', next: 'Received · inventory increased · AP recorded', status: 'Posted' })
      return s
    }

    case 'POST_PAYROLL': {
      const ref = `PAY-${action.period}`
      if (state.journal.some((j) => j.sourceRef === ref)) return state
      let s = postJournal(state, { source: 'Payroll', sourceRef: ref, description: `Payroll posting ${action.period}`, lines: [dr(GL.salaries, action.gross), cr(GL.cash, action.net), cr(GL.statutory, action.deductions)] })
      s = addSync(s, { source: 'ERP', target: 'HR → Payroll → Accounting', event: `Payroll posted ${action.period}`, records: 10 })
      s = writeAudit(s, { user: 'Grace L. Aquino', module: 'Human Resources', reference: ref, previous: 'Draft payroll', next: `Posted · gross ${action.gross}`, status: 'Posted' })
      return s
    }

    case 'POST_DEPRECIATION': {
      const ref = `DEP-${action.period}`
      if (state.journal.some((j) => j.sourceRef === ref)) return state
      let s = postJournal(state, { source: 'Fixed Assets', sourceRef: ref, description: `Monthly depreciation ${action.period}`, lines: [dr(GL.depreciation, action.amount), cr(GL.accumDep, action.amount)] })
      s = addSync(s, { source: 'ERP', target: 'Fixed Assets → Accounting', event: `Depreciation posted ${action.period}`, records: 1 })
      s = writeAudit(s, { user: 'Arnel P. Bautista', module: 'Fixed Assets', reference: ref, previous: 'Unposted depreciation', next: `Posted ${action.amount}`, status: 'Posted' })
      return s
    }

    case 'CLEAR_TRANSACTIONS': {
      const seed = seedState()
      return { ...state, posSales: seed.posSales, movements: seed.movements, ledger: seed.ledger, syncLogs: seed.syncLogs, journal: seed.journal, auditLog: seed.auditLog, notifications: seed.notifications, cashDrawer: seed.cashDrawer, shifts: seed.shifts, installmentApps: seed.installmentApps, cart: seed.cart, onlineOrders: seed.onlineOrders }
    }

    case 'START_DEMO_SESSION':
      return resetDemo(state, 'full', action.user, { label: 'Start Session' })

    case 'END_DEMO_SESSION':
      return {
        ...state,
        demoSession: { ...state.demoSession, active: false },
        resetHistory: [{ id: nextResetId(state), timestamp: DEMO_NOW, user: action.user, action: 'End Session', recordsCleared: 0, modulesRestored: [], status: 'Success' }, ...state.resetHistory],
      }

    case 'RESET_DEMO_DATA':
      return resetDemo(state, action.scope ?? 'full', action.user, { simulateFailure: action.simulateFailure })

    case 'CONFIGURE_AUTO_CLEANUP':
      return { ...state, autoCleanup: { ...state.autoCleanup, ...action.patch } }

    case 'AUTO_CLEANUP':
      if (!cleanupDue(state.autoCleanup, action.lastActivity, action.now)) return state
      return resetDemo(state, 'entries', 'Auto-cleanup', { label: 'Auto Cleanup' })

    case 'TOUCH_ACTIVITY':
      return { ...state, lastActivityAt: action.at }

    case 'APPLY_INSTALLMENT': {
      const member = state.members.find((m) => m.id === action.memberId)
      const item = state.installmentItems.find((i) => i.id === action.itemId)
      if (!member || !item || item.stock <= 0 || member.status !== 'Active') return state
      const downPayment = Math.round(item.cashPrice * (item.downPaymentPct / 100))
      const principal = item.cashPrice - downPayment
      const available = creditLimit(state, member) - creditUsed(state, member) - activeInstallmentBalance(state, member)
      if (principal > available) {
        return addSync(state, { source: 'Member Portal', target: 'ERP · Installment Financing', event: `Application rejected · ${item.name}`, status: 'Failed', message: `Exceeds available credit limit (${available})` })
      }
      const term = Math.min(action.term, item.maxTerm)
      const app: InstallmentApplication = {
        id: `IA-2025-${String(state.installmentApps.length + 1).padStart(4, '0')}`,
        memberId: member.id,
        itemId: item.id,
        term,
        downPayment,
        principal,
        rate: item.rate,
        monthlyAmortization: installmentAmortization(principal, item.rate, term),
        status: 'Submitted',
        appliedAt: DEMO_NOW.slice(0, 10),
        balance: 0,
        paidToDate: 0,
      }
      let s: DemoState = { ...state, installmentApps: [app, ...state.installmentApps] }
      s = addSync(s, { source: 'Member Portal', target: 'ERP · Installment Financing', event: `Installment application ${app.id} · ${item.name}`, records: 1 })
      s = writeAudit(s, { user: member.name, module: 'Installment Financing', reference: app.id, previous: 'No application', next: `${item.name} · ${principal}`, status: 'Submitted' })
      s = { ...s, notifications: [{ id: `NTF-IA-${app.id}`, memberId: member.id, title: 'Installment application received', body: `Your application for ${item.name} is under review (demo).`, date: DEMO_NOW.slice(0, 10), read: false, type: 'Loan' }, ...s.notifications] }
      return s
    }

    case 'APPROVE_INSTALLMENT': {
      const app = state.installmentApps.find((a) => a.id === action.appId)
      if (!app || app.status !== 'Submitted') return state
      let s: DemoState = { ...state, installmentApps: state.installmentApps.map((a) => (a.id === app.id ? { ...a, status: action.decision, approvedBy: action.approver } : a)) }
      s = addSync(s, { source: 'ERP', target: 'Installment Financing → Member Portal', event: `${action.decision} ${app.id}`, records: 1 })
      s = writeAudit(s, { user: action.approver, module: 'Installment Financing', reference: app.id, previous: 'Submitted', next: action.decision, status: action.decision })
      return s
    }

    case 'RELEASE_INSTALLMENT': {
      const app = state.installmentApps.find((a) => a.id === action.appId)
      const item = app ? state.installmentItems.find((i) => i.id === app.itemId) : undefined
      if (!app || !item || app.status !== 'Approved' || item.stock <= 0 || app.contractNo) return state
      const contractNo = `CT-2025-${String(state.installmentApps.filter((a) => a.contractNo).length + 4).padStart(4, '0')}`
      let s: DemoState = {
        ...state,
        installmentItems: state.installmentItems.map((i) => (i.id === item.id ? { ...i, stock: i.stock - 1, status: i.stock - 1 <= 0 ? 'Out of Stock' : 'Available' } : i)),
        installmentApps: state.installmentApps.map((a) => (a.id === app.id ? { ...a, status: 'Active', contractNo, releasedAt: DEMO_NOW.slice(0, 10), balance: a.principal } : a)),
      }
      s = postJournal(s, { source: 'Installment Financing', sourceRef: contractNo, description: `Installment release – ${item.name}`, lines: [dr(GL.cash, app.downPayment), dr(GL.installmentReceivable, app.principal), cr(GL.installmentSales, item.cashPrice)] })
      s = addSync(s, { source: 'ERP', target: 'Installment Financing → Accounting', event: `Contract released ${contractNo}`, records: 1 })
      s = writeAudit(s, { user: action.user, module: 'Installment Financing', reference: contractNo, previous: 'Approved', next: 'Active · unit released', status: 'Released' })
      return s
    }

    case 'PAY_INSTALLMENT': {
      const app = state.installmentApps.find((a) => a.id === action.appId)
      if (!app || app.status !== 'Active' || app.balance <= 0 || state.journal.some((j) => j.sourceRef === action.orNo)) return state
      const interest = Math.min(action.amount, round2((app.balance * app.rate) / 100 / 12))
      const principalPart = Math.min(app.balance, round2(action.amount - interest))
      const excess = round2(action.amount - interest - principalPart)
      const newBalance = round2(app.balance - principalPart)
      let s: DemoState = {
        ...state,
        installmentApps: state.installmentApps.map((a) => (a.id === app.id ? { ...a, balance: newBalance, paidToDate: round2(a.paidToDate + action.amount), status: newBalance === 0 ? 'Fully Paid' : 'Active' } : a)),
        savings: action.sourceAccountId ? state.savings.map((sa) => (sa.id === action.sourceAccountId ? { ...sa, balance: Math.max(0, sa.balance - action.amount) } : sa)) : state.savings,
        cashDrawer: action.sourceAccountId ? state.cashDrawer : { ...state.cashDrawer, in: state.cashDrawer.in + action.amount },
      }
      s = postJournal(s, {
        source: 'Installment Financing',
        sourceRef: action.orNo,
        description: `Installment payment – ${app.contractNo ?? app.id}`,
        lines: [
          action.sourceAccountId ? dr(GL.savingsPayable, action.amount) : dr(GL.cash, action.amount),
          cr(GL.installmentReceivable, principalPart),
          cr(GL.interestIncome, interest),
          ...(excess > 0 ? [cr(GL.memberAdvances, excess)] : []),
        ],
      })
      s = addSync(s, { source: 'Member Portal', target: 'Installment → Accounting', event: `Installment payment ${action.orNo}`, records: 1 })
      s = writeAudit(s, { user: 'Member', module: 'Installment Financing', reference: action.orNo, previous: `Balance ${app.balance}`, next: `Balance ${newBalance}`, status: 'Posted' })
      s = { ...s, notifications: [{ id: `NTF-IAP-${action.orNo}`, memberId: app.memberId, title: 'Installment payment posted', body: `We received ${new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(action.amount)} for your installment contract. Remaining balance: ${new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(newBalance)}.`, date: DEMO_NOW.slice(0, 10), read: false, type: 'Payment' }, ...s.notifications] }
      return s
    }

    case 'CART_ADD': {
      const product = state.products.find((x) => x.code === action.code)
      const listing = state.marketListings.find((l) => l.id === action.code)
      const stock = product?.stock ?? listing?.stock
      if (stock === undefined) return state
      const existing = state.cart.find((c) => c.code === action.code)
      const qty = Math.min(stock, (existing?.qty ?? 0) + (action.qty ?? 1))
      return { ...state, cart: [...state.cart.filter((c) => c.code !== action.code), { code: action.code, qty, selected: existing?.selected ?? true, sellerId: action.sellerId ?? existing?.sellerId }] }
    }

    case 'CART_SET': {
      const stock = state.products.find((p) => p.code === action.code)?.stock ?? state.marketListings.find((l) => l.id === action.code)?.stock ?? 0
      const existing = state.cart.find((c) => c.code === action.code)
      if (!existing && stock === 0) return state
      const qty = Math.max(0, Math.min(stock, action.qty))
      return { ...state, cart: qty === 0 ? state.cart.filter((c) => c.code !== action.code) : [...state.cart.filter((c) => c.code !== action.code), { code: action.code, qty, selected: existing?.selected ?? true, sellerId: existing?.sellerId }] }
    }

    case 'CART_REMOVE':
      return { ...state, cart: state.cart.filter((c) => c.code !== action.code) }

    case 'CART_CLEAR':
      return { ...state, cart: [] }

    case 'CART_TOGGLE':
      return { ...state, cart: state.cart.map((c) => (c.code === action.code ? { ...c, selected: !c.selected } : c)) }

    case 'CART_SELECT_ALL':
      return { ...state, cart: state.cart.map((c) => ({ ...c, selected: action.selected })) }

    case 'SAVE_FOR_LATER': {
      const line = state.cart.find((c) => c.code === action.code)
      if (!line) return state
      return { ...state, cart: state.cart.filter((c) => c.code !== action.code), savedForLater: [line, ...state.savedForLater.filter((c) => c.code !== action.code)] }
    }

    case 'MOVE_TO_CART': {
      const line = state.savedForLater.find((c) => c.code === action.code)
      if (!line) return state
      const existing = state.cart.find((c) => c.code === action.code)
      return { ...state, savedForLater: state.savedForLater.filter((c) => c.code !== action.code), cart: [...state.cart.filter((c) => c.code !== action.code), { code: action.code, qty: (existing?.qty ?? 0) + line.qty, selected: true, sellerId: line.sellerId }] }
    }

    case 'FAVORITE_TOGGLE':
      return { ...state, favorites: state.favorites.includes(action.code) ? state.favorites.filter((c) => c !== action.code) : [action.code, ...state.favorites] }

    case 'CLAIM_VOUCHER':
      return state.claimedVouchers.includes(action.code) ? state : { ...state, claimedVouchers: [action.code, ...state.claimedVouchers] }

    case 'RECORD_SEARCH': {
      const term = action.term.trim()
      if (!term) return state
      return { ...state, recentSearches: [term, ...state.recentSearches.filter((t) => t.toLowerCase() !== term.toLowerCase())].slice(0, 6) }
    }

    case 'VIEW_PRODUCT':
      return { ...state, recentlyViewed: [action.code, ...state.recentlyViewed.filter((c) => c !== action.code)].slice(0, 8) }

    case 'SET_CART_VOUCHER':
      return { ...state, cartVoucher: action.code }

    case 'APPROVE_LISTING': {
      const listing = state.marketListings.find((l) => l.id === action.listingId)
      if (!listing || listing.status !== 'Pending Approval') return state
      let s: DemoState = { ...state, marketListings: state.marketListings.map((l) => (l.id === listing.id ? { ...l, status: action.decision } : l)) }
      s = addSync(s, { source: 'ERP', target: 'Marketplace → Member Hub', event: `Listing ${action.decision} ${listing.id}`, records: 1 })
      s = writeAudit(s, { user: action.approver, module: 'Marketplace', reference: listing.id, previous: 'Pending Approval', next: action.decision, status: action.decision })
      return s
    }

    case 'POST_LISTING': {
      const merchant = state.merchants.find((m) => m.id === action.sellerId)
      if (!merchant || action.price <= 0 || !action.name.trim()) return state
      const listing: MarketListing = {
        id: `MKT-${2000 + state.marketListings.length + 1}`,
        sellerId: merchant.id,
        name: action.name.trim(),
        category: action.category,
        price: action.price,
        unit: action.unit,
        stock: Math.max(0, action.stock),
        description: action.description,
        postedAt: DEMO_NOW.slice(0, 10),
        status: 'Pending Approval',
      }
      let s: DemoState = { ...state, marketListings: [listing, ...state.marketListings] }
      s = addSync(s, { source: 'ERP', target: 'Marketplace → Member Hub', event: `Listing submitted ${listing.id} · ${merchant.name}`, records: 1, status: 'Pending' })
      s = writeAudit(s, { user: 'Marketplace Admin', module: 'Marketplace', reference: listing.id, previous: 'No listing', next: `${listing.name} · Pending Approval`, status: 'Submitted' })
      return s
    }

    case 'MERCHANT_STATUS': {
      const merchant = state.merchants.find((m) => m.id === action.merchantId)
      if (!merchant || merchant.status === action.status) return state
      let s: DemoState = { ...state, merchants: state.merchants.map((m) => (m.id === merchant.id ? { ...m, status: action.status } : m)) }
      s = addSync(s, { source: 'ERP', target: 'Marketplace → Member Hub', event: `Merchant ${action.status} ${merchant.id}`, records: 1 })
      s = writeAudit(s, { user: 'Marketplace Admin', module: 'Marketplace', reference: merchant.id, previous: merchant.status, next: action.status, status: action.status })
      return s
    }

    case 'ADD_MERCHANT': {
      const name = action.merchant.name.trim()
      if (!name || state.merchants.some((m) => m.name.toLowerCase() === name.toLowerCase())) return state
      const merchant: Merchant = {
        id: `MER-${String(state.merchants.length + 1).padStart(3, '0')}`,
        name,
        owner: action.merchant.owner,
        category: action.merchant.category,
        barangay: action.merchant.barangay,
        contact: action.merchant.contact,
        rating: action.merchant.rating ?? 4.5,
        joined: DEMO_NOW.slice(0, 10),
        status: 'Active',
      }
      let s: DemoState = { ...state, merchants: [merchant, ...state.merchants] }
      s = addSync(s, { source: 'ERP', target: 'Marketplace → Member Hub', event: `Merchant onboarded ${merchant.id} · ${merchant.name}`, records: 1 })
      s = writeAudit(s, { user: 'Marketplace Admin', module: 'Marketplace', reference: merchant.id, previous: 'No merchant', next: `${merchant.name} · Active`, status: 'Approved' })
      return s
    }

    case 'ADD_MARKET_CATEGORY': {
      const category = action.category.trim()
      if (!category || state.marketCategories.includes(category)) return state
      return { ...state, marketCategories: [...state.marketCategories, category] }
    }

    case 'REMOVE_MARKET_CATEGORY':
      return { ...state, marketCategories: state.marketCategories.filter((c) => c !== action.category) }

    case 'ADJUST_STOCK': {
      if (action.source === 'coop') {
        const p = state.products.find((x) => x.code === action.code)
        if (!p) return state
        const next = { ...p, stock: Math.max(0, p.stock + action.qty) }
        let s: DemoState = {
          ...state,
          products: state.products.map((x) => (x.code === p.code ? { ...next, status: productStatus(next) } : x)),
          movements: [{ id: `ADJ-${state.movements.length + 1}`, date: DEMO_NOW.slice(0, 10), code: p.code, name: p.name, type: 'Adjustment', qty: action.qty, reference: `ADJ-${action.reason}`, user: 'Inventory Officer' }, ...state.movements],
        }
        s = addSync(s, { source: 'ERP', target: 'Inventory → Accounting', event: `Stock adjustment ${p.code} ${action.qty > 0 ? '+' : ''}${action.qty}`, records: 1 })
        return writeAudit(s, { user: 'Inventory Officer', module: 'Inventory', reference: p.code, previous: `${p.stock} ${p.unit}`, next: `${next.stock} ${p.unit}`, status: 'Adjusted' })
      }
      const l = state.marketListings.find((x) => x.id === action.code)
      if (!l) return state
      const stock = Math.max(0, l.stock + action.qty)
      let s: DemoState = { ...state, marketListings: state.marketListings.map((x) => (x.id === l.id ? { ...x, stock, status: stock === 0 ? 'Out of Stock' : x.status === 'Out of Stock' ? 'Active' : x.status } : x)) }
      s = addSync(s, { source: 'ERP', target: 'Marketplace → Member Hub', event: `Listing stock ${l.id} ${action.qty > 0 ? '+' : ''}${action.qty}`, records: 1 })
      return writeAudit(s, { user: 'Marketplace Admin', module: 'Marketplace', reference: l.id, previous: `${l.stock}`, next: `${stock}`, status: 'Adjusted' })
    }

    case 'ADD_LOAN_PRODUCT': {
      const code = `LP-${String(state.loanProducts.length + 1).padStart(3, '0')}`
      const product: LoanProduct = { code, name: action.product.name, rate: action.product.rate, term: action.product.term, min: action.product.min, max: action.product.max, status: 'Active', count: 0, portfolio: 0 }
      let s: DemoState = { ...state, loanProducts: [product, ...state.loanProducts] }
      s = addSync(s, { source: 'ERP', target: 'Loan Management → Member Portal', event: `Loan product created ${product.name}`, records: 1 })
      return writeAudit(s, { user: 'Loan Officer', module: 'Loan Management', reference: code, previous: 'No product', next: `${product.name} · ${product.rate}%`, status: 'Approved' })
    }

    case 'UPDATE_LOAN_PRODUCT':
      return { ...state, loanProducts: state.loanProducts.map((p) => (p.code === action.code ? { ...p, ...action.patch } : p)) }

    case 'ADD_INSTALLMENT_ITEM': {
      const item: InstallmentItem = { ...action.item, id: `INS-${String(state.installmentItems.length + 1).padStart(3, '0')}`, status: action.item.stock > 0 ? 'Available' : 'Out of Stock' }
      let s: DemoState = { ...state, installmentItems: [item, ...state.installmentItems] }
      s = addSync(s, { source: 'ERP', target: 'Installment Financing → Member Portal', event: `Installment item added ${item.name}`, records: 1 })
      return writeAudit(s, { user: 'Loan Officer', module: 'Installment Financing', reference: item.id, previous: 'No item', next: `${item.name} · ${item.cashPrice}`, status: 'Approved' })
    }

    case 'UPDATE_INSTALLMENT_ITEM':
      return { ...state, installmentItems: state.installmentItems.map((i) => (i.id === action.id ? { ...i, ...action.patch } : i)) }

    case 'PLACE_ORDER': {
      const order = action.order
      let s: DemoState = { ...state, cart: [], onlineOrders: [order, ...state.onlineOrders] }
      s = addSync(s, { source: 'Member Portal', target: 'Consumer Store → Online Orders', event: `Online order ${order.ref} placed`, records: order.items.length })
      s = writeAudit(s, { user: order.memberName, module: 'Member Hub', reference: order.ref, previous: 'Cart', next: `${order.status} · ${order.total}`, status: 'Submitted' })
      return s
    }

    case 'ORDER_STATUS': {
      const order = state.onlineOrders.find((o) => o.id === action.orderId)
      if (!order || order.status === action.status) return state
      const timeline = [...order.timeline, { status: action.status, at: DEMO_NOW, by: action.by, note: action.note }]
      let s: DemoState = {
        ...state,
        onlineOrders: state.onlineOrders.map((o) => (o.id === order.id ? { ...o, status: action.status, timeline, paymentStatus: action.status === 'Accepted' && o.payment === 'Cooperative Account Credit' ? 'Approved' : o.paymentStatus } : o)),
      }
      if (action.status === 'Completed') {
        const products = state.products.map((p) => {
          const item = order.items.find((i) => !i.sellerId && i.code === p.code)
          if (!item) return p
          const next = { ...p, stock: Math.max(0, p.stock - item.qty) }
          return { ...next, status: productStatus(next) }
        })
        const marketListings = state.marketListings.map((l) => {
          const item = order.items.find((i) => i.sellerId && i.code === l.id)
          if (!item) return l
          const stock = Math.max(0, l.stock - item.qty)
          return { ...l, stock, status: stock === 0 ? ('Out of Stock' as const) : l.status === 'Out of Stock' ? ('Active' as const) : l.status }
        })
        const movements: StockMovement[] = order.items.map((i, idx) => ({ id: `${order.id}-C${idx + 1}`, date: DEMO_NOW.slice(0, 10), code: i.code, name: i.name, type: 'Sale', qty: -i.qty, reference: order.ref, user: action.by }))
        s = { ...s, products, marketListings, movements: [...movements, ...s.movements] }
      }
      s = addSync(s, { source: 'Consumer Store', target: 'ERP · Online Orders', event: `${order.ref} → ${action.status}`, records: 1 })
      s = writeAudit(s, { user: action.by, module: 'Online Orders', reference: order.ref, previous: order.status, next: action.status, status: 'Updated' })
      s = { ...s, notifications: [{ id: `NTF-${order.id}-${action.status}`, memberId: order.memberId, title: `Order ${action.status}`, body: `Your grocery order ${order.ref} is now ${action.status.toLowerCase()}.`, date: DEMO_NOW.slice(0, 10), read: false, type: 'Transaction' }, ...s.notifications] }
      return s
    }

    case 'CLEAR_ORDERS':
      return { ...state, onlineOrders: [] }

    case 'RESET':
      return seedState()

    default:
      return state
  }
}

/* --------------------- demo record tagging wrapper ----------------------- */

const MUTATING_ACTIONS = new Set<DemoAction['type']>([
  'POS_SALE', 'VOID_SALE', 'SUBMIT_LOAN', 'PAY_LOAN', 'SAVINGS_DEPOSIT', 'MEMBER_REQUEST', 'SUPPORT_TICKET',
  'ADD_MEMBER', 'UPDATE_MEMBER_STATUS', 'SHARE_CONTRIBUTION', 'SAVINGS_WITHDRAWAL', 'APPROVE_LOAN', 'DISBURSE_LOAN',
  'RECEIVE_PO', 'POST_PAYROLL', 'POST_DEPRECIATION', 'OPEN_SHIFT', 'CLOSE_SHIFT', 'CASH_MOVEMENT', 'UPDATE_APP',
  'RETRY_SYNC', 'UPDATE_SETTINGS', 'APPLY_INSTALLMENT', 'APPROVE_INSTALLMENT', 'RELEASE_INSTALLMENT', 'PAY_INSTALLMENT', 'PLACE_ORDER', 'ORDER_STATUS', 'APPROVE_LISTING', 'POST_LISTING', 'MERCHANT_STATUS', 'ADD_MERCHANT',
])

const ACTION_MODULE: Partial<Record<DemoAction['type'], string>> = {
  POS_SALE: 'Consumer Store / POS',
  VOID_SALE: 'Consumer Store / POS',
  SUBMIT_LOAN: 'Loan Management',
  APPROVE_LOAN: 'Loan Management',
  DISBURSE_LOAN: 'Loan Management',
  PAY_LOAN: 'Loan Management',
  SAVINGS_DEPOSIT: 'Savings & Deposits',
  SAVINGS_WITHDRAWAL: 'Savings & Deposits',
  SHARE_CONTRIBUTION: 'Share Capital',
  ADD_MEMBER: 'Membership',
  UPDATE_MEMBER_STATUS: 'Membership',
  MEMBER_REQUEST: 'Membership',
  SUPPORT_TICKET: 'Member Services',
  RECEIVE_PO: 'Procurement & Inventory',
  POST_PAYROLL: 'Human Resources',
  POST_DEPRECIATION: 'Fixed Assets',
  OPEN_SHIFT: 'Cash Management',
  CLOSE_SHIFT: 'Cash Management',
  CASH_MOVEMENT: 'Cash Management',
  UPDATE_APP: 'System Administration',
  RETRY_SYNC: 'System Administration',
  UPDATE_SETTINGS: 'System Administration',
  APPLY_INSTALLMENT: 'Installment Financing',
  APPROVE_INSTALLMENT: 'Installment Financing',
  RELEASE_INSTALLMENT: 'Installment Financing',
  PAY_INSTALLMENT: 'Installment Financing',
  PLACE_ORDER: 'Member Hub',
  ORDER_STATUS: 'Online Orders',
  APPROVE_LISTING: 'Marketplace',
  POST_LISTING: 'Marketplace',
  MERCHANT_STATUS: 'Marketplace',
  ADD_MERCHANT: 'Marketplace',
}

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  const next = baseReducer(state, action)
  if (next === state || !MUTATING_ACTIONS.has(action.type)) return next
  const session = next.demoSession
  const record: DemoRecordRef = {
    id: `DR-${String(session.records.length + 1).padStart(4, '0')}`,
    entity: action.type,
    module: ACTION_MODULE[action.type] ?? 'General',
    isDemoData: true,
    sessionId: session.id,
    createdBy: session.startedBy,
    createdAt: DEMO_NOW,
    resettable: true,
    dataOrigin: 'demo',
  }
  return { ...next, demoSession: { ...session, records: [record, ...session.records] }, lastActivityAt: DEMO_NOW }
}

/* ------------------------------- provider -------------------------------- */

const STORAGE_KEY = 'loft-coop-demo-v5'

const loadState = (storageKey: string): DemoState => {
  if (typeof window === 'undefined') return seedState()
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState
      if (parsed && Array.isArray(parsed.members) && parsed.members.length) return { ...seedState(), ...parsed }
    }
  } catch {
    // ignore malformed storage
  }
  return seedState()
}

const DemoCtx = createContext<{ state: DemoState; dispatch: React.Dispatch<DemoAction> } | null>(null)

export function DemoProvider({ children, initial, storageKey = STORAGE_KEY }: { children: ReactNode; initial?: Partial<DemoState>; storageKey?: string }) {
  const [state, dispatch] = useReducer(demoReducer, undefined, () => ({ ...loadState(storageKey), ...initial }))
  const toast = useToast()
  const stateRef = useRef(state)
  stateRef.current = state
  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state))
    } catch {
      // storage may be unavailable (private mode / file://)
    }
  }, [state, storageKey])

  // Shared inactivity monitor: the heartbeat lives in localStorage so one active
  // tab/window keeps the whole presentation session alive.
  useEffect(() => {
    if (typeof window === 'undefined') return
    const KEY = 'loft-demo-last-activity'
    const mark = () => {
      try {
        window.localStorage.setItem(KEY, String(Date.now()))
      } catch {
        // ignore
      }
    }
    mark()
    let lastMark = 0
    let warned = false
    const onActivity = () => {
      const now = Date.now()
      if (now - lastMark > 10_000) {
        lastMark = now
        mark()
        warned = false
      }
    }
    window.addEventListener('pointerdown', onActivity, { passive: true })
    window.addEventListener('keydown', onActivity)
    const timer = window.setInterval(() => {
      const auto = stateRef.current.autoCleanup
      if (!auto.enabled || auto.interval === 'manual') return
      let lastActivity = Date.now()
      try {
        lastActivity = Number(window.localStorage.getItem(KEY) ?? Date.now())
      } catch {
        // ignore
      }
      const remaining = AUTO_CLEANUP_MS[auto.interval] - (Date.now() - lastActivity)
      if (remaining <= 0) {
        dispatch({ type: 'AUTO_CLEANUP', now: Date.now(), lastActivity })
        mark()
        warned = false
        toast({ tone: 'warning', title: 'Demo environment auto-cleaned', message: 'The inactive demo session was restored to the baseline dataset.' })
      } else if (remaining <= 120_000 && !warned) {
        warned = true
        toast({ tone: 'warning', title: 'Auto-cleanup in 2 minutes', message: 'Interact with the demo to keep the current session.' })
      }
    }, 30_000)
    return () => {
      window.removeEventListener('pointerdown', onActivity)
      window.removeEventListener('keydown', onActivity)
      window.clearInterval(timer)
    }
  }, [toast])

  return <DemoCtx.Provider value={{ state, dispatch }}>{children}</DemoCtx.Provider>
}

export function useDemo() {
  const ctx = useContext(DemoCtx)
  if (!ctx) throw new Error('useDemo must be used inside DemoProvider')
  return ctx
}

/* ------------------------------ selectors -------------------------------- */

export const memberByNo = (state: DemoState, memberNo: string) => state.members.find((m) => m.memberNo === memberNo)
export const memberById = (state: DemoState, id: string | null) => (id ? state.members.find((m) => m.id === id) : undefined)

export const savingsFor = (state: DemoState, member: MemberRecord) => state.savings.filter((s) => s.member === member.name)
export const savingsTotal = (state: DemoState, member: MemberRecord) => {
  const accounts = savingsFor(state, member)
  return accounts.length ? accounts.reduce((s, a) => s + a.balance, 0) : member.savings
}

export const shareFor = (state: DemoState, member: MemberRecord) => state.shares.find((s) => s.member === member.name)
export const shareTotal = (state: DemoState, member: MemberRecord) => shareFor(state, member)?.paidUp ?? member.shareCapital

export const loansFor = (state: DemoState, member: MemberRecord) => state.loans.filter((l) => l.memberId === member.id)
export const outstandingLoans = (state: DemoState, member: MemberRecord) =>
  loansFor(state, member)
    .filter((l) => !['Submitted', 'Rejected', 'For Evaluation', 'In Review'].includes(l.status))
    .reduce((s, l) => s + l.balance, 0)

export const ledgerFor = (state: DemoState, member: MemberRecord) => state.ledger.filter((l) => l.memberId === member.id)
export const notificationsFor = (state: DemoState, member: MemberRecord) => state.notifications.filter((n) => n.memberId === member.id)
export const unreadCount = (state: DemoState, member: MemberRecord) => notificationsFor(state, member).filter((n) => !n.read).length
export const purchasesFor = (state: DemoState, member: MemberRecord) => state.posSales.filter((s) => s.memberId === member.id)

export const creditLimit = (state: DemoState, member: MemberRecord) => Math.max(20000, Math.round((shareTotal(state, member) * 0.2) / 100) * 100)
export const creditUsed = (state: DemoState, member: MemberRecord) => purchasesFor(state, member).filter((s) => s.payment === 'Member Credit' && s.status === 'Completed').reduce((s, p) => s + p.total, 0)

export const installmentAppsFor = (state: DemoState, member: MemberRecord) => state.installmentApps.filter((a) => a.memberId === member.id)
export const activeInstallmentBalance = (state: DemoState, member: MemberRecord) => installmentAppsFor(state, member).filter((a) => a.status === 'Active').reduce((s, a) => s + a.balance, 0)
export const installmentItem = (state: DemoState, id: string) => state.installmentItems.find((i) => i.id === id)

export type CartLineView = { code: string; qty: number; selected: boolean; sellerId?: string; market: boolean; sellerName: string | null; product: Product; lineTotal: number; memberTotal: number }

export const cartLines = (state: DemoState): CartLineView[] =>
  state.cart
    .map((c) => {
      const seller = c.sellerId ? state.merchants.find((m) => m.id === c.sellerId) : undefined
      if (c.sellerId) {
        const listing = state.marketListings.find((l) => l.id === c.code)
        if (!listing) return null
        const product: Product = { code: listing.id, name: listing.name, category: listing.category, warehouse: 'Local merchant', stock: listing.stock, reorder: 0, unit: listing.unit, cost: 0, price: listing.price, status: listing.stock > 0 ? 'In Stock' : 'Out of Stock' }
        return { ...c, market: true, sellerName: seller?.name ?? 'Local merchant', product, lineTotal: listing.price * c.qty, memberTotal: listing.price * c.qty }
      }
      const product = state.products.find((p) => p.code === c.code)
      if (!product) return null
      return { ...c, market: false, sellerName: null, product, lineTotal: product.price * c.qty, memberTotal: Math.round(product.price * (1 - state.settings.posDiscount / 100) * c.qty * 100) / 100 }
    })
    .filter((x): x is CartLineView => Boolean(x))
export const cartCount = (state: DemoState) => state.cart.reduce((s, c) => s + c.qty, 0)
export const ordersFor = (state: DemoState, member: MemberRecord) => state.onlineOrders.filter((o) => o.memberId === member.id)
export const reservedQty = (state: DemoState, code: string) =>
  state.onlineOrders
    .filter((o) => ['Accepted', 'Preparing', 'Ready for Pickup', 'Out for Delivery'].includes(o.status))
    .flatMap((o) => o.items)
    .filter((i) => i.code === code)
    .reduce((s, i) => s + i.qty, 0)
export const availableQty = (state: DemoState, code: string) => {
  const p = state.products.find((x) => x.code === code)
  return Math.max(0, (p?.stock ?? 0) - reservedQty(state, code))
}
