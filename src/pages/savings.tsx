import type { PageConfig } from '../components/ModulePage'
import { MEMBERS, MONTHLY_SERIES, SAVINGS } from '../data/demo'
import { branchFilter, col, kpi, moneyCol, numCol, page, report, statusFilter, table, textCol } from './helpers'

/* --------------------------------- Shared --------------------------------- */

const BRANCH_OPTIONS = ['Main Office', 'Branch 2 – Bauang', 'Branch 3 – Agoo']
const MEMBER_OPTIONS = MEMBERS.map((m) => m.name)

/* Additional sample accounts keep every member's total in step with the shared demo dataset. */
const EXTRA_SAVINGS = [
  { id: 'SA-0261-001', member: 'Ricardo S. Agustin', type: 'Regular Savings', balance: 48_200, rate: 2.5, branch: 'Branch 3 – Agoo', status: 'Active', opened: '2018-09-17' },
  { id: 'SA-0719-003', member: 'Benjamin L. Dinglasan', type: 'Regular Savings', balance: 9_450, rate: 2.5, branch: 'Main Office', status: 'Dormant', opened: '2022-11-19' },
  { id: 'SA-0912-001', member: 'Mark Anthony V. Soriano', type: 'Regular Savings', balance: 3_500, rate: 2.5, branch: 'Main Office', status: 'Active', opened: '2024-10-12' },
]

const ALL_SAVINGS = [...SAVINGS, ...EXTRA_SAVINGS]

const SPECIAL_ACCOUNTS = [
  { id: 'SA-0114-008', member: 'Juan P. Santos', purpose: 'Emergency Fund', balance: 50_000, rate: 4, branch: 'Main Office', status: 'Active', opened: '2022-02-10' },
  { id: 'SA-0531-005', member: 'Cristina M. Villanueva', purpose: 'Educational Plan', balance: 34_000, rate: 4, branch: 'Main Office', status: 'Active', opened: '2023-08-11' },
  { id: 'SA-0001-021', member: 'Maria Elena B. Dela Cruz', purpose: 'Christmas Savings', balance: 45_000, rate: 4, branch: 'Main Office', status: 'Active', opened: '2023-05-18' },
  { id: 'SA-0207-004', member: 'Ana Marie C. Rosario', purpose: 'Travel Fund', balance: 28_500, rate: 4, branch: 'Branch 2 – Bauang', status: 'Active', opened: '2024-01-22' },
  { id: 'SA-0821-004', member: 'Teresita Q. Abad', purpose: 'Emergency Fund', balance: 22_000, rate: 4, branch: 'Branch 3 – Agoo', status: 'Active', opened: '2024-08-09' },
  { id: 'SA-0644-005', member: 'Rowena A. Marquez', purpose: 'Educational Plan', balance: 18_000, rate: 4, branch: 'Branch 2 – Bauang', status: 'Active', opened: '2025-02-14' },
  { id: 'SA-0412-007', member: 'Emmanuel D. Padilla', purpose: 'Christmas Savings', balance: 15_000, rate: 4, branch: 'Branch 2 – Bauang', status: 'Dormant', opened: '2025-06-30' },
  { id: 'SA-0388-004', member: 'Lourdes T. Bacani', purpose: 'Travel Fund', balance: 60_000, rate: 4, branch: 'Main Office', status: 'Active', opened: '2024-11-05' },
]

const TIME_DEPOSITS = [
  { id: 'TD-2025-0118', member: 'Maria Elena B. Dela Cruz', principal: 150_000, rate: 6.5, term: 180, placed: '2025-08-15', maturity: '2026-02-11', rollover: 'Automatic', branch: 'Main Office', status: 'Active' },
  { id: 'TD-2025-0119', member: 'Lourdes T. Bacani', principal: 341_800, rate: 6.75, term: 360, placed: '2025-03-15', maturity: '2026-03-10', rollover: 'Automatic', branch: 'Main Office', status: 'Active' },
  { id: 'TD-2025-0120', member: 'Juan P. Santos', principal: 300_000, rate: 6.25, term: 180, placed: '2025-09-01', maturity: '2026-02-28', rollover: 'Manual', branch: 'Main Office', status: 'Active' },
  { id: 'TD-2025-0121', member: 'Ana Marie C. Rosario', principal: 200_000, rate: 6.25, term: 90, placed: '2025-10-10', maturity: '2026-01-08', rollover: 'Automatic', branch: 'Branch 2 – Bauang', status: 'Active' },
  { id: 'TD-2025-0122', member: 'Teresita Q. Abad', principal: 120_000, rate: 6.0, term: 90, placed: '2025-11-03', maturity: '2026-02-01', rollover: 'Manual', branch: 'Branch 3 – Agoo', status: 'Active' },
  { id: 'TD-2025-0123', member: 'Emmanuel D. Padilla', principal: 85_000, rate: 6.0, term: 180, placed: '2025-11-20', maturity: '2026-05-19', rollover: 'No rollover', branch: 'Branch 2 – Bauang', status: 'Pending' },
  { id: 'TD-2025-0124', member: 'Cristina M. Villanueva', principal: 60_000, rate: 5.75, term: 90, placed: '2025-05-05', maturity: '2025-08-03', rollover: 'No rollover', branch: 'Main Office', status: 'Closed' },
  { id: 'TD-2025-0125', member: 'Rowena A. Marquez', principal: 75_000, rate: 6.25, term: 180, placed: '2025-12-01', maturity: '2026-05-30', rollover: 'Automatic', branch: 'Branch 2 – Bauang', status: 'Active' },
]

const DEPOSIT_TXNS = [
  { id: 'OR-448200', date: '2025-12-05', member: 'Juan P. Santos', account: 'SA-0114-007', mode: 'Cash', amount: 15_000, branch: 'Main Office', teller: 'Marlon T. Cabrera', status: 'Posted' },
  { id: 'OR-448198', date: '2025-12-05', member: 'Rowena A. Marquez', account: 'SA-0644-002', mode: 'Time Deposit Placement', amount: 50_000, branch: 'Branch 2 – Bauang', teller: 'Dennis M. Olario', status: 'Posted' },
  { id: 'OR-448196', date: '2025-12-04', member: 'Lourdes T. Bacani', account: 'SA-0388-002', mode: 'Check', amount: 12_000, branch: 'Main Office', teller: 'Marlon T. Cabrera', status: 'Posted' },
  { id: 'OR-448193', date: '2025-12-04', member: 'Teresita Q. Abad', account: 'SA-0821-001', mode: 'Cash', amount: 8_000, branch: 'Branch 3 – Agoo', teller: 'Marilou S. Fontanilla', status: 'Posted' },
  { id: 'OR-448190', date: '2025-12-03', member: 'Cristina M. Villanueva', account: 'SA-0531-004', mode: 'GCash', amount: 2_500, branch: 'Main Office', teller: 'Marlon T. Cabrera', status: 'Posted' },
  { id: 'OR-448188', date: '2025-12-03', member: 'Emmanuel D. Padilla', account: 'SA-0412-006', mode: 'Cash', amount: 5_000, branch: 'Branch 2 – Bauang', teller: 'Paolo J. Reyes', status: 'Posted' },
  { id: 'OR-448185', date: '2025-12-02', member: 'Maria Elena B. Dela Cruz', account: 'SA-0001-018', mode: 'Cash', amount: 20_000, branch: 'Main Office', teller: 'Marlon T. Cabrera', status: 'Posted' },
  { id: 'OR-448182', date: '2025-12-02', member: 'Mark Anthony V. Soriano', account: 'SA-0912-001', mode: 'Cash', amount: 1_500, branch: 'Main Office', teller: 'Kevin A. Mercado', status: 'Pending' },
]

const WITHDRAWALS = [
  { id: 'WD-2025-0311', requested: '2025-12-04', member: 'Lourdes T. Bacani', account: 'SA-0388-002', amount: 45_000, reason: 'Emergency use', branch: 'Main Office', approver: 'Marlon T. Cabrera', status: 'Pending' },
  { id: 'WD-2025-0310', requested: '2025-12-04', member: 'Florante G. Estrada', account: 'SA-0588-009', amount: 5_000, reason: 'Dormant reactivation', branch: 'Branch 3 – Agoo', approver: 'Jocelyn R. Fernandez', status: 'For Approval' },
  { id: 'WD-2025-0309', requested: '2025-12-03', member: 'Juan P. Santos', account: 'SA-0114-007', amount: 16_000, reason: 'Business capital', branch: 'Main Office', approver: 'Rebecca V. Tolentino', status: 'Approved' },
  { id: 'WD-2025-0308', requested: '2025-12-02', member: 'Teresita Q. Abad', account: 'SA-0821-001', amount: 12_000, reason: 'School expenses', branch: 'Branch 3 – Agoo', approver: 'Rebecca V. Tolentino', status: 'Posted' },
  { id: 'WD-2025-0307', requested: '2025-12-02', member: 'Ana Marie C. Rosario', account: 'SA-0207-003', amount: 8_500, reason: 'Medical expenses', branch: 'Branch 2 – Bauang', approver: 'Dennis M. Olario', status: 'Posted' },
  { id: 'WD-2025-0306', requested: '2025-12-01', member: 'Emmanuel D. Padilla', account: 'SA-0412-006', amount: 10_000, reason: 'House repair', branch: 'Branch 2 – Bauang', approver: 'Dennis M. Olario', status: 'Closed' },
  { id: 'WD-2025-0305', requested: '2025-11-29', member: 'Cristina M. Villanueva', account: 'SA-0531-004', amount: 6_500, reason: 'Store restocking', branch: 'Main Office', approver: 'Marlon T. Cabrera', status: 'Closed' },
]

const INTEREST_ROWS = [
  { id: 'SA-0001-018', member: 'Maria Elena B. Dela Cruz', type: 'Savings', avgBalance: 112_400, rate: 2.5, days: 30, gross: 231.04, tax: 46.21, net: 184.83, status: 'Posted' },
  { id: 'TD-2025-0118', member: 'Maria Elena B. Dela Cruz', type: 'Time Deposit', avgBalance: 150_000, rate: 6.5, days: 30, gross: 801.37, tax: 160.27, net: 641.1, status: 'Posted' },
  { id: 'SA-0114-007', member: 'Juan P. Santos', type: 'Savings', avgBalance: 138_750, rate: 2.5, days: 30, gross: 285.1, tax: 57.02, net: 228.08, status: 'Posted' },
  { id: 'SA-0207-003', member: 'Ana Marie C. Rosario', type: 'Savings', avgBalance: 154_300, rate: 2.5, days: 30, gross: 317.06, tax: 63.41, net: 253.65, status: 'Posted' },
  { id: 'TD-2025-0119', member: 'Lourdes T. Bacani', type: 'Time Deposit', avgBalance: 341_800, rate: 6.75, days: 30, gross: 1_896.29, tax: 379.26, net: 1_517.03, status: 'Pending' },
  { id: 'SA-0114-008', member: 'Juan P. Santos', type: 'Savings', avgBalance: 50_000, rate: 4, days: 30, gross: 164.38, tax: 32.88, net: 131.5, status: 'Posted' },
  { id: 'SA-0531-005', member: 'Cristina M. Villanueva', type: 'Savings', avgBalance: 34_000, rate: 4, days: 30, gross: 111.78, tax: 22.36, net: 89.42, status: 'Posted' },
  { id: 'SA-0821-001', member: 'Teresita Q. Abad', type: 'Savings', avgBalance: 88_900, rate: 2.5, days: 30, gross: 182.67, tax: 36.53, net: 146.14, status: 'Pending' },
]

const DORMANT_ACCOUNTS = [
  { id: 'SA-0588-009', member: 'Florante G. Estrada', balance: 12_800, lastTxn: '2025-06-14', dormancy: '6–12 months', branch: 'Branch 3 – Agoo', status: 'Dormant' },
  { id: 'SA-0719-003', member: 'Benjamin L. Dinglasan', balance: 9_450, lastTxn: '2024-11-19', dormancy: '1–2 years', branch: 'Main Office', status: 'Dormant' },
  { id: 'SA-0388-005', member: 'Lourdes T. Bacani', balance: 18_400, lastTxn: '2024-02-27', dormancy: '1–2 years', branch: 'Main Office', status: 'Dormant' },
  { id: 'SA-0644-006', member: 'Rowena A. Marquez', balance: 2_300, lastTxn: '2024-05-11', dormancy: '1–2 years', branch: 'Branch 2 – Bauang', status: 'Dormant' },
  { id: 'SA-0821-005', member: 'Teresita Q. Abad', balance: 1_750, lastTxn: '2023-12-19', dormancy: '2–5 years', branch: 'Branch 3 – Agoo', status: 'Dormant' },
  { id: 'SA-0412-008', member: 'Emmanuel D. Padilla', balance: 3_100, lastTxn: '2023-11-05', dormancy: '2–5 years', branch: 'Branch 2 – Bauang', status: 'Closed' },
  { id: 'SA-0912-002', member: 'Mark Anthony V. Soriano', balance: 800, lastTxn: '2024-12-30', dormancy: '6–12 months', branch: 'Main Office', status: 'Pending' },
  { id: 'SA-0261-002', member: 'Ricardo S. Agustin', balance: 4_200, lastTxn: '2024-08-02', dormancy: '1–2 years', branch: 'Branch 3 – Agoo', status: 'Dormant' },
]

const STATEMENT_REQUESTS = [
  { id: 'ST-2025-1204', member: 'Maria Elena B. Dela Cruz', account: 'SA-0001-018', period: 'November 2025', requested: '2025-12-01', channel: 'Printed', status: 'Posted' },
  { id: 'ST-2025-1203', member: 'Juan P. Santos', account: 'SA-0114-007', period: 'November 2025', requested: '2025-12-01', channel: 'Email (PDF)', status: 'Posted' },
  { id: 'ST-2025-1202', member: 'Lourdes T. Bacani', account: 'SA-0388-002', period: 'November 2025', requested: '2025-11-30', channel: 'Email (PDF)', status: 'Posted' },
  { id: 'ST-2025-1201', member: 'Teresita Q. Abad', account: 'SA-0821-001', period: 'November 2025', requested: '2025-11-30', channel: 'Printed', status: 'Closed' },
  { id: 'ST-2025-1200', member: 'Ana Marie C. Rosario', account: 'SA-0207-003', period: 'October 2025', requested: '2025-11-28', channel: 'Email (PDF)', status: 'Closed' },
  { id: 'ST-2025-1199', member: 'Mark Anthony V. Soriano', account: 'SA-0912-001', period: 'November 2025', requested: '2025-11-28', channel: 'Member portal', status: 'Pending' },
]

/* ------------------------------- Page configs ------------------------------ */

export const SAVINGS_PAGES: PageConfig[] = [
  page('Savings & Deposits', '/savings', 'Savings Overview', 'Consolidated deposit position across savings products and time deposits, with interest, dormancy and withdrawal monitoring.', {
    kpis: [
      kpi('Total savings deposits', '₱18.50M', '+2.4% vs Nov', 'COA 2000 · Dec 2025', 'positive', 'up'),
      kpi('Time deposits', '₱4.20M', '+₱180,000', '86 certificates · COA 2100', 'default', 'up'),
      kpi('Active accounts', '2,314', '+38 this month', 'Across 3 branches', 'positive', 'up'),
      kpi('Interest expense YTD', '₱620,000', '2.7% of deposits', 'Accrued and paid', 'warning', 'flat'),
      kpi('Pending withdrawals', '2', '₱50,000 total', '1 awaiting approval', 'warning', 'flat'),
    ],
    charts: [
      {
        type: 'area',
        title: 'Savings deposits trend',
        subtitle: 'Month-end deposit balance, 2025',
        data: MONTHLY_SERIES.map((m) => ({ month: m.month, savings: Math.round(m.savings * 1_000_000) })),
        xKey: 'month',
        series: [{ key: 'savings', label: 'Total deposits' }],
        currency: true,
      },
      {
        type: 'donut',
        title: 'Deposit mix by product',
        subtitle: 'Share of ₱18.50M savings deposits',
        data: [
          { name: 'Regular Savings', value: 9_200_000 },
          { name: 'Special Savings', value: 2_600_000 },
          { name: 'Christmas Savings', value: 2_900_000 },
          { name: 'Emergency Savings', value: 2_000_000 },
          { name: 'Youth Savings', value: 700_000 },
          { name: 'Paluwagan Savings', value: 1_100_000 },
        ],
        xKey: 'name',
        series: [{ key: 'value', label: 'Balance' }],
        currency: true,
      },
    ],
    table: table(
      [col.id('Product code'), col.text('product', 'Savings product'), col.number('accounts', 'Accounts'), col.percent('rate', 'Interest rate'), col.money('balance', 'Total balance'), col.percent('share', 'Share of deposits'), col.status()],
      [
        { id: 'SP-REG', product: 'Regular Savings', accounts: 1458, rate: 2.5, balance: 9_200_000, share: 49.7, status: 'Active' },
        { id: 'SP-SPE', product: 'Special Savings', accounts: 392, rate: 4, balance: 2_600_000, share: 14.1, status: 'Active' },
        { id: 'SP-XMS', product: 'Christmas Savings', accounts: 224, rate: 3, balance: 2_900_000, share: 15.7, status: 'Active' },
        { id: 'SP-EMR', product: 'Emergency Savings', accounts: 128, rate: 3.5, balance: 2_000_000, share: 10.8, status: 'Active' },
        { id: 'SP-YTH', product: 'Youth Savings', accounts: 48, rate: 2, balance: 700_000, share: 3.8, status: 'Active' },
        { id: 'SP-PAL', product: 'Paluwagan Savings', accounts: 64, rate: 2, balance: 1_100_000, share: 5.9, status: 'Active' },
      ],
      {
        addLabel: 'Add Product',
        filters: [statusFilter('Active', 'Closed'), { key: 'product', label: 'Product', options: ['Regular Savings', 'Special Savings', 'Christmas Savings', 'Emergency Savings', 'Youth Savings', 'Paluwagan Savings'] }],
        exportName: 'savings-products',
        formFields: [
          { name: 'product', label: 'Savings product', required: true, placeholder: 'e.g. Regular Savings' },
          { name: 'rate', label: 'Interest rate (% p.a.)', type: 'number', required: true, defaultValue: 2.5 },
          { name: 'minBalance', label: 'Minimum maintaining balance (₱)', type: 'number', defaultValue: 500 },
          { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Closed'] },
          { name: 'description', label: 'Description', type: 'textarea', span: 2 },
        ],
      },
    ),
    panels: [
      {
        title: 'Recent deposits',
        subtitle: 'Latest teller postings',
        icon: 'calendar',
        items: [
          { title: 'Juan P. Santos', meta: '₱15,000 · OR-448200 · Main Office', badge: 'Posted', tone: 'positive' },
          { title: 'Rowena A. Marquez', meta: '₱50,000 · TD placement · Branch 2', badge: 'Posted', tone: 'positive' },
          { title: 'Teresita Q. Abad', meta: '₱8,000 · OR-448193 · Branch 3', badge: 'Posted', tone: 'positive' },
          { title: 'Mark Anthony V. Soriano', meta: '₱1,500 · OR-448182 · Main Office', badge: 'Pending', tone: 'warning' },
        ],
        footer: 'View all postings in Deposit Transactions',
      },
      {
        title: 'Interest rates',
        subtitle: 'Effective December 2025',
        icon: 'shield',
        items: [
          { title: 'Regular Savings', meta: '2.5% p.a. · credited monthly', badge: '2.5%', tone: 'info' },
          { title: 'Special Savings', meta: '4.0% p.a. · credited quarterly', badge: '4.0%', tone: 'positive' },
          { title: 'Time Deposits', meta: '5.75% – 6.75% · by term', badge: '6.5% avg', tone: 'positive' },
          { title: 'Christmas Savings', meta: '3.0% p.a. · released Nov–Dec', badge: '3.0%', tone: 'neutral' },
        ],
      },
    ],
  }),

  page('Savings & Deposits', '/savings/accounts', 'Savings Accounts', 'Master register of member savings accounts with balances, interest rates, branch assignment and account status.', {
    kpis: [
      kpi('Total accounts', '2,314', '+38 this month', 'Savings and time deposits', 'default', 'up'),
      kpi('Active accounts', '2,218', '95.9% of total', 'In good standing', 'positive', 'up'),
      kpi('Dormant accounts', '84', '3.6% of total', 'No activity 6+ months', 'warning', 'flat'),
      kpi('Total balance', '₱18.50M', '+2.4% vs Nov', 'Savings deposits', 'positive', 'up'),
      kpi('Average balance', '₱7,995', 'Per account', 'Across all types', 'default', 'flat'),
    ],
    table: table(
      [col.id('Account no.'), col.member('Member'), col.text('type', 'Account type'), col.money('balance', 'Balance'), col.percent('rate', 'Rate'), col.text('branch', 'Branch'), col.date('opened', 'Opened'), col.status()],
      ALL_SAVINGS,
      {
        addLabel: 'Open Account',
        filters: [branchFilter(), statusFilter('Active', 'Dormant', 'Closed'), { key: 'type', label: 'Account type', options: ['Regular Savings', 'Special Savings', 'Time Deposit'] }],
        searchKeys: ['id', 'member', 'type', 'branch'],
        exportName: 'savings-accounts',
        rowLink: { label: 'View member statement', to: () => '/savings/statements' },
        formFields: [
          { name: 'member', label: 'Member', type: 'select', options: MEMBER_OPTIONS, required: true },
          { name: 'type', label: 'Account type', type: 'select', options: ['Regular Savings', 'Special Savings', 'Time Deposit'], required: true },
          { name: 'initialDeposit', label: 'Initial deposit (₱)', type: 'number', required: true },
          { name: 'rate', label: 'Interest rate (% p.a.)', type: 'number', defaultValue: 2.5 },
          { name: 'branch', label: 'Branch', type: 'select', options: BRANCH_OPTIONS, required: true },
          { name: 'opened', label: 'Date opened', type: 'date' },
          { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Dormant', 'Closed'] },
          { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2 },
        ],
      },
    ),
  }),

  page('Savings & Deposits', '/savings/regular', 'Regular Savings', 'Member regular savings passbook accounts earning 2.5% p.a., with monthly interest crediting and maintaining-balance checks.', {
    kpis: [
      kpi('Regular deposits', '₱9.20M', '+1.8% vs Nov', '1,458 passbook accounts', 'positive', 'up'),
      kpi('Accounts', '1,458', '63.0% of savings accounts', 'All branches', 'default', 'up'),
      kpi('Average balance', '₱6,310', '+₱112 vs Nov', 'Per passbook account', 'positive', 'up'),
      kpi('Interest rate', '2.5% p.a.', 'Credited monthly', 'Policy rate', 'default', 'flat'),
      kpi('Interest credited (Nov)', '₱19,167', '20% tax withheld', 'Net of final tax', 'warning', 'flat'),
    ],
    table: table(
      [col.id('Account no.'), col.member('Member'), col.text('branch', 'Branch'), col.date('opened', 'Opened'), col.percent('rate', 'Rate'), col.money('balance', 'Balance'), col.status()],
      ALL_SAVINGS.filter((s) => s.type === 'Regular Savings'),
      {
        addLabel: 'Open Regular Savings',
        filters: [branchFilter(), statusFilter('Active', 'Dormant', 'Closed')],
        searchKeys: ['id', 'member', 'branch'],
        exportName: 'regular-savings',
        formFields: [
          { name: 'member', label: 'Member', type: 'select', options: MEMBER_OPTIONS, required: true },
          { name: 'branch', label: 'Branch', type: 'select', options: BRANCH_OPTIONS, required: true },
          { name: 'initialDeposit', label: 'Initial deposit (₱)', type: 'number', required: true },
          { name: 'rate', label: 'Interest rate (% p.a.)', type: 'number', defaultValue: 2.5 },
          { name: 'opened', label: 'Date opened', type: 'date' },
          { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Dormant', 'Closed'] },
        ],
      },
    ),
  }),

  page('Savings & Deposits', '/savings/special', 'Special Savings', 'Purpose-based special savings accounts (emergency, education, Christmas and travel) earning 4.0% p.a.', {
    kpis: [
      kpi('Special deposits', '₱2.60M', '+3.6% vs Nov', '392 special accounts', 'positive', 'up'),
      kpi('Accounts', '392', '16.9% of savings accounts', 'All branches', 'default', 'up'),
      kpi('Average balance', '₱6,633', '+₱184 vs Nov', 'Per special account', 'positive', 'up'),
      kpi('Interest rate', '4.0% p.a.', 'Credited quarterly', 'Premium rate', 'default', 'flat'),
      kpi('Annual interest estimate', '₱104,000', 'Gross before tax', 'At current balances', 'warning', 'flat'),
    ],
    table: table(
      [col.id('Account no.'), col.member('Member'), col.text('purpose', 'Purpose'), col.percent('rate', 'Rate'), col.money('balance', 'Balance'), col.text('branch', 'Branch'), col.date('opened', 'Opened'), col.status()],
      SPECIAL_ACCOUNTS,
      {
        addLabel: 'Open Special Savings',
        filters: [branchFilter(), statusFilter('Active', 'Dormant', 'Closed'), { key: 'purpose', label: 'Purpose', options: ['Emergency Fund', 'Educational Plan', 'Christmas Savings', 'Travel Fund'] }],
        searchKeys: ['id', 'member', 'purpose', 'branch'],
        exportName: 'special-savings',
        formFields: [
          { name: 'member', label: 'Member', type: 'select', options: MEMBER_OPTIONS, required: true },
          { name: 'purpose', label: 'Purpose', type: 'select', options: ['Emergency Fund', 'Educational Plan', 'Christmas Savings', 'Travel Fund'], required: true },
          { name: 'branch', label: 'Branch', type: 'select', options: BRANCH_OPTIONS, required: true },
          { name: 'initialDeposit', label: 'Initial deposit (₱)', type: 'number', required: true },
          { name: 'rate', label: 'Interest rate (% p.a.)', type: 'number', defaultValue: 4 },
          { name: 'opened', label: 'Date opened', type: 'date' },
          { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Dormant', 'Closed'] },
        ],
      },
    ),
  }),

  page('Savings & Deposits', '/savings/time-deposits', 'Time Deposits', 'Time deposit certificates with placement, maturity, rollover instructions and accrued interest payable.', {
    kpis: [
      kpi('Time deposits', '₱4.20M', '+₱180,000', '86 certificates · COA 2100', 'positive', 'up'),
      kpi('Certificates', '86', '12 maturing this month', 'Active placements', 'default', 'flat'),
      kpi('Maturing in 30 days', '₱860,000', '12 certificates', 'Prepare renewals', 'warning', 'flat'),
      kpi('Average rate', '6.5% p.a.', 'Weighted by principal', '90–360 day terms', 'positive', 'up'),
      kpi('Accrued interest (Dec)', '₱22,750', 'Payable at maturity', '20% tax withheld', 'warning', 'flat'),
    ],
    charts: [
      {
        type: 'bar',
        title: 'Time deposit maturity schedule',
        subtitle: 'Sample certificates maturing, next 6 months (₱)',
        data: [
          { month: 'Jan 26', amount: 200_000 },
          { month: 'Feb 26', amount: 450_000 },
          { month: 'Mar 26', amount: 341_800 },
          { month: 'Apr 26', amount: 120_000 },
          { month: 'May 26', amount: 160_000 },
          { month: 'Jun 26', amount: 85_000 },
        ],
        xKey: 'month',
        series: [{ key: 'amount', label: 'Maturing principal' }],
        currency: true,
      },
    ],
    table: table(
      [col.id('Certificate no.'), col.member('Member'), col.money('principal', 'Principal'), col.percent('rate', 'Rate'), col.number('term', 'Term (days)'), col.date('placed', 'Placed'), col.date('maturity', 'Maturity'), col.text('rollover', 'Rollover'), col.text('branch', 'Branch'), col.status()],
      TIME_DEPOSITS,
      {
        addLabel: 'New Time Deposit',
        filters: [branchFilter(), statusFilter('Active', 'Pending', 'Closed'), { key: 'rollover', label: 'Rollover', options: ['Automatic', 'Manual', 'No rollover'] }],
        searchKeys: ['id', 'member', 'branch'],
        exportName: 'time-deposits',
        formFields: [
          { name: 'member', label: 'Member', type: 'select', options: MEMBER_OPTIONS, required: true },
          { name: 'principal', label: 'Principal (₱)', type: 'number', required: true },
          { name: 'term', label: 'Term', type: 'select', options: ['90 days', '180 days', '360 days'], required: true },
          { name: 'rate', label: 'Interest rate (% p.a.)', type: 'number', defaultValue: 6.25 },
          { name: 'placed', label: 'Placement date', type: 'date' },
          { name: 'rollover', label: 'Rollover instruction', type: 'select', options: ['Automatic', 'Manual', 'No rollover'] },
          { name: 'branch', label: 'Branch', type: 'select', options: BRANCH_OPTIONS },
          { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Pending', 'Closed'] },
        ],
      },
    ),
  }),

  page('Savings & Deposits', '/savings/transactions', 'Deposit Transactions', 'Teller postings for savings deposits, check deposits, e-wallet credits and time deposit placements.', {
    kpis: [
      kpi('Deposits today', '₱92,300', '+5.2% vs yesterday', 'Posted to savings', 'positive', 'up'),
      kpi('Transactions today', '42', 'Across 3 branches', 'Teller postings', 'default', 'up'),
      kpi('Average ticket', '₱2,198', 'Per deposit', 'All modes', 'default', 'flat'),
      kpi('Posted today', '40', '95.2% of volume', 'Cleared by teller', 'positive', 'up'),
      kpi('Pending posting', '2', '₱5,500 total', 'Awaiting verification', 'warning', 'flat'),
    ],
    charts: [
      {
        type: 'bar',
        title: 'Deposits vs withdrawals this week',
        subtitle: 'Posted amounts, Dec 1–5 (₱)',
        data: [
          { day: 'Dec 1', deposits: 62_400, withdrawals: 18_200 },
          { day: 'Dec 2', deposits: 84_500, withdrawals: 22_800 },
          { day: 'Dec 3', deposits: 51_200, withdrawals: 31_500 },
          { day: 'Dec 4', deposits: 78_900, withdrawals: 26_400 },
          { day: 'Dec 5', deposits: 92_300, withdrawals: 19_700 },
        ],
        xKey: 'day',
        series: [{ key: 'deposits', label: 'Deposits' }, { key: 'withdrawals', label: 'Withdrawals' }],
        currency: true,
        legend: true,
      },
    ],
    table: table(
      [col.id('OR no.'), col.date('date', 'Date'), col.member('Member'), col.text('account', 'Account', { type: 'mono' }), col.text('mode', 'Mode'), col.money('amount', 'Amount'), col.text('branch', 'Branch'), col.text('teller', 'Received by'), col.status('status', 'Posting')],
      DEPOSIT_TXNS,
      {
        addLabel: 'New Deposit',
        filters: [branchFilter(), statusFilter('Posted', 'Pending', 'Closed'), { key: 'mode', label: 'Mode', options: ['Cash', 'Check', 'GCash', 'Time Deposit Placement'] }],
        searchKeys: ['id', 'member', 'account', 'teller'],
        exportName: 'deposit-transactions',
        formFields: [
          { name: 'member', label: 'Member', type: 'select', options: MEMBER_OPTIONS, required: true },
          { name: 'account', label: 'Account no.', placeholder: 'e.g. SA-0114-007', required: true },
          { name: 'amount', label: 'Amount (₱)', type: 'number', required: true },
          { name: 'mode', label: 'Deposit mode', type: 'select', options: ['Cash', 'Check', 'GCash', 'Time Deposit Placement'], required: true },
          { name: 'reference', label: 'Reference / OR no.', placeholder: 'e.g. OR-448205' },
          { name: 'date', label: 'Transaction date', type: 'date' },
          { name: 'branch', label: 'Branch', type: 'select', options: BRANCH_OPTIONS },
          { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2 },
        ],
      },
    ),
  }),

  page('Savings & Deposits', '/savings/withdrawals', 'Withdrawal Requests', 'Member withdrawal requests routed through teller verification, officer approval and posting.', {
    kpis: [
      kpi('Pending requests', '2', '₱50,000 total', 'Awaiting action', 'warning', 'flat'),
      kpi('For approval', '1', '₱5,000', 'Dormant reactivation', 'warning', 'flat'),
      kpi('Approved amount', '₱16,000', '1 request', 'Ready for posting', 'positive', 'up'),
      kpi('Posted this month', '₱20,500', '2 requests', 'Released to members', 'default', 'up'),
      kpi('Closed this month', '2', '₱16,500', 'Completed requests', 'positive', 'flat'),
    ],
    table: table(
      [col.id('Request no.'), col.date('requested', 'Requested'), col.member('Member'), col.text('account', 'Account', { type: 'mono' }), col.money('amount', 'Amount'), col.text('reason', 'Reason'), col.text('branch', 'Branch'), col.text('approver', 'Approver'), col.status('status', 'Approval')],
      WITHDRAWALS,
      {
        addLabel: 'New Withdrawal Request',
        filters: [branchFilter(), statusFilter('Pending', 'For Approval', 'Approved', 'Posted', 'Closed')],
        searchKeys: ['id', 'member', 'account', 'reason'],
        exportName: 'withdrawal-requests',
        formFields: [
          { name: 'member', label: 'Member', type: 'select', options: MEMBER_OPTIONS, required: true },
          { name: 'account', label: 'Account no.', placeholder: 'e.g. SA-0388-002', required: true },
          { name: 'amount', label: 'Amount (₱)', type: 'number', required: true },
          { name: 'reason', label: 'Reason for withdrawal', required: true },
          { name: 'branch', label: 'Branch', type: 'select', options: BRANCH_OPTIONS },
          { name: 'approver', label: 'Approver', type: 'select', options: ['Marlon T. Cabrera', 'Dennis M. Olario', 'Marilou S. Fontanilla', 'Rebecca V. Tolentino'] },
          { name: 'requested', label: 'Request date', type: 'date' },
          { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2 },
        ],
      },
    ),
  }),

  page('Savings & Deposits', '/savings/interest', 'Interest Computation', 'Monthly interest accrual on savings and time deposit balances using a 30/365 day basis with 20% final withholding tax.', {
    kpis: [
      kpi('Gross interest (Dec)', '₱66,667', '2,400 accounts due', '30/365 day basis', 'default', 'flat'),
      kpi('20% final tax', '₱13,333', 'Withheld at source', 'BIR requirement', 'warning', 'flat'),
      kpi('Net credit', '₱53,333', 'Posted Dec 31', 'To member accounts', 'positive', 'up'),
      kpi('Accounts due', '2,400', 'Savings + time deposits', 'Including 86 certificates', 'default', 'flat'),
      kpi('Blended rate', '3.5% p.a.', 'Weighted average', 'Across deposit types', 'positive', 'flat'),
    ],
    table: table(
      [col.id('Account no.'), col.member('Member'), col.text('type', 'Account type'), col.money('avgBalance', 'Average balance'), col.percent('rate', 'Rate'), col.number('days', 'Days'), col.money('gross', 'Gross interest'), col.money('tax', '20% tax'), col.money('net', 'Net credit'), col.status('status', 'Posting')],
      INTEREST_ROWS,
      {
        addLabel: 'Run Interest Posting',
        filters: [statusFilter('Posted', 'Pending'), { key: 'type', label: 'Account type', options: ['Savings', 'Time Deposit'] }],
        searchKeys: ['id', 'member', 'type'],
        exportName: 'interest-computation',
        formFields: [
          { name: 'period', label: 'Computation period', type: 'select', options: ['November 2025', 'December 2025'], required: true },
          { name: 'accountType', label: 'Account type', type: 'select', options: ['Savings', 'Time Deposit', 'All types'] },
          { name: 'rate', label: 'Override rate (% p.a., optional)', type: 'number' },
          { name: 'days', label: 'Day basis', type: 'select', options: ['30/365', 'Actual/365'] },
          { name: 'tax', label: 'Apply 20% final tax', type: 'checkbox', defaultValue: 'true' },
          { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2 },
        ],
      },
    ),
    report: report(
      'Monthly Interest Computation Summary',
      [textCol('Account type'), numCol('Accounts'), moneyCol('Average balance'), numCol('Rate (%)'), moneyCol('Gross interest'), moneyCol('20% final tax'), moneyCol('Net credit')],
      [
        ['Regular Savings', 1458, 9_200_000, 2.5, 19_166.67, 3_833.33, 15_333.34],
        ['Special Savings', 392, 2_600_000, 4, 8_666.67, 1_733.33, 6_933.34],
        ['Christmas Savings', 224, 2_900_000, 3, 7_250.0, 1_450.0, 5_800.0],
        ['Emergency Savings', 128, 2_000_000, 3.5, 5_833.33, 1_166.67, 4_666.66],
        ['Youth Savings', 48, 700_000, 2, 1_166.67, 233.33, 933.34],
        ['Paluwagan Savings', 64, 1_100_000, 2, 1_833.33, 366.67, 1_466.66],
        ['Time Deposits', 86, 4_200_000, 6.5, 22_750.0, 4_550.0, 18_200.0],
      ],
      {
        subtitle: 'Savings and time deposit interest accrual · December 2025',
        period: 'Computation date: December 31, 2025 · 30/365 day basis',
        totals: ['TOTAL', 2400, 22_700_000, '', 66_666.67, 13_333.33, 53_333.34],
        notes: [
          'Average daily balances are taken from the November 2025 ledger closing.',
          '20% final withholding tax is applied to gross interest before crediting.',
          'Time deposit interest is accrued monthly and paid on maturity or renewal.',
        ],
      },
    ),
  }),

  page('Savings & Deposits', '/savings/dormant', 'Dormant Accounts', 'Accounts with no member-initiated activity for six months or more, tracked for notice, reactivation or closure.', {
    kpis: [
      kpi('Dormant accounts', '84', '3.6% of accounts', 'No activity 6+ months', 'warning', 'flat'),
      kpi('Dormant balance', '₱482,300', 'Held for members', 'Across all branches', 'default', 'flat'),
      kpi('Reactivated this month', '7', '+3 vs Nov', 'After notice and deposit', 'positive', 'up'),
      kpi('Average balance', '₱5,742', 'Per dormant account', 'Above minimum', 'default', 'flat'),
      kpi('For escheat (10+ yrs)', '3', '₱18,600', 'For remittance review', 'danger', 'flat'),
    ],
    table: table(
      [col.id('Account no.'), col.member('Member'), col.money('balance', 'Balance'), col.date('lastTxn', 'Last transaction'), col.text('dormancy', 'Dormancy period'), col.text('branch', 'Branch'), col.status()],
      DORMANT_ACCOUNTS,
      {
        addLabel: 'Reactivate Account',
        filters: [branchFilter(), statusFilter('Dormant', 'Pending', 'Closed'), { key: 'dormancy', label: 'Dormancy period', options: ['6–12 months', '1–2 years', '2–5 years', 'Over 5 years'] }],
        searchKeys: ['id', 'member', 'branch'],
        exportName: 'dormant-accounts',
        formFields: [
          { name: 'account', label: 'Account no.', placeholder: 'e.g. SA-0588-009', required: true },
          { name: 'member', label: 'Member', type: 'select', options: MEMBER_OPTIONS, required: true },
          { name: 'lastTxn', label: 'Last transaction date', type: 'date' },
          { name: 'deposit', label: 'Reactivation deposit (₱)', type: 'number', defaultValue: 1000 },
          { name: 'fee', label: 'Reactivation fee (₱)', type: 'number', defaultValue: 50 },
          { name: 'branch', label: 'Branch', type: 'select', options: BRANCH_OPTIONS },
          { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Dormant', 'Closed'] },
          { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2 },
        ],
      },
    ),
    panels: [
      {
        title: 'Dormant watchlist',
        subtitle: 'Requires member notice',
        icon: 'alert',
        items: [
          { title: 'SA-0588-009 · Florante G. Estrada', meta: '₱12,800 · no activity since Jun 2025', badge: 'Dormant', tone: 'warning' },
          { title: 'SA-0719-003 · Benjamin L. Dinglasan', meta: '₱9,450 · no activity since Nov 2024', badge: 'Dormant', tone: 'warning' },
          { title: 'SA-0388-005 · Lourdes T. Bacani', meta: '₱18,400 · no activity since Feb 2024', badge: 'Dormant', tone: 'info' },
          { title: 'SA-0912-002 · Mark Anthony V. Soriano', meta: '₱800 · reactivation form filed', badge: 'Pending', tone: 'info' },
        ],
        footer: 'Send dormancy notices to affected members',
      },
    ],
  }),

  page('Savings & Deposits', '/savings/statements', 'Savings Statements', 'On-demand member savings statements with beginning and ending balances, itemized transactions, notes and signatories.', {
    kpis: [
      kpi('Statements issued (Nov)', '1,248', '+6.2% vs Oct', 'Printed and digital', 'default', 'up'),
      kpi('Pending requests', '6', '1 overdue', 'Statement queue', 'warning', 'flat'),
      kpi('Digital delivery', '78%', '+4 pts vs Oct', 'Email and portal', 'positive', 'up'),
      kpi('Average printed balance', '₱7,995', 'Per savings account', 'Across 2,314 accounts', 'default', 'flat'),
    ],
    table: table(
      [col.id('Statement no.'), col.member('Member'), col.text('account', 'Account', { type: 'mono' }), col.text('period', 'Period'), col.date('requested', 'Requested'), col.text('channel', 'Channel'), col.status()],
      STATEMENT_REQUESTS,
      {
        addLabel: 'Request Statement',
        filters: [statusFilter('Pending', 'Posted', 'Closed'), { key: 'channel', label: 'Channel', options: ['Printed', 'Email (PDF)', 'Member portal'] }],
        searchKeys: ['id', 'member', 'account', 'period'],
        exportName: 'statement-requests',
        formFields: [
          { name: 'member', label: 'Member', type: 'select', options: MEMBER_OPTIONS, required: true },
          { name: 'account', label: 'Account no.', placeholder: 'e.g. SA-0001-018', required: true },
          { name: 'from', label: 'Period from', type: 'date', required: true },
          { name: 'to', label: 'Period to', type: 'date', required: true },
          { name: 'channel', label: 'Delivery channel', type: 'select', options: ['Printed', 'Email (PDF)', 'Member portal'] },
          { name: 'copies', label: 'Copies', type: 'number', defaultValue: 1 },
          { name: 'remarks', label: 'Remarks', type: 'textarea', span: 2 },
        ],
      },
    ),
    actions: ['report', 'print'],
    report: report(
      'Member Savings Statement',
      [textCol('Date'), textCol('Reference'), textCol('Description'), moneyCol('Debit'), moneyCol('Credit'), moneyCol('Balance')],
      [
        ['2025-11-01', 'BAL', 'Beginning balance', '', '', 98_400],
        ['2025-11-05', 'OR-447812', 'Cash deposit – Main Office', '', 14_000, 112_400],
        ['2025-11-10', 'CV-220089', 'Withdrawal – passbook', 5_000, '', 107_400],
        ['2025-11-15', 'OR-447890', 'Cash deposit – Main Office', '', 9_000, 116_400],
        ['2025-11-18', 'INT-NOV', 'Interest credit – 2.5% p.a.', '', 184.83, 116_584.83],
        ['2025-11-22', 'CV-220102', 'Withdrawal – ATM', 8_500, '', 108_084.83],
        ['2025-11-28', 'OR-448012', 'Cash deposit – Main Office', '', 4_315.17, 112_400],
      ],
      {
        subtitle: 'Regular Savings · SA-0001-018 · Maria Elena B. Dela Cruz',
        period: 'Statement period: November 1–30, 2025 · Statement no. ST-2025-1204',
        meta: [
          { label: 'Member', value: 'Maria Elena B. Dela Cruz' },
          { label: 'Member ID', value: 'M-2016-0001' },
          { label: 'Account', value: 'SA-0001-018 · Regular Savings' },
          { label: 'Branch', value: 'Main Office – San Fernando City' },
          { label: 'Interest rate', value: '2.5% p.a.' },
          { label: 'Page', value: '1 of 1' },
        ],
        totals: ['2025-11-30', '', 'Ending balance', 13_500, 27_500, 112_400],
        sections: [
          {
            heading: 'Other deposit accounts of the member',
            rows: [
              ['2025-11-30', 'SA-0001-019', 'Time deposit · 6.5% p.a. · maturing Jun 2026', '', '', 150_000],
            ],
            total: ['', '', 'Total member deposit balance', '', '', 262_400],
          },
        ],
        notes: [
          'Passbook balance as of November 30, 2025: ₱112,400.00.',
          'Deposits are posted upon receipt; withdrawals require a valid ID and signature verification.',
          'Interest is computed on the average daily balance at 2.5% p.a. and credited monthly.',
          'Unpresented checks and ATM holds, if any, are not reflected in this statement.',
          'Please report any discrepancy within 30 days of receipt; otherwise the statement is deemed correct.',
        ],
        signatures: ['Marlon T. Cabrera · Cashier', 'Arnel P. Bautista · Finance Head', 'Rebecca V. Tolentino · General Manager'],
      },
    ),
  }),
]
