// Centralized demo data layer shared by the three LOFT COOP applications.
// In production these would be API calls to one backend; here a reducer + localStorage
// simulate the shared database so changes made in one application appear in the others.

import type { ReactNode } from 'react'
import { createContext, useContext, useEffect, useReducer } from 'react'
import { LOANS, MEMBERS, PRODUCTS, SAVINGS, SHARE_ACCOUNTS } from '../data/demo'
import type { Loan, Member, Product, SavingsAccount } from '../data/demo'

export const DEMO_NOW = '2025-12-19T10:42:00'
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

export type SyncLog = { id: string; timestamp: string; source: 'Member Portal' | 'Consumer Store' | 'ERP'; target: string; event: string; records: number; status: 'Success' | 'Failed' | 'Pending'; message?: string }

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
  | { type: 'READ_NOTIFICATION'; id: string }
  | { type: 'READ_ALL_NOTIFICATIONS'; memberId: string }
  | { type: 'OPEN_SHIFT'; shift: CashShift }
  | { type: 'CLOSE_SHIFT'; shiftId: string; counted: number }
  | { type: 'CASH_MOVEMENT'; kind: 'in' | 'out'; amount: number; note: string }
  | { type: 'UPDATE_APP'; id: ConnectedApp['id']; patch: Partial<ConnectedApp> }
  | { type: 'RETRY_SYNC'; logId: string }
  | { type: 'UPDATE_SETTINGS'; patch: Partial<DemoSettings> }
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
  }
}

/* --------------------------------- reducer --------------------------------- */

const productStatus = (p: Product) => (p.stock === 0 ? 'Out of Stock' : p.stock <= p.reorder ? 'Low Stock' : 'In Stock')

const logId = (state: DemoState) => `SYN-${String(state.syncLogs.length + 1).padStart(4, '0')}`

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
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
      return {
        ...state,
        products,
        posSales: [sale, ...state.posSales],
        movements: [...movements, ...state.movements],
        syncLogs: [sync, ...state.syncLogs],
        notifications: notification ? [notification, ...state.notifications] : state.notifications,
        ledger: entry ? [entry, ...state.ledger] : state.ledger,
        cashDrawer: sale.payment === 'Cash' ? { ...state.cashDrawer, in: state.cashDrawer.in + sale.total } : state.cashDrawer,
      }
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
      return {
        ...state,
        products,
        posSales: state.posSales.map((s) => (s.id === sale.id ? { ...s, status: 'Voided' } : s)),
        movements: [...movements, ...state.movements],
        syncLogs: [sync, ...state.syncLogs],
        cashDrawer: sale.payment === 'Cash' ? { ...state.cashDrawer, in: Math.max(0, state.cashDrawer.in - sale.total) } : state.cashDrawer,
      }
    }

    case 'SUBMIT_LOAN': {
      const sync: SyncLog = { id: logId(state), timestamp: DEMO_NOW, source: 'Member Portal', target: 'ERP · Loan Applications', event: `Loan application ${action.loan.id}`, records: 1, status: 'Success' }
      const notification: MemberNotification = { id: `NTF-LN-${action.loan.id}`, memberId: action.memberId, title: 'Loan application received', body: `Application ${action.loan.id} for ${new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(action.loan.principal)} is now under credit investigation.`, date: DEMO_NOW.slice(0, 10), read: false, type: 'Loan' }
      const entry: LedgerEntry = { id: `LED-${action.loan.id}`, memberId: action.memberId, date: DEMO_NOW.slice(0, 10), type: 'Loan Proceeds', description: 'Loan application submitted (no proceeds yet)', ref: action.loan.id, amount: 0, source: 'Member Portal' }
      return { ...state, loans: [action.loan, ...state.loans], syncLogs: [sync, ...state.syncLogs], notifications: [notification, ...state.notifications], ledger: [entry, ...state.ledger] }
    }

    case 'PAY_LOAN': {
      const loan = state.loans.find((l) => l.id === action.loanId)
      if (!loan) return state
      const newBalance = Math.max(0, loan.balance - action.amount)
      const loans = state.loans.map((l) => (l.id === loan.id ? { ...l, balance: newBalance, status: newBalance === 0 ? 'Fully Paid' : l.status } : l))
      const savings = action.sourceAccountId ? state.savings.map((s) => (s.id === action.sourceAccountId ? { ...s, balance: Math.max(0, s.balance - action.amount) } : s)) : state.savings
      const sync: SyncLog = { id: logId(state), timestamp: DEMO_NOW, source: 'Member Portal', target: 'ERP · Payments', event: `Loan payment ${action.orNo}`, records: 1, status: 'Success' }
      const notification: MemberNotification = { id: `NTF-PAY-${action.orNo}`, memberId: action.memberId, title: 'Payment posted', body: `We received ${new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(action.amount)} for loan ${loan.id}. New balance: ${new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(newBalance)}.`, date: DEMO_NOW.slice(0, 10), read: false, type: 'Payment' }
      const entry: LedgerEntry = { id: `LED-${action.orNo}`, memberId: action.memberId, date: DEMO_NOW.slice(0, 10), type: 'Loan Payment', description: `Loan payment – ${loan.product}`, ref: action.orNo, amount: -action.amount, method: action.method, source: 'Member Portal' }
      return { ...state, loans, savings, syncLogs: [sync, ...state.syncLogs], notifications: [notification, ...state.notifications], ledger: [entry, ...state.ledger], cashDrawer: action.sourceAccountId ? state.cashDrawer : { ...state.cashDrawer, in: state.cashDrawer.in + action.amount } }
    }

    case 'SAVINGS_DEPOSIT': {
      const sync: SyncLog = { id: logId(state), timestamp: DEMO_NOW, source: 'Member Portal', target: 'ERP · Savings', event: `Savings deposit ${action.orNo}`, records: 1, status: 'Success' }
      const entry: LedgerEntry = { id: `LED-${action.orNo}`, memberId: action.memberId, date: DEMO_NOW.slice(0, 10), type: 'Savings Deposit', description: 'Savings deposit via Member Portal', ref: action.orNo, amount: action.amount, method: action.method, source: 'Member Portal' }
      const notification: MemberNotification = { id: `NTF-DEP-${action.orNo}`, memberId: action.memberId, title: 'Deposit received', body: `Your deposit of ${new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(action.amount)} was posted to your savings account.`, date: DEMO_NOW.slice(0, 10), read: false, type: 'Payment' }
      return {
        ...state,
        savings: state.savings.map((s) => (s.id === action.accountId ? { ...s, balance: s.balance + action.amount } : s)),
        ledger: [entry, ...state.ledger],
        syncLogs: [sync, ...state.syncLogs],
        notifications: [notification, ...state.notifications],
      }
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

    case 'RESET':
      return seedState()

    default:
      return state
  }
}

/* ------------------------------- provider -------------------------------- */

const STORAGE_KEY = 'loft-coop-demo-v4'

const loadState = (): DemoState => {
  if (typeof window === 'undefined') return seedState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState
      if (parsed && Array.isArray(parsed.members) && parsed.members.length) return parsed
    }
  } catch {
    // ignore malformed storage
  }
  return seedState()
}

const DemoCtx = createContext<{ state: DemoState; dispatch: React.Dispatch<DemoAction> } | null>(null)

export function DemoProvider({ children, initial }: { children: ReactNode; initial?: Partial<DemoState> }) {
  const [state, dispatch] = useReducer(demoReducer, initial, (init) => ({ ...loadState(), ...init }))
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // storage may be unavailable (private mode / file://)
    }
  }, [state])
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
