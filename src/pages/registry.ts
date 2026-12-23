import type { PageConfig } from '../components/ModulePage'
import { ACCOUNTING_PAGES } from './accounting'
import { ADMIN_PAGES } from './admin'
import { ASSETS_PAGES } from './assets'
import { COLLECTIONS_PAGES } from './collections'
import { GOVERNANCE_PAGES } from './governance'
import { HR_PAGES } from './hr'
import { INVENTORY_PAGES } from './inventory'
import { LOAN_PAGES } from './loans'
import { MEMBERSHIP_PAGES } from './membership'
import { POS_PAGES } from './pos'
import { PROCUREMENT_PAGES } from './procurement'
import { REPORTS_PAGES } from './reports'
import { SAVINGS_PAGES } from './savings'
import { SHARES_PAGES } from './shares'

export const MODULE_PAGES: PageConfig[] = [
  ...MEMBERSHIP_PAGES.filter((p) => p.path !== '/membership/transactions' && p.path !== '/membership/applications'),
  ...SHARES_PAGES.filter((p) => !['/shares', '/shares/accounts', '/shares/contributions'].includes(p.path)),
  ...SAVINGS_PAGES.filter((p) => !['/savings', '/savings/accounts', '/savings/transactions', '/savings/withdrawals'].includes(p.path)),
  ...LOAN_PAGES.filter((p) => p.path !== '/loans/applications' && p.path !== '/loans/payments' && p.path !== '/loans/products'),
  ...COLLECTIONS_PAGES,
  ...ACCOUNTING_PAGES.filter((p) => p.path !== '/accounting/journal'),
  ...PROCUREMENT_PAGES,
  ...INVENTORY_PAGES,
  ...POS_PAGES,
  ...HR_PAGES,
  ...ASSETS_PAGES,
  ...GOVERNANCE_PAGES,
  ...REPORTS_PAGES,
  ...ADMIN_PAGES.filter((p) => p.path !== '/admin/demo'),
]

// Custom (non-config) screens are routed explicitly in App.tsx.
export const CUSTOM_PATHS = [
  '/dashboard/executive', '/dashboard/financial', '/dashboard/membership', '/dashboard/loans', '/dashboard/branches',
  '/membership/members/:id', '/loans/applications/:id', '/loans/approvals', '/pos/terminal', '/admin/roles',
  '/portal', '/portal/profile', '/portal/share-capital', '/portal/savings', '/portal/loans', '/portal/amortization',
  '/portal/transactions', '/portal/loan-application', '/portal/payments', '/portal/statements', '/portal/announcements', '/portal/service-requests',
]

const duplicates = MODULE_PAGES.map((p) => p.path).filter((path, i, all) => all.indexOf(path) !== i)
if (duplicates.length > 0 && import.meta.env.DEV) {
  console.warn('Duplicate module page paths:', duplicates)
}
