import type { PageConfig } from '../components/ModulePage'
import { AUDIT_FINDINGS, BRANCHES, COA, LOANS, LOAN_PRODUCTS, MONTHLY_SERIES, PRODUCTS, SAVINGS, SHARE_ACCOUNTS } from '../data/demo'
import { branchFilter, col, kpi, page, report, statusFilter, table } from './helpers'

/* ------------------------------ Derived data ------------------------------ */

const months = MONTHLY_SERIES.map((m) => m.month)

const shareCapitalSeries = [30.6, 30.9, 31.4, 31.8, 32.1, 32.6, 33.0, 33.4, 33.8, 34.2, 34.6, 35.0].map((value, i) => ({ month: months[i], value }))

const collectionTargets = [6.8, 7.0, 7.4, 7.3, 7.6, 7.5, 8.0, 7.9, 8.2, 8.1, 8.5, 8.6]
const collectionsSeries = MONTHLY_SERIES.map((m, i) => ({ month: m.month, collections: m.collections, target: collectionTargets[i] }))

const salesSeries = [112_000, 105_000, 118_000, 121_000, 132_000, 128_000, 135_000, 141_000, 138_000, 145_000, 137_000, 148_000].map((value, i) => ({ month: months[i], sales: value }))

const revenueByMonth = [490, 505, 518, 530, 545, 558, 570, 582, 595, 608, 625, 664]
const expensesByMonth = [186, 192, 198, 204, 210, 216, 220, 226, 232, 238, 214, 214]
const financialSeries = revenueByMonth.map((revenue, i) => ({ month: months[i], revenue: revenue * 1000, expenses: expensesByMonth[i] * 1000 }))

const inventoryByCategory = Array.from(
  PRODUCTS.reduce((map, p) => map.set(p.category, (map.get(p.category) ?? 0) + p.stock * p.cost), new Map<string, number>()),
  ([name, value]) => ({ name, value: Math.round(value) }),
)
const inventoryValue = PRODUCTS.reduce((sum, p) => sum + p.stock * p.cost, 0)

const pastDueByProduct: Record<string, number> = {
  'Regular Loan': 1_350_000,
  'Emergency Loan': 180_000,
  'Salary Loan': 320_000,
  'Business Loan': 420_000,
  'Agricultural Loan': 150_000,
  'Multipurpose Loan': 80_000,
}

const riskMix = ['High', 'Medium', 'Low'].map((risk) => ({ name: risk, value: AUDIT_FINDINGS.filter((f) => f.risk === risk).length }))

/* --------------------------------- Pages ---------------------------------- */

export const REPORTS_PAGES: PageConfig[] = [
  page('Reports & Analytics', '/reports', 'Executive Reports', 'Board-level summary of membership, capital, savings and loan portfolio performance as of December 2025.', {
    kpis: [
      kpi('Registered members', '2,500', '+14.2% YoY', 'Active 2,180 · 3 branches', 'default', 'up'),
      kpi('Share capital', '₱35.00M', '+₱4.40M YoY', 'Paid-up capital', 'positive', 'up'),
      kpi('Savings deposits', '₱18.50M', '+₱4.60M YoY', 'Regular, special and time', 'positive', 'up'),
      kpi('Loan portfolio', '₱42.00M', '+₱7.80M YoY', '1,047 borrowers', 'default', 'up'),
      kpi('Past due accounts', '₱2.50M', '5.95% of portfolio', 'For intensified collection', 'warning', 'up'),
    ],
    charts: [
      {
        type: 'area',
        title: 'Portfolio growth, 2025',
        subtitle: 'Loan portfolio and savings deposits in ₱ millions',
        data: MONTHLY_SERIES,
        series: [
          { key: 'loans', label: 'Loan portfolio (₱M)' },
          { key: 'savings', label: 'Savings (₱M)' },
        ],
      },
    ],
    report: report(
      'Executive Summary Report',
      [{ label: 'Indicator' }, { label: 'Dec 2025', align: 'right' }, { label: 'Dec 2024', align: 'right' }, { label: 'Change', align: 'right' }],
      [
        ['Registered members', '2,500', '2,190', '+14.2%'],
        ['Active members', '2,180', '1,904', '+14.5%'],
        ['Share capital', '₱35.00M', '₱30.60M', '+14.4%'],
        ['Savings deposits', '₱18.50M', '₱13.90M', '+33.1%'],
        ['Loan portfolio', '₱42.00M', '₱34.20M', '+22.8%'],
        ['Monthly collections', '₱8.50M', '₱6.90M', '+23.2%'],
        ['Past due accounts', '₱2.50M', '₱1.80M', '+38.9%'],
        ['Net surplus (YTD)', '₱4.24M', '₱3.61M', '+17.5%'],
      ],
      {
        subtitle: 'Key performance indicators and portfolio position',
        period: 'As of December 31, 2025 · Fiscal year 2025',
        meta: [
          { label: 'Prepared by', value: 'Rebecca V. Tolentino · General Manager' },
          { label: 'Submitted to', value: 'Board of Directors' },
          { label: 'Branches covered', value: '3' },
        ],
        notes: [
          'Figures are unaudited, consolidated across the three branches, and rounded to two decimal places.',
          'The increase in past due accounts is driven by agricultural loans in the Agoo branch; collection follow-up is ongoing.',
          'Supporting schedules are available in the individual module reports.',
        ],
        signatures: ['Rebecca V. Tolentino · General Manager', 'Arnel P. Bautista · Finance Head', 'Hon. Alfonso R. Valdez · Board Chair'],
      },
    ),
    table: table(
      [col.id('Report code'), col.text('title', 'Report'), col.text('frequency', 'Frequency'), col.date('due', 'Due date'), col.date('submitted', 'Submitted'), col.status()],
      [
        { id: 'RPT-EXEC-01', title: 'Board management report', frequency: 'Monthly', due: '2025-12-15', submitted: '2025-12-12', status: 'Submitted' },
        { id: 'RPT-FIN-02', title: 'Statement of financial condition', frequency: 'Monthly', due: '2025-12-15', submitted: '2025-12-13', status: 'Submitted' },
        { id: 'RPT-AUD-03', title: 'Internal audit summary', frequency: 'Quarterly', due: '2025-12-20', submitted: '2025-12-16', status: 'In Progress' },
        { id: 'RPT-CDA-04', title: 'CDA annual report', frequency: 'Annual', due: '2026-01-31', submitted: '', status: 'Pending' },
        { id: 'RPT-BIR-05', title: 'Withholding tax summary (BIR 1604)', frequency: 'Monthly', due: '2026-01-10', submitted: '2025-12-09', status: 'Submitted' },
      ],
      { readOnly: true, hideAdd: true, filters: [statusFilter('Submitted', 'In Progress', 'Pending')], exportName: 'statutory-report-tracker' },
    ),
    actions: ['report', 'print'],
  }),

  page('Reports & Analytics', '/reports/membership', 'Membership Analytics', 'Membership growth, retention and branch distribution of the cooperative member base.', {
    kpis: [
      kpi('Registered members', '2,500', '+14.2% YoY', 'All branches', 'default', 'up'),
      kpi('Active members', '2,180', '87.2% of total', 'In good standing', 'positive', 'up'),
      kpi('Retention rate', '95.3%', '+0.6 pts', '12-month rolling', 'positive', 'up'),
      kpi('Net growth this month', '+18', '26 joined · 8 left', 'December 2025', 'default', 'up'),
      kpi('Average share capital', '₱14,000', 'Per registered member', '₱35.00M total', 'default', 'up'),
    ],
    charts: [
      {
        type: 'line',
        title: 'Registered members, 2025',
        subtitle: 'Month-end membership count',
        data: MONTHLY_SERIES,
        series: [{ key: 'members', label: 'Registered members' }],
      },
    ],
    report: report(
      'Membership Growth and Retention Report',
      [{ label: 'Month' }, { label: 'New members', align: 'right' }, { label: 'Attrition', align: 'right' }, { label: 'Net growth', align: 'right' }, { label: 'Registered', align: 'right' }],
      [
        ['January', 32, 6, 26, 2190],
        ['February', 42, 8, 34, 2224],
        ['March', 45, 11, 34, 2258],
        ['April', 31, 8, 23, 2281],
        ['May', 38, 9, 29, 2310],
        ['June', 47, 11, 36, 2346],
        ['July', 35, 9, 26, 2372],
        ['August', 42, 9, 33, 2405],
        ['September', 33, 7, 26, 2431],
        ['October', 32, 7, 25, 2456],
        ['November', 34, 8, 26, 2482],
        ['December', 26, 8, 18, 2500],
      ],
      {
        period: 'January – December 2025',
        meta: [
          { label: 'Members, Jan 1', value: '2,164' },
          { label: 'Members, Dec 31', value: '2,500' },
          { label: 'Retention rate', value: '95.3%' },
        ],
        totals: ['Total 2025', 437, 101, 336, 2500],
        notes: [
          'Attrition includes resignations, voluntary closures and involuntary closures after 24 months of dormancy.',
          'The registered total is the year-end balance, not the sum of the column.',
          'Figures are consolidated across the Main Office, Bauang and Agoo branches.',
        ],
        signatures: ['Kevin A. Mercado · Membership Officer', 'Rebecca V. Tolentino · General Manager'],
      },
    ),
    table: table(
      [col.id('Branch code'), col.text('branch', 'Branch'), col.text('city', 'City'), col.text('manager', 'Branch manager'), col.number('members', 'Members'), col.money('savings', 'Savings'), col.money('loans', 'Loans')],
      BRANCHES.map((b) => ({ id: b.code, branch: b.name, city: b.city, manager: b.manager, members: b.members, savings: b.savings, loans: b.loans })),
      { readOnly: true, hideAdd: true, dense: true, exportName: 'branch-membership-roster' },
    ),
    actions: ['report', 'print'],
  }),

  page('Reports & Analytics', '/reports/capital', 'Capital Reports', 'Share capital build-up, subscription status and dividend declaration for the cooperative.', {
    kpis: [
      kpi('Share capital', '₱35.00M', '+₱4.40M YoY', 'Paid-up as of Dec 2025', 'positive', 'up'),
      kpi('Subscribed capital', '₱38.75M', '90.3% paid-up', 'Remaining ₱3.75M', 'default', 'flat'),
      kpi('Dividend rate', '5.2%', 'Approved Nov 26, 2025', 'On paid-up capital', 'positive', 'flat'),
      kpi('Dividends payable', '₱1.82M', 'Release from Dec 18', '2025 declaration', 'warning', 'up'),
      kpi('Average share capital', '₱14,000', 'Per registered member', 'Across 3 branches', 'default', 'up'),
    ],
    charts: [
      {
        type: 'bar',
        title: 'Share capital build-up, 2025',
        subtitle: 'Paid-up share capital in ₱ millions',
        data: shareCapitalSeries,
        series: [{ key: 'value', label: 'Share capital (₱M)' }],
      },
    ],
    report: report(
      'Share Capital Build-Up Report',
      [{ label: 'Particular' }, { label: 'Amount', align: 'right', type: 'money' }],
      [
        ['Share capital, January 1, 2025', 30_600_000],
        ['Add: subscriptions and payments', 4_980_000],
        ['Less: share redemptions', -580_000],
      ],
      {
        period: 'For the year ended December 31, 2025',
        meta: [
          { label: 'Subscribed capital', value: '₱38,750,000.00' },
          { label: 'Paid-up ratio', value: '90.3%' },
          { label: 'Dividend rate', value: '5.2%' },
        ],
        totals: ['Share capital, December 31, 2025', 35_000_000],
        sections: [
          {
            heading: 'Paid-up share capital by branch',
            rows: [
              ['Main Office – San Fernando City', 22_400_000],
              ['Branch 2 – Bauang', 8_050_000],
              ['Branch 3 – Agoo', 4_550_000],
            ],
            total: ['Total paid-up share capital', 35_000_000],
          },
          {
            heading: 'Dividend declaration (2025)',
            rows: [
              ['Dividend rate on paid-up capital', '5.2%'],
              ['Dividends declared (rounded)', 1_820_000],
            ],
            total: ['Dividends payable, December 2025', 1_820_000],
          },
        ],
        notes: [
          'Dividends are computed at 5.2% on paid-up share capital as approved by the Board on November 26, 2025.',
          'Dividend and patronage refund are posted to member accounts starting December 18, 2025 (Announcement ANN-002).',
          'Share redemptions are limited to members in good standing and are subject to a 60-day cooling period.',
        ],
        signatures: ['Lourdes T. Bacani · Treasurer', 'Arnel P. Bautista · Finance Head', 'Rebecca V. Tolentino · General Manager'],
      },
    ),
    table: table(
      [col.id('Share account'), col.member('Member'), col.number('certificates', 'Certificates'), col.money('subscribed', 'Subscribed'), col.money('paidUp', 'Paid-up'), col.date('lastPayment', 'Last payment'), col.status()],
      SHARE_ACCOUNTS.map((s) => ({ id: s.id, member: s.member, certificates: s.certificates, subscribed: s.subscribed, paidUp: s.paidUp, lastPayment: s.lastPayment, status: s.status })),
      { readOnly: true, hideAdd: true, filters: [statusFilter('Active', 'Restricted')], exportName: 'share-accounts' },
    ),
    actions: ['report', 'print'],
  }),

  page('Reports & Analytics', '/reports/savings', 'Savings Reports', 'Savings mix, deposit balances and interest expense across account types.', {
    kpis: [
      kpi('Savings deposits', '₱18.50M', '+₱4.60M YoY', 'Members only', 'positive', 'up'),
      kpi('Time deposits', '₱4.20M', '22.7% of deposits', '386 accounts', 'default', 'up'),
      kpi('Savings accounts', '2,342', '+86 this year', 'Regular, special, time', 'default', 'up'),
      kpi('Interest expense YTD', '₱620K', 'Blended rate 3.8%', 'Credited quarterly', 'warning', 'up'),
      kpi('Average balance', '₱7,400', 'Per registered member', 'Across all types', 'default', 'up'),
    ],
    charts: [
      {
        type: 'area',
        title: 'Savings deposits, 2025',
        subtitle: 'Month-end balance in ₱ millions',
        data: MONTHLY_SERIES,
        series: [{ key: 'savings', label: 'Savings deposits (₱M)' }],
      },
    ],
    report: report(
      'Savings Portfolio Report',
      [{ label: 'Account type' }, { label: 'Accounts', align: 'right' }, { label: 'Balance', align: 'right', type: 'money' }, { label: 'Rate', align: 'right' }, { label: 'Share', align: 'right' }],
      [
        ['Regular savings', 1842, 11_240_000, '2.50%', '60.8%'],
        ['Time deposits', 386, 4_200_000, '6.50%', '22.7%'],
        ['Special savings', 114, 3_060_000, '4.00%', '16.5%'],
      ],
      {
        period: 'As of December 31, 2025',
        meta: [
          { label: 'Interest expense YTD', value: '₱620,000.00' },
          { label: 'Interest credited', value: 'Quarterly (Mar · Jun · Sep · Dec)' },
        ],
        totals: ['Total savings liabilities', 2342, 18_500_000, '', '100.0%'],
        notes: [
          'Balances cover member savings only; time deposits mature within 3–24 months and are fully covered by liquidity reserves.',
          'Interest is credited quarterly and is subject to 20% final withholding tax.',
          'Dormant accounts (24 months without activity) are reported separately to the CDA.',
        ],
        signatures: ['Marlon T. Cabrera · Cashier', 'Arnel P. Bautista · Finance Head'],
      },
    ),
    table: table(
      [col.id('Account no.'), col.member('Member'), col.text('type', 'Type'), col.money('balance', 'Balance'), col.number('rate', 'Rate (%)'), col.text('branch', 'Branch'), col.date('opened', 'Opened'), col.status()],
      SAVINGS.map((s) => ({ id: s.id, member: s.member, type: s.type, balance: s.balance, rate: s.rate, branch: s.branch, opened: s.opened, status: s.status })),
      { readOnly: true, hideAdd: true, filters: [branchFilter(), statusFilter('Active', 'Dormant')], exportName: 'savings-accounts' },
    ),
    actions: ['report', 'print'],
  }),

  page('Reports & Analytics', '/reports/loans', 'Loan Portfolio Analytics', 'Portfolio composition, past due exposure and delinquency by loan product.', {
    kpis: [
      kpi('Loan portfolio', '₱42.00M', '+₱7.80M YoY', 'Gross of allowance', 'default', 'up'),
      kpi('Borrowers', '1,047', '41.9% of members', 'Outstanding accounts', 'default', 'up'),
      kpi('Past due', '₱2.50M', '5.95% of portfolio', '87 accounts', 'warning', 'up'),
      kpi('Portfolio at risk', '5.95%', 'Target ≤ 5.0%', 'Above policy limit', 'danger', 'up'),
      kpi('Average loan', '₱40,114', 'Per borrower', 'Weighted rate 11.4%', 'default', 'flat'),
    ],
    charts: [
      {
        type: 'line',
        title: 'Loan portfolio quality, 2025',
        subtitle: 'Portfolio and past due balances in ₱ millions',
        data: MONTHLY_SERIES,
        series: [
          { key: 'loans', label: 'Portfolio (₱M)' },
          { key: 'pastDue', label: 'Past due (₱M)' },
        ],
      },
    ],
    report: report(
      'Loan Portfolio Quality Report',
      [{ label: 'Loan product' }, { label: 'Loans', align: 'right' }, { label: 'Portfolio', align: 'right', type: 'money' }, { label: 'Past due', align: 'right', type: 'money' }, { label: 'Delinquency', align: 'right' }],
      LOAN_PRODUCTS.map((p) => [p.name, p.count, p.portfolio, pastDueByProduct[p.name] ?? 0, `${(((pastDueByProduct[p.name] ?? 0) / p.portfolio) * 100).toFixed(1)}%`]),
      {
        period: 'As of December 31, 2025',
        meta: [
          { label: 'Portfolio at risk', value: '5.95%' },
          { label: 'Allowance for loan losses', value: '₱750,000.00' },
          { label: 'Weighted average rate', value: '11.4%' },
        ],
        totals: ['Total portfolio', 1047, 42_000_000, 2_500_000, '5.95%'],
        notes: [
          'Portfolio balances are gross of the allowance for loan losses of ₱750,000.00.',
          'Delinquency is past due principal or interest for more than 30 days, divided by the product portfolio.',
          'Restructured loans total ₱1,120,000.00 across 14 accounts.',
        ],
        signatures: ['Jocelyn R. Fernandez · Loan Officer', 'Arnel P. Bautista · Finance Head', 'Rebecca V. Tolentino · General Manager'],
      },
    ),
    table: table(
      [col.id('Loan no.'), col.member('Borrower'), col.text('product', 'Product'), col.money('principal', 'Principal'), col.money('balance', 'Balance'), col.money('amortization', 'Monthly amort.'), col.text('branch', 'Branch'), col.status()],
      LOANS.map((l) => ({ id: l.id, member: l.member, product: l.product, principal: l.principal, balance: l.balance, amortization: l.amortization, branch: l.branch, status: l.status })),
      { readOnly: true, hideAdd: true, filters: [branchFilter(), statusFilter('Released', 'Past Due', 'Delinquent', 'Fully Paid', 'In Review')], exportName: 'loan-portfolio' },
    ),
    actions: ['report', 'print'],
  }),

  page('Reports & Analytics', '/reports/collections', 'Collection Efficiency', 'Monthly collections against target and branch-level efficiency for December 2025.', {
    kpis: [
      kpi('Monthly collections', '₱8.50M', '98.8% of target', 'December 2025', 'positive', 'up'),
      kpi('Collection efficiency', '94.4%', '+1.2 pts vs Nov', 'Collected ÷ collectibles', 'positive', 'up'),
      kpi('Past due collected', '₱1.12M', '44.8% of past due', 'Recovered this month', 'default', 'up'),
      kpi('Arrear accounts', '87', 'For field follow-up', '30+ days past due', 'warning', 'flat'),
      kpi('Field visits', '86', '94% completion', 'Planned 92 for December', 'default', 'up'),
    ],
    charts: [
      {
        type: 'bar',
        title: 'Collections vs target, 2025',
        subtitle: 'Monthly collections in ₱ millions',
        data: collectionsSeries,
        series: [
          { key: 'collections', label: 'Collections' },
          { key: 'target', label: 'Target' },
        ],
      },
    ],
    report: report(
      'Collection Efficiency Report',
      [{ label: 'Branch' }, { label: 'Collectibles', align: 'right', type: 'money' }, { label: 'Collected', align: 'right', type: 'money' }, { label: 'Efficiency', align: 'right' }, { label: 'Past due', align: 'right', type: 'money' }],
      [
        ['Main Office – San Fernando City', 5_100_000, 4_820_000, '94.5%', 1_350_000],
        ['Branch 2 – Bauang', 2_200_000, 2_060_000, '93.6%', 680_000],
        ['Branch 3 – Agoo', 1_700_000, 1_620_000, '95.3%', 470_000],
      ],
      {
        period: 'December 2025',
        meta: [
          { label: 'Collectibles', value: '₱9,000,000.00' },
          { label: 'Collected', value: '₱8,500,000.00' },
          { label: 'Target', value: '₱8,600,000.00' },
        ],
        totals: ['Total', 9_000_000, 8_500_000, '94.4%', 2_500_000],
        notes: [
          'Efficiency is total collected divided by total collectibles for the period, including current and past due amortizations.',
          'Past due balances are as of December 31, 2025; field visits are prioritized for accounts 30+ days in arrears.',
          'Collections are banked daily; see the collection banking log below.',
        ],
        signatures: ['Paolo J. Reyes · Field Collector', 'Jocelyn R. Fernandez · Loan Officer', 'Marlon T. Cabrera · Cashier'],
      },
    ),
    table: table(
      [col.id('Reference'), col.date('date', 'Date'), col.text('branch', 'Branch'), col.text('collector', 'Collector'), col.money('amount', 'Amount'), col.text('bank', 'Depository bank'), col.status('status', 'Posting')],
      [
        { id: 'CB-2025-1205-MO', date: '2025-12-05', branch: 'Main Office', collector: 'Marlon T. Cabrera', amount: 286_420, bank: 'Land Bank – San Fernando', status: 'Posted' },
        { id: 'CB-2025-1205-B2', date: '2025-12-05', branch: 'Branch 2 – Bauang', collector: 'Paolo J. Reyes', amount: 141_260, bank: 'Land Bank – Bauang', status: 'Posted' },
        { id: 'CB-2025-1205-B3', date: '2025-12-05', branch: 'Branch 3 – Agoo', collector: 'Marilou S. Fontanilla', amount: 98_740, bank: 'Land Bank – Agoo', status: 'Posted' },
        { id: 'CB-2025-1204-MO', date: '2025-12-04', branch: 'Main Office', collector: 'Marlon T. Cabrera', amount: 302_180, bank: 'Land Bank – San Fernando', status: 'Posted' },
        { id: 'CB-2025-1204-B2', date: '2025-12-04', branch: 'Branch 2 – Bauang', collector: 'Paolo J. Reyes', amount: 129_405, bank: 'Land Bank – Bauang', status: 'Posted' },
        { id: 'CB-2025-1203-B3', date: '2025-12-03', branch: 'Branch 3 – Agoo', collector: 'Marilou S. Fontanilla', amount: 87_215, bank: 'Land Bank – Agoo', status: 'Reconciled' },
      ],
      { readOnly: true, hideAdd: true, filters: [branchFilter(), statusFilter('Posted', 'Reconciled', 'Pending')], exportName: 'collection-banking-log' },
    ),
    actions: ['report', 'print'],
  }),

  page('Reports & Analytics', '/reports/delinquency', 'Delinquency Analysis', 'Aging of the loan portfolio, past due accounts and loan loss provisioning.', {
    kpis: [
      kpi('Past due accounts', '₱2.50M', '87 accounts', 'Principal and interest', 'warning', 'up'),
      kpi('Delinquency rate', '5.95%', 'Policy limit 5.0%', 'Portfolio-wide', 'danger', 'up'),
      kpi('Over 90 days', '₱1.05M', '42.0% of past due', '17 accounts', 'danger', 'up'),
      kpi('Loan loss allowance', '₱750K', '30.0% coverage', 'Of past due balance', 'warning', 'flat'),
      kpi('Restructured loans', '₱1.12M', '14 accounts', 'Under monitoring', 'default', 'flat'),
    ],
    charts: [
      {
        type: 'donut',
        title: 'Loan portfolio by aging bucket',
        subtitle: 'Outstanding balance in ₱ millions · Dec 2025',
        data: [
          { name: 'Current', value: 39.5 },
          { name: '1–30 days', value: 0.7 },
          { name: '31–60 days', value: 0.45 },
          { name: '61–90 days', value: 0.3 },
          { name: 'Over 90 days', value: 1.05 },
        ],
        series: [{ key: 'value', label: 'Outstanding (₱M)' }],
      },
    ],
    report: report(
      'Delinquency Aging Report',
      [{ label: 'Aging bucket' }, { label: 'Accounts', align: 'right' }, { label: 'Outstanding', align: 'right', type: 'money' }, { label: '% of portfolio', align: 'right' }, { label: 'Provision', align: 'right', type: 'money' }],
      [
        ['Current', 960, 39_500_000, '94.05%', 0],
        ['1–30 days past due', 34, 700_000, '1.67%', 70_000],
        ['31–60 days past due', 22, 450_000, '1.07%', 90_000],
        ['61–90 days past due', 14, 300_000, '0.71%', 150_000],
        ['Over 90 days past due', 17, 1_050_000, '2.50%', 440_000],
      ],
      {
        period: 'As of December 31, 2025',
        meta: [
          { label: 'Past due total', value: '₱2,500,000.00' },
          { label: 'Past due ratio', value: '5.95%' },
          { label: 'Provision coverage', value: '30.0% of past due' },
        ],
        totals: ['Total', 1047, 42_000_000, '100.00%', 750_000],
        notes: [
          'Buckets follow the cooperative’s loan policy: past due begins one day after the scheduled amortization.',
          'Provisions follow CDA-prescribed rates: 5% for 31–60 days, 20% for 61–90 days and 50% for over 90 days, plus a general provision.',
          'Accounts over 90 days are endorsed to the Credit Committee for legal action or restructuring.',
        ],
        signatures: ['Jocelyn R. Fernandez · Loan Officer', 'Arnel P. Bautista · Finance Head', 'Rebecca V. Tolentino · General Manager'],
      },
    ),
    table: table(
      [col.id('Loan no.'), col.member('Borrower'), col.text('branch', 'Branch'), col.text('bucket', 'Bucket'), col.money('arrears', 'Arrears'), col.number('days', 'Days past due'), col.text('officer', 'Account officer'), col.status()],
      [
        { id: 'LN-2025-0472', member: 'Florante G. Estrada', branch: 'Branch 3 – Agoo', bucket: 'Over 90 days', arrears: 78_500, days: 112, officer: 'Jocelyn R. Fernandez', status: 'Delinquent' },
        { id: 'LN-2025-0469', member: 'Ricardo S. Agustin', branch: 'Branch 3 – Agoo', bucket: '61–90 days', arrears: 45_000, days: 68, officer: 'Jocelyn R. Fernandez', status: 'Past Due' },
        { id: 'LN-2025-0438', member: 'Emmanuel D. Padilla', branch: 'Branch 2 – Bauang', bucket: '31–60 days', arrears: 38_200, days: 41, officer: 'Paolo J. Reyes', status: 'Past Due' },
        { id: 'LN-2025-0421', member: 'Juan P. Santos', branch: 'Main Office', bucket: '1–30 days', arrears: 21_600, days: 12, officer: 'Jocelyn R. Fernandez', status: 'Watchlist' },
        { id: 'LN-2025-0484', member: 'Maria Elena B. Dela Cruz', branch: 'Main Office', bucket: '31–60 days', arrears: 12_450, days: 37, officer: 'Jocelyn R. Fernandez', status: 'Watchlist' },
        { id: 'LN-2025-0441', member: 'Rowena A. Marquez', branch: 'Branch 2 – Bauang', bucket: '1–30 days', arrears: 8_700, days: 8, officer: 'Paolo J. Reyes', status: 'Watchlist' },
      ],
      { readOnly: true, hideAdd: true, filters: [branchFilter(), statusFilter('Delinquent', 'Past Due', 'Watchlist')], exportName: 'delinquency-watchlist' },
    ),
    actions: ['report', 'print'],
  }),

  page('Reports & Analytics', '/reports/financial', 'Financial Reports', 'Income statement summary and chart of accounts for the year ended December 2025.', {
    kpis: [
      kpi('Total assets', '₱71.26M', '+₱9.10M YoY', 'Statement of financial position', 'default', 'up'),
      kpi('Total liabilities', '₱31.95M', 'Deposits and borrowings', 'Savings-led funding', 'warning', 'up'),
      kpi('Members’ equity', '₱37.00M', '51.9% of assets', 'Capital, reserves, surplus', 'positive', 'up'),
      kpi('Net surplus', '₱4.24M', '+17.5% YoY', 'Unaudited', 'positive', 'up'),
      kpi('Revenue YTD', '₱6.79M', 'Interest-led', 'Loans, fees, store', 'default', 'up'),
    ],
    charts: [
      {
        type: 'bar',
        title: 'Revenue and expenses, 2025',
        subtitle: 'Monthly figures in pesos',
        data: financialSeries,
        series: [
          { key: 'revenue', label: 'Revenue' },
          { key: 'expenses', label: 'Expenses' },
        ],
        currency: true,
      },
    ],
    report: report(
      'Financial Statements Summary',
      [{ label: 'Particular' }, { label: 'Amount', align: 'right', type: 'money' }],
      [
        ['Interest income – loans', 4_850_000],
        ['Service fees', 380_000],
        ['Store sales', 1_560_000],
      ],
      {
        subtitle: 'Statement of income and expenses (summary)',
        period: 'For the year ended December 31, 2025',
        meta: [
          { label: 'Basis', value: 'Unaudited · PFRS for SMEs' },
          { label: 'Prepared by', value: 'Finance & Accounting' },
        ],
        totals: ['Total revenue', 6_790_000],
        sections: [
          {
            heading: 'Less: operating expenses',
            rows: [
              ['Interest expense – deposits', 620_000],
              ['Salaries and benefits', 1_680_000],
              ['Provision for loan losses', 250_000],
            ],
            total: ['Total operating expenses', 2_550_000],
          },
          {
            heading: 'Surplus for the year',
            rows: [['Net surplus (unaudited)', 4_240_000]],
          },
        ],
        notes: [
          'Figures are unaudited and subject to year-end adjustments and external audit.',
          'The cooperative is tax-exempt on income from members; store sales are subject to VAT where applicable.',
          'Members’ equity comprises ₱35.00M share capital, ₱1.20M statutory reserve and ₱0.80M retained earnings.',
        ],
        signatures: ['Arnel P. Bautista · Finance Head', 'Lourdes T. Bacani · Treasurer', 'Rebecca V. Tolentino · General Manager'],
      },
    ),
    table: table(
      [col.text('code', 'Code', { type: 'mono' }), col.text('name', 'Account'), col.text('type', 'Type'), col.text('normal', 'Normal balance'), col.money('balance', 'Balance')],
      COA.map((a) => ({ id: a.code, code: a.code, name: a.name, type: a.type, normal: a.normal, balance: a.balance })),
      { readOnly: true, hideAdd: true, dense: true, filters: [{ key: 'type', label: 'Type', options: ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'] }], exportName: 'chart-of-accounts' },
    ),
    actions: ['report', 'print'],
  }),

  page('Reports & Analytics', '/reports/inventory', 'Inventory Reports', 'Inventory valuation, stock levels and movement log for the consumer store and warehouses.', {
    kpis: [
      kpi('Inventory value', '₱1.85M', '+₱120K YoY', 'Weighted average cost', 'default', 'up'),
      kpi('Low stock items', '3', 'Below reorder point', 'For replenishment', 'warning', 'up'),
      kpi('Out of stock', '1', 'Ballpen box of 12', 'Urgent purchase', 'danger', 'flat'),
      kpi('Stock turnover', '4.2×', 'Per year', 'Consumer store', 'positive', 'up'),
      kpi('Wastage this month', '₱12,480', '0.7% of sales', 'Damaged and expired', 'warning', 'down'),
    ],
    charts: [
      {
        type: 'bar',
        title: 'Stock value by category',
        subtitle: 'Sample SKUs valued at cost',
        data: inventoryByCategory,
        series: [{ key: 'value', label: 'Stock value (₱)' }],
        currency: true,
      },
    ],
    report: report(
      'Inventory Valuation Report',
      [{ label: 'Item' }, { label: 'On hand', align: 'right' }, { label: 'Unit' }, { label: 'Unit cost', align: 'right', type: 'money' }, { label: 'Total value', align: 'right', type: 'money' }],
      PRODUCTS.map((p) => [p.name, p.stock, p.unit, p.cost, p.stock * p.cost]),
      {
        period: 'As of December 31, 2025',
        meta: [
          { label: 'Warehouses', value: '3 (Main, Bauang, Agoo)' },
          { label: 'Valuation method', value: 'Weighted average cost' },
          { label: 'Last physical count', value: 'November 30, 2025' },
        ],
        totals: ['Total inventory value', '', '', '', inventoryValue],
        notes: [
          'Six SKUs showed system-versus-physical variances above tolerance during the November count; see audit finding AF-2025-012.',
          'Slow-moving items over 180 days are provided for at 25% of cost.',
          'All prices are exclusive of VAT where applicable.',
        ],
        signatures: ['Sheila M. Ramos · Inventory Officer', 'Marilou S. Fontanilla · Branch Manager', 'Arnel P. Bautista · Finance Head'],
      },
    ),
    table: table(
      [col.id('Reference'), col.date('date', 'Date'), col.text('product', 'Product'), col.text('type', 'Movement'), col.number('qty', 'Qty'), col.text('warehouse', 'Warehouse'), col.status()],
      [
        { id: 'SM-2025-1884', date: '2025-12-04', product: 'Premium Rice 25kg', type: 'Receipt', qty: 40, warehouse: 'Main Warehouse', status: 'Posted' },
        { id: 'SM-2025-1883', date: '2025-12-04', product: 'Canned Sardines 155g', type: 'Issue', qty: 48, warehouse: 'Main Warehouse', status: 'Posted' },
        { id: 'SM-2025-1882', date: '2025-12-03', product: 'Laundry Powder 1kg', type: 'Receipt', qty: 24, warehouse: 'Bauang Warehouse', status: 'Posted' },
        { id: 'SM-2025-1881', date: '2025-12-03', product: 'Cooking Oil 1L', type: 'Issue', qty: 18, warehouse: 'Main Warehouse', status: 'Posted' },
        { id: 'SM-2025-1880', date: '2025-12-02', product: 'Brown Sugar 1kg', type: 'Adjustment', qty: -3, warehouse: 'Agoo Warehouse', status: 'For Review' },
        { id: 'SM-2025-1879', date: '2025-12-02', product: 'Notebook 200 leaves', type: 'Issue', qty: 30, warehouse: 'Bauang Warehouse', status: 'Posted' },
        { id: 'SM-2025-1878', date: '2025-12-01', product: 'LED Bulb 9W', type: 'Receipt', qty: 50, warehouse: 'Main Warehouse', status: 'Posted' },
      ],
      { readOnly: true, hideAdd: true, filters: [{ key: 'type', label: 'Movement', options: ['Receipt', 'Issue', 'Adjustment'] }, statusFilter('Posted', 'For Review')], exportName: 'stock-movements' },
    ),
    actions: ['report', 'print'],
  }),

  page('Reports & Analytics', '/reports/sales', 'Sales Reports', 'Consumer store sales by category, top-selling items and daily averages for 2025.', {
    kpis: [
      kpi('Sales – December', '₱148,250', '+8.1% vs Nov', 'Net of returns', 'positive', 'up'),
      kpi('Sales – YTD', '₱1.56M', '12-month total', 'Consumer store', 'default', 'up'),
      kpi('Gross margin', '19.3%', '+0.4 pts YoY', 'Before operating costs', 'positive', 'up'),
      kpi('Receipts', '1,842', 'This month', 'POS transactions', 'default', 'up'),
      kpi('Average basket', '₱80.48', 'Per receipt', 'Across all categories', 'default', 'flat'),
    ],
    charts: [
      {
        type: 'bar',
        title: 'Store sales, 2025',
        subtitle: 'Monthly gross sales in pesos',
        data: salesSeries,
        series: [{ key: 'sales', label: 'Sales' }],
        currency: true,
      },
    ],
    report: report(
      'Sales Summary Report',
      [{ label: 'Category' }, { label: 'Receipts', align: 'right' }, { label: 'Gross sales', align: 'right', type: 'money' }, { label: 'Cost of goods', align: 'right', type: 'money' }, { label: 'Margin', align: 'right' }],
      [
        ['Grocery', 780, 62_400, 51_200, '17.9%'],
        ['Beverages', 402, 28_150, 22_100, '21.5%'],
        ['Household', 286, 22_800, 18_700, '18.0%'],
        ['School supplies', 154, 14_300, 11_200, '21.7%'],
        ['Health', 108, 9_600, 7_400, '22.9%'],
        ['Hardware', 112, 11_000, 9_000, '18.2%'],
      ],
      {
        period: 'December 2025',
        meta: [
          { label: 'Cash sales share', value: '87.4%' },
          { label: 'Average daily sales', value: '₱5,930' },
          { label: 'Returned goods', value: '₱3,120' },
        ],
        totals: ['Total', 1842, 148_250, 119_600, '19.3%'],
        notes: [
          'Sales figures are net of returns and exclusive of VAT where applicable.',
          'Cost of goods sold is valued at weighted average cost from the warehouse module.',
          'Members receive a 3% patronage discount on store purchases, recorded as a separate expense.',
        ],
        signatures: ['Marlon T. Cabrera · Cashier', 'Sheila M. Ramos · Inventory Officer', 'Arnel P. Bautista · Finance Head'],
      },
    ),
    table: table(
      [col.id('Rank'), col.text('product', 'Product'), col.text('category', 'Category'), col.number('qty', 'Qty sold (YTD)'), col.money('price', 'Unit price'), col.money('sales', 'Gross sales')],
      [
        { id: '1', product: 'Premium Rice 25kg', category: 'Grocery', qty: 312, price: 1420, sales: 443_040 },
        { id: '2', product: 'Canned Sardines 155g', category: 'Grocery', qty: 1846, price: 29, sales: 53_534 },
        { id: '3', product: 'Laundry Powder 1kg', category: 'Household', qty: 344, price: 89, sales: 30_616 },
        { id: '4', product: 'Instant Coffee 100g', category: 'Beverages', qty: 268, price: 105, sales: 28_140 },
        { id: '5', product: 'Notebook 200 leaves', category: 'School supplies', qty: 486, price: 45, sales: 21_870 },
        { id: '6', product: 'Bottled Water 500ml', category: 'Beverages', qty: 1402, price: 15, sales: 21_030 },
      ],
      { readOnly: true, hideAdd: true, exportName: 'top-selling-products' },
    ),
    actions: ['report', 'print'],
  }),

  page('Reports & Analytics', '/reports/branches', 'Branch Performance', 'Scorecard comparison of membership, savings, loans and collections across the three branches.', {
    kpis: [
      kpi('Branches', '3', '1 main office + 2 branches', 'La Union network', 'default', 'flat'),
      kpi('Members', '2,500', 'Main Office leads', 'All branches', 'default', 'up'),
      kpi('Savings', '₱18.50M', 'Main Office 60.8%', 'Member deposits', 'positive', 'up'),
      kpi('Loan portfolio', '₱42.00M', 'Main Office 59.2%', 'Gross balances', 'default', 'up'),
      kpi('Best collection', 'Agoo · 95.3%', 'December 2025', 'Branch efficiency', 'positive', 'up'),
    ],
    charts: [
      {
        type: 'bar',
        title: 'Savings and loans by branch',
        subtitle: 'December 2025 balances',
        data: BRANCHES.map((b) => ({ name: b.name, savings: b.savings, loans: b.loans })),
        series: [
          { key: 'savings', label: 'Savings' },
          { key: 'loans', label: 'Loans' },
        ],
        currency: true,
      },
    ],
    report: report(
      'Branch Performance Scorecard',
      [{ label: 'Branch' }, { label: 'Members', align: 'right' }, { label: 'Savings', align: 'right', type: 'money' }, { label: 'Loans', align: 'right', type: 'money' }, { label: 'Collections', align: 'right', type: 'money' }, { label: 'Rating', align: 'center' }],
      [
        ['Main Office – San Fernando City', 1420, 11_240_000, 24_860_000, 4_820_000, 'A'],
        ['Branch 2 – Bauang', 640, 4_180_000, 9_720_000, 2_060_000, 'B+'],
        ['Branch 3 – Agoo', 440, 3_080_000, 7_420_000, 1_620_000, 'A-'],
      ],
      {
        period: 'December 2025 · Consolidated',
        meta: [
          { label: 'Ranking basis', value: 'Composite scorecard: growth, quality, efficiency' },
          { label: 'Branch network', value: '1 main office + 2 branches' },
        ],
        totals: ['Total', 2500, 18_500_000, 42_000_000, 8_500_000, ''],
        notes: [
          'Ratings combine membership growth, portfolio-at-risk, collection efficiency and operational compliance, each weighted equally.',
          'All branches follow the same interest and dividend policies; differences reflect local market conditions.',
          'Agoo leads in collection efficiency despite the highest delinquency share, driven by agricultural loans.',
        ],
        signatures: ['Rebecca V. Tolentino · General Manager', 'Hon. Alfonso R. Valdez · Board Chair'],
      },
    ),
    actions: ['report', 'print'],
  }),

  page('Reports & Analytics', '/reports/audit', 'Audit Reports', 'Internal audit findings register, risk ratings and completed audit engagements for 2025.', {
    kpis: [
      kpi('Open findings', '3', '1 in progress', 'Across 4 audit areas', 'warning', 'flat'),
      kpi('High-risk findings', '1', 'Loan documentation', 'Immediate action', 'danger', 'up'),
      kpi('Resolved YTD', '9', '75% resolution rate', 'Closed with evidence', 'positive', 'up'),
      kpi('Last internal audit', 'Nov 28, 2025', 'Year-end audit scheduled', 'External: Jan 2026', 'default', 'flat'),
      kpi('Audit rating', 'Satisfactory', 'Improved from last year', 'Board assessment', 'positive', 'up'),
    ],
    charts: [
      {
        type: 'donut',
        title: 'Register findings by risk rating',
        subtitle: 'Open and recently resolved findings',
        data: riskMix,
        series: [{ key: 'value', label: 'Findings' }],
      },
    ],
    report: report(
      'Internal Audit Summary Report',
      [{ label: 'Reference' }, { label: 'Audit area' }, { label: 'Finding' }, { label: 'Risk', align: 'center' }, { label: 'Status', align: 'center' }],
      AUDIT_FINDINGS.map((f) => [f.id, f.area, f.finding, f.risk, f.status]),
      {
        period: 'January – November 2025',
        meta: [
          { label: 'Scope', value: 'All branches and departments' },
          { label: 'Fieldwork ended', value: 'November 28, 2025' },
          { label: 'Audit office', value: 'Audit & Compliance' },
        ],
        notes: [
          'Findings are ranked High, Medium or Low based on financial impact and likelihood.',
          'Management responses and target dates are tracked in the findings register; owners are accountable for closure.',
          'No fraud or material misstatement was identified during the period.',
        ],
        signatures: ['Internal Auditor · Audit & Compliance', 'Cecilia M. Panganiban · Audit Committee', 'Hon. Alfonso R. Valdez · Board Chair'],
      },
    ),
    table: table(
      [col.id('Engagement no.'), col.text('engagement', 'Engagement'), col.text('type', 'Type'), col.date('date', 'Date'), col.text('auditor', 'Auditor'), col.status()],
      [
        { id: 'AE-2025-04', engagement: 'Cash and treasury count', type: 'Surprise count', date: '2025-11-14', auditor: 'Audit & Compliance Office', status: 'Completed' },
        { id: 'AE-2025-03', engagement: 'Loan documentation review', type: 'Process audit', date: '2025-10-20', auditor: 'Audit & Compliance Office', status: 'Completed' },
        { id: 'AE-2025-02', engagement: 'Inventory count observation', type: 'Physical count', date: '2025-09-30', auditor: 'Audit & Compliance Office', status: 'Completed' },
        { id: 'AE-2025-01', engagement: 'External audit follow-up (FY 2024)', type: 'Compliance', date: '2025-08-15', auditor: 'Audit & Compliance Office', status: 'Completed' },
        { id: 'AE-2026-01', engagement: 'Year-end financial audit (FY 2025)', type: 'Financial audit', date: '2026-01-10', auditor: 'Tiu & Associates – External', status: 'Scheduled' },
      ],
      { readOnly: true, hideAdd: true, filters: [statusFilter('Completed', 'Scheduled', 'In Progress')], exportName: 'audit-engagements' },
    ),
    actions: ['report', 'print'],
  }),
]
