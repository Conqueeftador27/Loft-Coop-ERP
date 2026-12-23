import {
  BarChart3,
  BookOpenCheck,
  Boxes,
  Building2,
  ClipboardList,
  Coins,
  Gauge,
  HandCoins,
  Landmark,
  LayoutDashboard,
  Package,
  PiggyBank,
  ReceiptText,
  Scale,
  ScanLine,
  Settings2,
  ShieldCheck,
  Store,
  UserRound,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type SectionId = 'workspace' | 'operations' | 'finance' | 'administration' | 'system'
export type NavItem = { label: string; path: string; badge?: string; roles?: string[] }
export type NavGroup = { id: string; label: string; icon: LucideIcon; items: NavItem[]; roles: string[] }
export type NavSection = { id: SectionId; label: string; hint?: string }

export const NAV_SECTIONS: NavSection[] = [
  { id: 'workspace', label: 'My Workspace', hint: 'Your day at a glance' },
  { id: 'operations', label: 'Cooperative Operations', hint: 'Members, credit and the store' },
  { id: 'finance', label: 'Finance', hint: 'Accounting, collections and assets' },
  { id: 'administration', label: 'Administration', hint: 'People, governance and reports' },
  { id: 'system', label: 'System', hint: 'Access control and configuration' },
]

const ALL_ADMIN = ['super-admin', 'gm', 'accounting', 'loan-officer', 'cashier', 'membership', 'inventory', 'board']

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'workspace',
    label: 'My Workspace',
    icon: LayoutDashboard,
    roles: ALL_ADMIN,
    items: [
      { label: 'Dashboard', path: '/workspace' },
      { label: 'My Tasks', path: '/workspace/tasks' },
      { label: 'Pending Approvals', path: '/workspace/approvals' },
      { label: 'Notifications', path: '/workspace/notifications' },
      { label: 'Favorites', path: '/workspace/favorites' },
      { label: 'Recently Visited', path: '/workspace/recent' },
    ],
  },
  {
    id: 'dashboard',
    label: 'Dashboards',
    icon: Gauge,
    roles: ALL_ADMIN,
    items: [
      { label: 'Executive Overview', path: '/dashboard/executive' },
      { label: 'Financial Overview', path: '/dashboard/financial' },
      { label: 'Membership Overview', path: '/dashboard/membership' },
      { label: 'Loan Portfolio', path: '/dashboard/loans' },
      { label: 'Branch Performance', path: '/dashboard/branches' },
    ],
  },
  {
    id: 'membership',
    label: 'Membership Management',
    icon: Users,
    roles: ['super-admin', 'gm', 'membership', 'loan-officer', 'cashier'],
    items: [
      { label: 'Member Directory', path: '/membership/directory' },
      { label: 'Register New Member', path: '/membership/register', roles: ['super-admin', 'gm', 'membership'] },
      { label: 'Membership Applications', path: '/membership/applications', badge: '4' },
      { label: 'Member Categories', path: '/membership/categories' },
      { label: 'Member Status', path: '/membership/status' },
      { label: 'Member Documents', path: '/membership/documents', roles: ['super-admin', 'gm', 'membership'] },
      { label: 'Membership Certificates', path: '/membership/certificates' },
      { label: 'Beneficiaries', path: '/membership/beneficiaries' },
      { label: 'Member Transaction History', path: '/membership/transactions' },
    ],
  },
  {
    id: 'shares',
    label: 'Share Capital',
    icon: Coins,
    roles: ['super-admin', 'gm', 'accounting', 'membership'],
    items: [
      { label: 'Share Capital Overview', path: '/shares' },
      { label: 'Share Capital Accounts', path: '/shares/accounts' },
      { label: 'Share Subscriptions', path: '/shares/subscriptions' },
      { label: 'Capital Contributions', path: '/shares/contributions' },
      { label: 'Capital Build-Up', path: '/shares/build-up' },
      { label: 'Share Transfers', path: '/shares/transfers' },
      { label: 'Share Redemption', path: '/shares/redemption' },
      { label: 'Dividends', path: '/shares/dividends' },
      { label: 'Patronage Refunds', path: '/shares/patronage' },
    ],
  },
  {
    id: 'savings',
    label: 'Savings & Deposits',
    icon: PiggyBank,
    roles: ['super-admin', 'gm', 'accounting', 'cashier', 'membership'],
    items: [
      { label: 'Savings Overview', path: '/savings' },
      { label: 'Savings Accounts', path: '/savings/accounts' },
      { label: 'Regular Savings', path: '/savings/regular' },
      { label: 'Special Savings', path: '/savings/special' },
      { label: 'Time Deposits', path: '/savings/time-deposits' },
      { label: 'Deposit Transactions', path: '/savings/transactions' },
      { label: 'Withdrawal Requests', path: '/savings/withdrawals', badge: '2', roles: ['super-admin', 'gm', 'cashier', 'accounting'] },
      { label: 'Interest Computation', path: '/savings/interest' },
      { label: 'Dormant Accounts', path: '/savings/dormant' },
      { label: 'Savings Statements', path: '/savings/statements' },
    ],
  },
  {
    id: 'loans',
    label: 'Loan Management',
    icon: HandCoins,
    roles: ['super-admin', 'gm', 'loan-officer', 'accounting'],
    items: [
      { label: 'Loan Dashboard', path: '/loans' },
      { label: 'Loan Products', path: '/loans/products' },
      { label: 'Loan Applications', path: '/loans/applications', badge: '6' },
      { label: 'Installment Financing', path: '/loans/installments' },
      { label: 'Credit Investigation', path: '/loans/credit-investigation' },
      { label: 'Loan Evaluation', path: '/loans/evaluation' },
      { label: 'Approval Queue', path: '/loans/approvals', badge: '3', roles: ['super-admin', 'gm', 'loan-officer'] },
      { label: 'Loan Disbursement', path: '/loans/disbursement', roles: ['super-admin', 'gm', 'loan-officer', 'accounting'] },
      { label: 'Amortization Schedules', path: '/loans/amortization' },
      { label: 'Loan Payments', path: '/loans/payments' },
      { label: 'Loan Restructuring', path: '/loans/restructuring' },
      { label: 'Loan Renewal', path: '/loans/renewal' },
      { label: 'Past Due Accounts', path: '/loans/past-due' },
      { label: 'Delinquency Monitoring', path: '/loans/delinquency' },
      { label: 'Loan Aging', path: '/loans/aging' },
      { label: 'Loan Reports', path: '/loans/reports' },
    ],
  },
  {
    id: 'collections',
    label: 'Collection Management',
    icon: ReceiptText,
    roles: ['super-admin', 'gm', 'loan-officer', 'cashier'],
    items: [
      { label: 'Collection Dashboard', path: '/collections' },
      { label: 'Collection Schedules', path: '/collections/schedules' },
      { label: 'Daily Collections', path: '/collections/daily' },
      { label: 'Field Collectors', path: '/collections/collectors' },
      { label: 'Collection Remittances', path: '/collections/remittances' },
      { label: 'Collection Receipts', path: '/collections/receipts' },
      { label: 'Collector Performance', path: '/collections/performance' },
      { label: 'Collection Reports', path: '/collections/reports' },
    ],
  },
  {
    id: 'accounting',
    label: 'Accounting & Finance',
    icon: BookOpenCheck,
    roles: ['super-admin', 'gm', 'accounting'],
    items: [
      { label: 'Accounting Dashboard', path: '/accounting' },
      { label: 'Chart of Accounts', path: '/accounting/coa' },
      { label: 'General Ledger', path: '/accounting/ledger' },
      { label: 'Journal Entries', path: '/accounting/journal' },
      { label: 'Cash Receipts', path: '/accounting/receipts' },
      { label: 'Cash Disbursements', path: '/accounting/disbursements' },
      { label: 'Accounts Payable', path: '/accounting/payable' },
      { label: 'Accounts Receivable', path: '/accounting/receivable' },
      { label: 'Bank Accounts', path: '/accounting/banks' },
      { label: 'Bank Reconciliation', path: '/accounting/reconciliation' },
      { label: 'Budget Management', path: '/accounting/budget' },
      { label: 'Financial Period Closing', path: '/accounting/closing' },
    ],
  },
  {
    id: 'financial-statements',
    label: 'Financial Statements',
    icon: BarChart3,
    roles: ['super-admin', 'gm', 'accounting', 'board'],
    items: [
      { label: 'Trial Balance', path: '/accounting/trial-balance' },
      { label: 'Income Statement', path: '/accounting/income-statement' },
      { label: 'Balance Sheet', path: '/accounting/balance-sheet' },
      { label: 'Cash Flow Statement', path: '/accounting/cash-flow' },
    ],
  },
  {
    id: 'procurement',
    label: 'Procurement',
    icon: ClipboardList,
    roles: ['super-admin', 'gm', 'inventory', 'accounting'],
    items: [
      { label: 'Procurement Dashboard', path: '/procurement' },
      { label: 'Purchase Requisitions', path: '/procurement/requisitions' },
      { label: 'Supplier Directory', path: '/procurement/suppliers' },
      { label: 'Marketplace Merchants', path: '/procurement/marketplace' },
      { label: 'Supplier Accreditation', path: '/procurement/accreditation' },
      { label: 'Purchase Orders', path: '/procurement/orders', badge: '2' },
      { label: 'Receiving Reports', path: '/procurement/receiving' },
      { label: 'Purchase Returns', path: '/procurement/returns' },
      { label: 'Procurement Approvals', path: '/procurement/approvals' },
      { label: 'Supplier Payments', path: '/procurement/payments' },
    ],
  },
  {
    id: 'retail',
    label: 'Retail & POS',
    icon: Store,
    roles: ['super-admin', 'gm', 'cashier', 'inventory'],
    items: [
      { label: 'Open Store Application', path: '/consumer-store' },
      { label: 'POS Terminal', path: '/pos/terminal' },
      { label: 'Product Catalog', path: '/pos/products' },
      { label: 'Sales Transactions', path: '/pos/sales' },
      { label: 'Cashier Shifts', path: '/pos/shifts' },
      { label: 'Daily Sales', path: '/pos/daily' },
      { label: 'Sales Reports', path: '/pos/reports' },
    ],
  },
  {
    id: 'inventory',
    label: 'Inventory & Warehouse',
    icon: Package,
    roles: ['super-admin', 'gm', 'inventory'],
    items: [
      { label: 'Inventory Dashboard', path: '/inventory' },
      { label: 'Stock Tracker', path: '/inventory/stock-tracker' },
      { label: 'Product Catalog', path: '/inventory/products' },
      { label: 'Product Categories', path: '/inventory/categories' },
      { label: 'Warehouse Management', path: '/inventory/warehouses' },
      { label: 'Stock In', path: '/inventory/stock-in' },
      { label: 'Stock Out', path: '/inventory/stock-out' },
      { label: 'Stock Transfers', path: '/inventory/transfers' },
      { label: 'Stock Adjustments', path: '/inventory/adjustments' },
      { label: 'Physical Inventory', path: '/inventory/physical' },
      { label: 'Reorder Alerts', path: '/inventory/reorder', badge: '4' },
      { label: 'Batch & Expiration Tracking', path: '/inventory/batches' },
      { label: 'Inventory Valuation', path: '/inventory/valuation' },
      { label: 'Stock Movement History', path: '/inventory/movements' },
    ],
  },
  {
    id: 'hr',
    label: 'Human Resources',
    icon: UserRound,
    roles: ['super-admin', 'gm'],
    items: [
      { label: 'Employee Directory', path: '/hr/employees' },
      { label: 'Departments', path: '/hr/departments' },
      { label: 'Attendance', path: '/hr/attendance' },
      { label: 'Leave Management', path: '/hr/leave' },
      { label: 'Payroll', path: '/hr/payroll' },
      { label: 'Employee Loans', path: '/hr/employee-loans' },
      { label: 'Payslips', path: '/hr/payslips' },
      { label: 'HR Reports', path: '/hr/reports' },
    ],
  },
  {
    id: 'assets',
    label: 'Fixed Asset Management',
    icon: Building2,
    roles: ['super-admin', 'gm', 'accounting', 'inventory'],
    items: [
      { label: 'Asset Registry', path: '/assets' },
      { label: 'Asset Categories', path: '/assets/categories' },
      { label: 'Asset Assignment', path: '/assets/assignment' },
      { label: 'Depreciation', path: '/assets/depreciation' },
      { label: 'Asset Maintenance', path: '/assets/maintenance' },
      { label: 'Asset Disposal', path: '/assets/disposal' },
    ],
  },
  {
    id: 'governance',
    label: 'Governance & Compliance',
    icon: Scale,
    roles: ['super-admin', 'gm', 'board'],
    items: [
      { label: 'Board of Directors', path: '/governance/board' },
      { label: 'Committees', path: '/governance/committees' },
      { label: 'Board Meetings', path: '/governance/meetings' },
      { label: 'Meeting Minutes', path: '/governance/minutes' },
      { label: 'Board Resolutions', path: '/governance/resolutions' },
      { label: 'General Assembly', path: '/governance/assembly' },
      { label: 'Member Attendance', path: '/governance/attendance' },
      { label: 'Voting Records', path: '/governance/voting' },
      { label: 'Compliance Calendar', path: '/governance/compliance' },
      { label: 'Regulatory Documents', path: '/governance/regulatory' },
      { label: 'Audit Findings', path: '/governance/audit' },
      { label: 'Corrective Actions', path: '/governance/corrective' },
    ],
  },
  {
    id: 'reports',
    label: 'Reports & Analytics',
    icon: BarChart3,
    roles: ['super-admin', 'gm', 'accounting', 'board', 'loan-officer'],
    items: [
      { label: 'Executive Reports', path: '/reports' },
      { label: 'Membership Analytics', path: '/reports/membership' },
      { label: 'Capital Reports', path: '/reports/capital' },
      { label: 'Savings Reports', path: '/reports/savings' },
      { label: 'Loan Portfolio Analytics', path: '/reports/loans' },
      { label: 'Collection Efficiency', path: '/reports/collections' },
      { label: 'Delinquency Analysis', path: '/reports/delinquency' },
      { label: 'Financial Reports', path: '/reports/financial' },
      { label: 'Inventory Reports', path: '/reports/inventory' },
      { label: 'Sales Reports', path: '/reports/sales' },
      { label: 'Branch Performance', path: '/reports/branches' },
      { label: 'Audit Reports', path: '/reports/audit' },
    ],
  },
  {
    id: 'admin-users',
    label: 'User & Access',
    icon: ShieldCheck,
    roles: ['super-admin'],
    items: [
      { label: 'User Accounts', path: '/admin/users' },
      { label: 'Roles & Permissions', path: '/admin/roles' },
      { label: 'Audit Logs', path: '/admin/audit' },
    ],
  },
  {
    id: 'admin-system',
    label: 'System Configuration',
    icon: Settings2,
    roles: ['super-admin'],
    items: [
      { label: 'Connected Applications', path: '/admin/connected-apps' },
      { label: 'Integration Monitor', path: '/admin/integration-monitor' },
      { label: 'Branch Management', path: '/admin/branches' },
      { label: 'Department Management', path: '/admin/departments' },
      { label: 'Approval Workflows', path: '/admin/workflows' },
      { label: 'System Settings', path: '/admin/settings' },
      { label: 'Notification Settings', path: '/admin/notifications' },
      { label: 'Backup & Restore', path: '/admin/backup' },
      { label: 'Demo Environment', path: '/admin/demo' },
    ],
  },
]

/* ------------------------- sections & role visibility ---------------------- */

const GROUP_SECTION: Record<string, SectionId> = {
  workspace: 'workspace',
  dashboard: 'workspace',
  membership: 'operations',
  loans: 'operations',
  savings: 'operations',
  shares: 'operations',
  retail: 'operations',
  inventory: 'operations',
  procurement: 'operations',
  accounting: 'finance',
  'financial-statements': 'finance',
  collections: 'finance',
  assets: 'finance',
  hr: 'administration',
  governance: 'administration',
  reports: 'administration',
  'admin-users': 'system',
  'admin-system': 'system',
}

export const sectionOf = (groupId: string): NavSection => NAV_SECTIONS.find((s) => s.id === (GROUP_SECTION[groupId] ?? 'operations'))!

export const itemRoles = (item: NavItem, group: NavGroup): string[] => item.roles ?? group.roles

export const canAccessItem = (roleId: string, item: NavItem, group: NavGroup) => itemRoles(item, group).includes(roleId)

/** Union of modules for one or more roles, without duplicate items. */
export const groupsForRoles = (roleIds: string[]): NavGroup[] =>
  NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => roleIds.some((r) => itemRoles(item, group).includes(r))),
  })).filter((group) => group.items.length > 0)

export const accessibleItems = (roleIds: string[]) =>
  groupsForRoles(roleIds).flatMap((group) => group.items.map((item) => ({ item, group, section: sectionOf(group.id) })))

export const findNavItem = (path: string) => {
  for (const group of NAV_GROUPS) {
    const item = group.items.find((i) => i.path === path)
    if (item) return { group, item, section: sectionOf(group.id) }
  }
  return null
}

export const canAccessGroup = (roleId: string, group: NavGroup) => group.roles.includes(roleId)

export const visibleGroups = (roleId: string) => groupsForRoles([roleId])

export const HOME_BY_ROLE: Record<string, string> = {
  'super-admin': '/workspace',
  gm: '/workspace',
  accounting: '/accounting',
  'loan-officer': '/workspace',
  cashier: '/workspace',
  membership: '/workspace',
  inventory: '/workspace',
  board: '/workspace',
  member: '/member-portal',
}

export const ERP_ICON = Gauge
export const ADMIN_ICON = ShieldCheck
export const BRAND_ICON = Landmark
export const SCAN_ICON = ScanLine
export const BOXES_ICON = Boxes
