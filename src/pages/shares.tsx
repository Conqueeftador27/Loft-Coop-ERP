import type { PageConfig } from '../components/ModulePage'
import { MEMBERS, SHARE_ACCOUNTS } from '../data/demo'
import { branchFilter, col, kpi, page, statusFilter, table } from './helpers'

const MEMBER_NAMES = MEMBERS.map((m) => m.name)
const branchOf = (name: string) => MEMBERS.find((m) => m.name === name)?.branch ?? 'Main Office'

const PAYMENT_MODES = ['Salary deduction', 'Cash', 'Bank transfer', 'Check', 'Cash', 'Salary deduction', 'Bank transfer', 'Cash', 'Salary deduction', 'Cash']

const shareAccountRows = SHARE_ACCOUNTS.map((s, i) => ({
  id: s.id,
  member: s.member,
  branch: branchOf(s.member),
  subscribed: s.subscribed,
  paidUp: s.paidUp,
  certificates: s.certificates,
  paymentMode: PAYMENT_MODES[i % PAYMENT_MODES.length],
  lastPayment: s.lastPayment,
  status: s.status,
}))

/* Dividend lines shared by the table and the formal declaration report. */
const DIVIDEND_LINES = [
  { member: 'Maria Elena B. Dela Cruz', shareCapital: 485_000, status: 'Posted' },
  { member: 'Juan P. Santos', shareCapital: 312_000, status: 'Posted' },
  { member: 'Ana Marie C. Rosario', shareCapital: 268_500, status: 'Posted' },
  { member: 'Ricardo S. Agustin', shareCapital: 96_000, status: 'Pending' },
  { member: 'Lourdes T. Bacani', shareCapital: 572_000, status: 'Posted' },
  { member: 'Emmanuel D. Padilla', shareCapital: 214_000, status: 'Posted' },
  { member: 'Cristina M. Villanueva', shareCapital: 158_000, status: 'Pending' },
  { member: 'Florante G. Estrada', shareCapital: 42_000, status: 'For Approval' },
  { member: 'Rowena A. Marquez', shareCapital: 128_000, status: 'Posted' },
  { member: 'Teresita Q. Abad', shareCapital: 186_000, status: 'Posted' },
].map((line) => {
  const gross = Math.round(line.shareCapital * 0.052 * 100) / 100
  const tax = Math.round(gross * 0.2 * 100) / 100
  return { ...line, gross, tax, net: Math.round((gross - tax) * 100) / 100 }
})

export const SHARES_PAGES: PageConfig[] = [
  page('Share Capital', '/shares', 'Share Capital Overview', 'Cooperative-wide view of subscribed and paid-up share capital, shareholder counts, certificates and dividend posture.', {
    kpis: [
      kpi('Subscribed capital', '₱38.20M', '+6.1% YoY', 'Board ceiling ₱50.00M', 'default', 'up'),
      kpi('Paid-up capital', '₱35.00M', '+4.2% YTD', 'COA 3000 · Share Capital', 'positive', 'up'),
      kpi('Subscription balance', '₱3.20M', '8.4% of subscribed', 'Remaining installments', 'warning', 'flat'),
      kpi('Shareholders', '2,461', '+18 this month', 'Average ₱14,222 paid-up', 'default', 'up'),
      kpi('Dividend rate', '5.2%', 'CY 2025', 'Payable starting Dec 18', 'positive', 'up'),
    ],
    charts: [
      {
        type: 'area',
        title: 'Share capital growth',
        subtitle: 'Subscribed vs paid-up, Jan – Dec 2025',
        currency: true,
        data: [
          { month: 'Jan', subscribed: 35_600_000, paidUp: 32_400_000 },
          { month: 'Feb', subscribed: 35_900_000, paidUp: 32_700_000 },
          { month: 'Mar', subscribed: 36_100_000, paidUp: 32_950_000 },
          { month: 'Apr', subscribed: 36_300_000, paidUp: 33_200_000 },
          { month: 'May', subscribed: 36_500_000, paidUp: 33_400_000 },
          { month: 'Jun', subscribed: 36_800_000, paidUp: 33_650_000 },
          { month: 'Jul', subscribed: 37_000_000, paidUp: 33_850_000 },
          { month: 'Aug', subscribed: 37_200_000, paidUp: 34_100_000 },
          { month: 'Sep', subscribed: 37_500_000, paidUp: 34_350_000 },
          { month: 'Oct', subscribed: 37_800_000, paidUp: 34_600_000 },
          { month: 'Nov', subscribed: 38_000_000, paidUp: 34_800_000 },
          { month: 'Dec', subscribed: 38_200_000, paidUp: 35_000_000 },
        ],
        series: [
          { key: 'subscribed', label: 'Subscribed capital' },
          { key: 'paidUp', label: 'Paid-up capital' },
        ],
      },
      {
        type: 'donut',
        title: 'Paid-up capital by branch',
        subtitle: '₱35.00M total, Dec 2025',
        currency: true,
        xKey: 'name',
        data: [
          { name: 'Main Office', value: 19_880_000 },
          { name: 'Branch 2 – Bauang', value: 8_960_000 },
          { name: 'Branch 3 – Agoo', value: 6_160_000 },
        ],
        series: [{ key: 'value', label: 'Paid-up capital' }],
      },
    ],
    table: table(
      [
        col.id('Account no.'),
        col.member('Member'),
        col.money('subscribed', 'Subscribed'),
        col.money('paidUp', 'Paid-up'),
        col.number('certificates', 'Certificates'),
        col.date('lastPayment', 'Last payment'),
        col.status('status', 'Account status'),
      ],
      shareAccountRows,
      {
        addLabel: 'Open Share Account',
        filters: [statusFilter('Active', 'Restricted'), { key: 'paymentMode', label: 'Payment mode', options: ['Cash', 'Salary deduction', 'Bank transfer', 'Check'] }],
        searchKeys: ['id', 'member', 'paymentMode'],
        exportName: 'share-capital-overview',
        formFields: [
          { name: 'member', label: 'Member', type: 'select', options: MEMBER_NAMES, required: true },
          { name: 'subscribed', label: 'Subscribed capital (₱)', type: 'number', required: true },
          { name: 'paidUp', label: 'Initial paid-up (₱)', type: 'number' },
          { name: 'certificates', label: 'Certificates issued', type: 'number', defaultValue: 1 },
          { name: 'paymentMode', label: 'Payment mode', type: 'select', options: ['Cash', 'Salary deduction', 'Bank transfer', 'Check'] },
          { name: 'lastPayment', label: 'Last payment date', type: 'date' },
          { name: 'status', label: 'Account status', type: 'select', options: ['Active', 'Restricted'] },
          { name: 'remarks', label: 'Remarks', type: 'textarea' },
        ],
      },
    ),
    panels: [
      {
        title: 'Top shareholders',
        subtitle: 'By paid-up capital, Dec 2025',
        icon: 'check',
        items: [
          { title: 'Lourdes T. Bacani', meta: 'SC-0388 · Main Office', badge: '₱572,000', tone: 'positive' },
          { title: 'Maria Elena B. Dela Cruz', meta: 'SC-0001 · Main Office', badge: '₱485,000', tone: 'positive' },
          { title: 'Juan P. Santos', meta: 'SC-0114 · Main Office', badge: '₱312,000', tone: 'info' },
          { title: 'Ana Marie C. Rosario', meta: 'SC-0207 · Branch 2', badge: '₱268,500', tone: 'info' },
          { title: 'Emmanuel D. Padilla', meta: 'SC-0412 · Branch 2', badge: '₱214,000', tone: 'neutral' },
        ],
        footer: 'Full ranking is available in Share Capital Accounts',
      },
      {
        title: 'Share capital by branch',
        subtitle: 'Paid-up, Dec 2025',
        icon: 'shield',
        items: [
          { title: 'Main Office – San Fernando City', meta: '₱19.88M · 56.8%', badge: '1,420 members', tone: 'positive' },
          { title: 'Branch 2 – Bauang', meta: '₱8.96M · 25.6%', badge: '640 members', tone: 'info' },
          { title: 'Branch 3 – Agoo', meta: '₱6.16M · 17.6%', badge: '440 members', tone: 'warning' },
        ],
      },
      {
        title: 'Policy notes',
        subtitle: 'Share capital rules',
        icon: 'clock',
        items: [
          { title: 'Par value per share', meta: '₱100 · minimum 100 shares to vote', badge: 'By-laws', tone: 'info' },
          { title: 'Subscription ceiling', meta: '20% of total subscribed capital per member', badge: 'Cap', tone: 'neutral' },
          { title: 'Payment terms', meta: 'Cash, salary deduction, bank transfer or check', badge: 'Modes', tone: 'positive' },
          { title: 'Redemption hold', meta: 'Board approval required; 60-day processing', badge: 'Policy', tone: 'warning' },
        ],
      },
    ],
  }),

  page('Share Capital', '/shares/accounts', 'Share Capital Accounts', 'Member share ledgers with subscribed and paid-up balances, certificate counts and payment arrangements.', {
    kpis: [
      kpi('Share accounts', '3,148', '+32 this quarter', 'Sub-accounts and certificates', 'default', 'up'),
      kpi('Active accounts', '3,102', '98.5% of total', 'Regular standing', 'positive', 'up'),
      kpi('Restricted accounts', '31', 'Lien or suspended', 'Requires board clearance', 'warning', 'flat'),
      kpi('Average paid-up', '₱14,222', 'Per shareholder', '2,461 shareholders', 'default', 'flat'),
      kpi('Certificates issued', '4,812', '18 replaced this year', 'Stock certificates on file', 'default', 'up'),
    ],
    table: table(
      [
        col.id('Account no.'),
        col.member('Member'),
        col.text('branch', 'Branch'),
        col.money('subscribed', 'Subscribed'),
        col.money('paidUp', 'Paid-up'),
        col.number('certificates', 'Certificates'),
        col.text('paymentMode', 'Payment mode'),
        col.date('lastPayment', 'Last payment'),
        col.status('status', 'Account status'),
      ],
      shareAccountRows,
      {
        addLabel: 'Open Share Account',
        filters: [branchFilter(), statusFilter('Active', 'Restricted'), { key: 'paymentMode', label: 'Payment mode', options: ['Cash', 'Salary deduction', 'Bank transfer', 'Check'] }],
        searchKeys: ['id', 'member', 'branch', 'paymentMode'],
        exportName: 'share-capital-accounts',
        formFields: [
          { name: 'member', label: 'Member', type: 'select', options: MEMBER_NAMES, required: true },
          { name: 'branch', label: 'Branch', type: 'select', options: ['Main Office', 'Branch 2 – Bauang', 'Branch 3 – Agoo'], required: true },
          { name: 'subscribed', label: 'Subscribed capital (₱)', type: 'number', required: true },
          { name: 'paidUp', label: 'Initial paid-up (₱)', type: 'number' },
          { name: 'certificates', label: 'Certificates issued', type: 'number', defaultValue: 1 },
          { name: 'paymentMode', label: 'Payment mode', type: 'select', options: ['Cash', 'Salary deduction', 'Bank transfer', 'Check'] },
          { name: 'lastPayment', label: 'Last payment date', type: 'date' },
          { name: 'status', label: 'Account status', type: 'select', options: ['Active', 'Restricted'] },
        ],
      },
    ),
  }),

  page('Share Capital', '/shares/subscriptions', 'Share Subscriptions', 'Subscription agreements, amortization terms and approval status for additional share capital commitments.', {
    kpis: [
      kpi('Subscribed this month', '₱820,000', '+12.4% vs Nov', '38 subscriptions', 'positive', 'up'),
      kpi('Pending approval', '14', '5 with the board', 'Awaiting action', 'warning', 'flat'),
      kpi('Approved this quarter', '96', '₱4.10M total', 'Including renewals', 'positive', 'up'),
      kpi('Average subscription', '₱42,700', 'Per member', 'Trailing 12 months', 'default', 'flat'),
    ],
    table: table(
      [col.id('Subscription no.'), col.member('Member'), col.money('amount', 'Subscribed amount'), col.number('term', 'Term (months)'), col.money('monthly', 'Monthly amortization'), col.date('date', 'Subscription date'), col.text('branch', 'Branch'), col.status('status', 'Status')],
      [
        { id: 'SUB-2025-0188', member: 'Maria Elena B. Dela Cruz', amount: 50_000, term: 12, monthly: 4_166.67, date: '2025-11-28', branch: 'Main Office', status: 'Approved' },
        { id: 'SUB-2025-0187', member: 'Teresita Q. Abad', amount: 24_000, term: 12, monthly: 2_000, date: '2025-11-27', branch: 'Branch 3 – Agoo', status: 'For Approval' },
        { id: 'SUB-2025-0186', member: 'Emmanuel D. Padilla', amount: 36_000, term: 24, monthly: 1_500, date: '2025-11-25', branch: 'Branch 2 – Bauang', status: 'Approved' },
        { id: 'SUB-2025-0185', member: 'Rowena A. Marquez', amount: 18_000, term: 12, monthly: 1_500, date: '2025-11-22', branch: 'Branch 2 – Bauang', status: 'Pending' },
        { id: 'SUB-2025-0184', member: 'Mark Anthony V. Soriano', amount: 10_000, term: 10, monthly: 1_000, date: '2025-11-20', branch: 'Main Office', status: 'Pending' },
        { id: 'SUB-2025-0183', member: 'Lourdes T. Bacani', amount: 120_000, term: 24, monthly: 5_000, date: '2025-11-18', branch: 'Main Office', status: 'Approved' },
        { id: 'SUB-2025-0182', member: 'Ricardo S. Agustin', amount: 15_000, term: 12, monthly: 1_250, date: '2025-11-15', branch: 'Branch 3 – Agoo', status: 'Approved' },
        { id: 'SUB-2025-0181', member: 'Cristina M. Villanueva', amount: 20_000, term: 12, monthly: 1_666.67, date: '2025-11-10', branch: 'Main Office', status: 'Posted' },
      ],
      {
        addLabel: 'New Subscription',
        filters: [branchFilter(), statusFilter('Approved', 'Pending', 'For Approval', 'Posted')],
        searchKeys: ['id', 'member', 'branch'],
        exportName: 'share-subscriptions',
        formFields: [
          { name: 'member', label: 'Member', type: 'select', options: MEMBER_NAMES, required: true },
          { name: 'amount', label: 'Subscribed amount (₱)', type: 'number', required: true },
          { name: 'term', label: 'Term (months)', type: 'select', options: ['6', '10', '12', '24', '36'] },
          { name: 'monthly', label: 'Monthly amortization (₱)', type: 'number' },
          { name: 'date', label: 'Subscription date', type: 'date' },
          { name: 'branch', label: 'Branch', type: 'select', options: ['Main Office', 'Branch 2 – Bauang', 'Branch 3 – Agoo'] },
          { name: 'status', label: 'Status', type: 'select', options: ['Approved', 'Pending', 'For Approval'] },
          { name: 'remarks', label: 'Remarks', type: 'textarea' },
        ],
      },
    ),
  }),

  page('Share Capital', '/shares/contributions', 'Capital Contributions', 'Daily share capital collections posted per member with official receipt numbers, payment modes and posting status.', {
    kpis: [
      kpi('Contributions this month', '₱1.25M', '+8.6% vs Nov', '318 receipts posted', 'positive', 'up'),
      kpi('Transactions posted', '318', 'All branches', 'December to date', 'default', 'up'),
      kpi('Average contribution', '₱3,931', 'Per receipt', 'Cash and salary deduction', 'default', 'flat'),
      kpi('Reversed receipts', '2', '₱4,000 value', 'Under review', 'danger', 'flat'),
    ],
    table: table(
      [col.id('OR number'), col.date('date', 'Date'), col.member('Member'), col.money('amount', 'Amount'), col.text('mode', 'Payment mode'), col.text('branch', 'Branch'), col.text('receivedBy', 'Received by'), col.status('status', 'Posting')],
      [
        { id: 'OR-448212', date: '2025-12-05', member: 'Maria Elena B. Dela Cruz', amount: 5_000, mode: 'Cash', branch: branchOf('Maria Elena B. Dela Cruz'), receivedBy: 'Marlon T. Cabrera', status: 'Posted' },
        { id: 'OR-448211', date: '2025-12-05', member: 'Juan P. Santos', amount: 8_000, mode: 'Bank transfer', branch: branchOf('Juan P. Santos'), receivedBy: 'Marlon T. Cabrera', status: 'Posted' },
        { id: 'OR-448210', date: '2025-12-05', member: 'Teresita Q. Abad', amount: 3_000, mode: 'Cash', branch: branchOf('Teresita Q. Abad'), receivedBy: 'Marilou S. Fontanilla', status: 'Posted' },
        { id: 'OR-448209', date: '2025-12-04', member: 'Emmanuel D. Padilla', amount: 2_500, mode: 'Salary deduction', branch: branchOf('Emmanuel D. Padilla'), receivedBy: 'Dennis M. Olario', status: 'Posted' },
        { id: 'OR-448208', date: '2025-12-04', member: 'Rowena A. Marquez', amount: 1_500, mode: 'GCash', branch: branchOf('Rowena A. Marquez'), receivedBy: 'Dennis M. Olario', status: 'Pending' },
        { id: 'OR-448207', date: '2025-12-04', member: 'Lourdes T. Bacani', amount: 12_000, mode: 'Check', branch: branchOf('Lourdes T. Bacani'), receivedBy: 'Marlon T. Cabrera', status: 'Posted' },
        { id: 'OR-448206', date: '2025-12-03', member: 'Ricardo S. Agustin', amount: 2_000, mode: 'Cash', branch: branchOf('Ricardo S. Agustin'), receivedBy: 'Marilou S. Fontanilla', status: 'Posted' },
        { id: 'OR-448205', date: '2025-12-03', member: 'Cristina M. Villanueva', amount: 4_000, mode: 'Cash', branch: branchOf('Cristina M. Villanueva'), receivedBy: 'Marlon T. Cabrera', status: 'Reversed' },
      ],
      {
        addLabel: 'Post Contribution',
        filters: [branchFilter(), statusFilter('Posted', 'Pending', 'Reversed'), { key: 'mode', label: 'Mode', options: ['Cash', 'Bank transfer', 'Salary deduction', 'GCash', 'Check'] }],
        searchKeys: ['id', 'member', 'branch', 'mode', 'receivedBy'],
        exportName: 'capital-contributions',
        formFields: [
          { name: 'member', label: 'Member', type: 'select', options: MEMBER_NAMES, required: true },
          { name: 'amount', label: 'Amount (₱)', type: 'number', required: true },
          { name: 'date', label: 'Payment date', type: 'date' },
          { name: 'mode', label: 'Payment mode', type: 'select', options: ['Cash', 'Bank transfer', 'Salary deduction', 'GCash', 'Check'] },
          { name: 'branch', label: 'Branch', type: 'select', options: ['Main Office', 'Branch 2 – Bauang', 'Branch 3 – Agoo'] },
          { name: 'receivedBy', label: 'Received by', type: 'text', placeholder: 'Teller name' },
          { name: 'status', label: 'Posting status', type: 'select', options: ['Posted', 'Pending'] },
          { name: 'remarks', label: 'Remarks', type: 'textarea' },
        ],
      },
    ),
  }),

  page('Share Capital', '/shares/build-up', 'Capital Build-Up', 'Capital build-up program tracking member commitments against targets with monthly collection performance.', {
    kpis: [
      kpi('Program target 2025', '₱5.00M', 'Board-approved', 'Capital build-up program', 'default', 'flat'),
      kpi('Collected YTD', '₱4.38M', '87.6% of target', '1,940 members enrolled', 'positive', 'up'),
      kpi('Average monthly', '₱365,000', 'Jan – Dec 2025', 'Across all branches', 'default', 'up'),
      kpi('Completed accounts', '412', '21.2% of enrollees', 'Fully paid subscriptions', 'positive', 'up'),
    ],
    charts: [
      {
        type: 'bar',
        title: 'Monthly capital build-up',
        subtitle: 'Collections vs monthly target, 2025',
        currency: true,
        data: [
          { month: 'Jan', collections: 310_000, target: 400_000 },
          { month: 'Feb', collections: 295_000, target: 400_000 },
          { month: 'Mar', collections: 342_000, target: 400_000 },
          { month: 'Apr', collections: 368_000, target: 400_000 },
          { month: 'May', collections: 355_000, target: 400_000 },
          { month: 'Jun', collections: 390_000, target: 400_000 },
          { month: 'Jul', collections: 372_000, target: 400_000 },
          { month: 'Aug', collections: 401_000, target: 400_000 },
          { month: 'Sep', collections: 386_000, target: 400_000 },
          { month: 'Oct', collections: 410_000, target: 400_000 },
          { month: 'Nov', collections: 398_000, target: 400_000 },
          { month: 'Dec', collections: 353_000, target: 400_000 },
        ],
        series: [
          { key: 'collections', label: 'Collections' },
          { key: 'target', label: 'Monthly target' },
        ],
      },
    ],
    table: table(
      [col.id('Build-up no.'), col.member('Member'), col.text('branch', 'Branch'), col.money('target', 'Target'), col.money('paid', 'Paid to date'), col.percent('progress', 'Progress'), col.money('monthly', 'Monthly schedule'), col.date('started', 'Started'), col.status('status', 'Standing')],
      SHARE_ACCOUNTS.map((s) => {
        const m = MEMBERS.find((x) => x.name === s.member)
        return {
          id: `BU-${s.id.slice(3)}`,
          member: s.member,
          branch: m?.branch ?? 'Main Office',
          target: s.subscribed,
          paid: s.paidUp,
          progress: Number(((s.paidUp / s.subscribed) * 100).toFixed(1)),
          monthly: Math.max(500, Math.round((s.subscribed * 0.02) / 500) * 500),
          started: m?.joined ?? '2020-01-01',
          status: s.status === 'Restricted' ? 'Restricted' : 'Active',
        }
      }),
      {
        addLabel: 'Enroll in Build-Up',
        filters: [branchFilter(), statusFilter('Active', 'Restricted')],
        searchKeys: ['id', 'member', 'branch'],
        exportName: 'capital-build-up',
        formFields: [
          { name: 'member', label: 'Member', type: 'select', options: MEMBER_NAMES, required: true },
          { name: 'target', label: 'Target amount (₱)', type: 'number', required: true },
          { name: 'monthly', label: 'Monthly schedule (₱)', type: 'number' },
          { name: 'started', label: 'Start date', type: 'date' },
          { name: 'paymentMode', label: 'Payment mode', type: 'select', options: ['Salary deduction', 'Cash', 'Bank transfer'] },
          { name: 'status', label: 'Standing', type: 'select', options: ['Active', 'Restricted'] },
          { name: 'remarks', label: 'Remarks', type: 'textarea' },
        ],
      },
    ),
  }),

  page('Share Capital', '/shares/transfers', 'Share Transfers', 'Certificate transfers between members with valuation, reason and board approval tracking.', {
    kpis: [
      kpi('Transfers this year', '18', '+4 vs 2024', 'Certificates transferred', 'default', 'up'),
      kpi('Value transferred', '₱1.42M', 'Average ₱78,889', 'Approved transfers only', 'positive', 'up'),
      kpi('For board approval', '3', '₱182,000 value', 'Next board meeting Dec 12', 'warning', 'flat'),
      kpi('Rejected or withdrawn', '1', 'Incomplete requirements', 'This year', 'danger', 'down'),
    ],
    table: table(
      [col.id('Transfer no.'), col.member('From member', 'fromMember'), col.member('To member', 'toMember'), col.number('certificates', 'Certificates'), col.money('amount', 'Transfer value'), col.date('date', 'Requested'), col.text('reason', 'Reason'), col.status('status', 'Approval')],
      [
        { id: 'ST-2025-0042', fromMember: 'Lourdes T. Bacani', toMember: 'Maria Elena B. Dela Cruz', certificates: 2, amount: 96_000, date: '2025-12-02', reason: 'Estate planning', status: 'For Approval' },
        { id: 'ST-2025-0041', fromMember: 'Juan P. Santos', toMember: 'Emmanuel D. Padilla', certificates: 1, amount: 32_000, date: '2025-11-28', reason: 'Capital reallocation', status: 'Approved' },
        { id: 'ST-2025-0040', fromMember: 'Benjamin L. Dinglasan', toMember: 'Rowena A. Marquez', certificates: 2, amount: 64_000, date: '2025-11-20', reason: 'Membership withdrawal', status: 'Approved' },
        { id: 'ST-2025-0039', fromMember: 'Florante G. Estrada', toMember: 'Ricardo S. Agustin', certificates: 1, amount: 21_000, date: '2025-11-15', reason: 'Account settlement', status: 'Pending' },
        { id: 'ST-2025-0038', fromMember: 'Cristina M. Villanueva', toMember: 'Teresita Q. Abad', certificates: 1, amount: 30_000, date: '2025-11-08', reason: 'Family transfer', status: 'Approved' },
        { id: 'ST-2025-0037', fromMember: 'Ana Marie C. Rosario', toMember: 'Juan P. Santos', certificates: 1, amount: 25_000, date: '2025-10-30', reason: 'Relocation', status: 'Pending' },
        { id: 'ST-2025-0036', fromMember: 'Mark Anthony V. Soriano', toMember: 'Emmanuel D. Padilla', certificates: 1, amount: 8_000, date: '2025-10-22', reason: 'Withdrawal preparation', status: 'Rejected' },
      ],
      {
        addLabel: 'New Transfer',
        filters: [statusFilter('Approved', 'For Approval', 'Pending', 'Rejected'), { key: 'reason', label: 'Reason', options: ['Estate planning', 'Capital reallocation', 'Membership withdrawal', 'Account settlement', 'Family transfer', 'Relocation', 'Withdrawal preparation'] }],
        searchKeys: ['id', 'fromMember', 'toMember', 'reason'],
        exportName: 'share-transfers',
        formFields: [
          { name: 'fromMember', label: 'From member', type: 'select', options: MEMBER_NAMES, required: true },
          { name: 'toMember', label: 'To member', type: 'select', options: MEMBER_NAMES, required: true },
          { name: 'certificates', label: 'Certificates', type: 'number', required: true },
          { name: 'amount', label: 'Transfer value (₱)', type: 'number', required: true },
          { name: 'reason', label: 'Reason', type: 'select', options: ['Estate planning', 'Capital reallocation', 'Membership withdrawal', 'Account settlement', 'Family transfer', 'Relocation'] },
          { name: 'boardResolution', label: 'Board resolution no.', type: 'text', placeholder: 'e.g. BR-2025-041' },
          { name: 'date', label: 'Date requested', type: 'date' },
          { name: 'remarks', label: 'Remarks', type: 'textarea' },
        ],
      },
    ),
  }),

  page('Share Capital', '/shares/redemption', 'Share Redemption', 'Redemption requests for withdrawn, retired, suspended or deceased members with board clearance and check release.', {
    kpis: [
      kpi('Requests this year', '26', '₱1.42M total value', 'All branches', 'default', 'flat'),
      kpi('For approval', '5', '₱312,000 pending', 'Board action required', 'warning', 'flat'),
      kpi('Released this year', '₱1.08M', '18 requests', 'Checks issued', 'positive', 'up'),
      kpi('Average processing', '9.2 days', 'Target ≤ 15 days', 'Within policy', 'positive', 'up'),
    ],
    table: table(
      [col.id('Request no.'), col.member('Member'), col.number('certificates', 'Certificates'), col.money('amount', 'Redemption value'), col.date('requested', 'Requested'), col.text('reason', 'Reason'), col.text('checkNo', 'Check no.', { type: 'mono' }), col.status('status', 'Status')],
      [
        { id: 'SR-2025-0088', member: 'Benjamin L. Dinglasan', certificates: 2, amount: 16_000, requested: '2025-12-03', reason: 'Voluntary withdrawal', checkNo: '—', status: 'For Approval' },
        { id: 'SR-2025-0087', member: 'Florante G. Estrada', certificates: 1, amount: 14_000, requested: '2025-11-29', reason: 'Suspension', checkNo: '—', status: 'Pending' },
        { id: 'SR-2025-0086', member: 'Mark Anthony V. Soriano', certificates: 1, amount: 8_000, requested: '2025-11-25', reason: 'Membership withdrawal', checkNo: 'CHK-220145', status: 'Released' },
        { id: 'SR-2025-0085', member: 'Teresita Q. Abad', certificates: 1, amount: 31_000, requested: '2025-11-18', reason: 'Death benefit (beneficiary)', checkNo: 'CHK-220144', status: 'Released' },
        { id: 'SR-2025-0084', member: 'Benjamin L. Dinglasan', certificates: 2, amount: 16_000, requested: '2025-11-02', reason: 'Retirement', checkNo: 'CHK-220141', status: 'Released' },
        { id: 'SR-2025-0083', member: 'Ricardo S. Agustin', certificates: 1, amount: 9_600, requested: '2025-10-20', reason: 'Partial withdrawal', checkNo: 'CHK-220138', status: 'Released' },
        { id: 'SR-2025-0082', member: 'Rowena A. Marquez', certificates: 1, amount: 12_800, requested: '2025-10-08', reason: 'Membership withdrawal', checkNo: '—', status: 'Cancelled' },
        { id: 'SR-2025-0081', member: 'Juan P. Santos', certificates: 1, amount: 20_000, requested: '2025-09-30', reason: 'Partial withdrawal', checkNo: 'CHK-220132', status: 'Released' },
      ],
      {
        addLabel: 'New Redemption Request',
        filters: [statusFilter('Released', 'For Approval', 'Pending', 'Cancelled'), { key: 'reason', label: 'Reason', options: ['Voluntary withdrawal', 'Suspension', 'Membership withdrawal', 'Death benefit (beneficiary)', 'Retirement', 'Partial withdrawal'] }],
        searchKeys: ['id', 'member', 'reason', 'checkNo'],
        exportName: 'share-redemptions',
        formFields: [
          { name: 'member', label: 'Member', type: 'select', options: MEMBER_NAMES, required: true },
          { name: 'certificates', label: 'Certificates redeemed', type: 'number', required: true },
          { name: 'amount', label: 'Redemption value (₱)', type: 'number', required: true },
          { name: 'reason', label: 'Reason', type: 'select', options: ['Voluntary withdrawal', 'Suspension', 'Membership withdrawal', 'Death benefit (beneficiary)', 'Retirement', 'Partial withdrawal'] },
          { name: 'requested', label: 'Date requested', type: 'date' },
          { name: 'checkNo', label: 'Check no.', type: 'text', placeholder: 'CHK-000000' },
          { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'For Approval', 'Released'] },
          { name: 'remarks', label: 'Remarks', type: 'textarea' },
        ],
      },
    ),
    panels: [
      {
        title: 'Redemption policy notes',
        subtitle: 'By-laws and board rules',
        icon: 'shield',
        items: [
          { title: 'Eligibility', meta: 'At least 1 year of membership and no outstanding loans', badge: 'Rule', tone: 'info' },
          { title: 'Board approval', meta: 'All redemptions reviewed quarterly by the board', badge: 'Required', tone: 'warning' },
          { title: 'Offsetting', meta: 'Outstanding loan balances are deducted from proceeds', badge: 'Policy', tone: 'neutral' },
          { title: 'Certificate surrender', meta: 'Original stock certificates must be returned', badge: 'Document', tone: 'positive' },
        ],
      },
    ],
  }),

  page('Share Capital', '/shares/dividends', 'Dividends', 'Annual cash dividend declaration on share capital with per-member posting, withholding tax and formal board report.', {
    kpis: [
      kpi('Dividend rate', '5.2%', 'Per share, CY 2025', 'Board Resolution 2025-118', 'positive', 'up'),
      kpi('Total dividend declared', '₱1.82M', '5.2% × ₱35.00M', 'Declared Nov 28, 2025', 'default', 'up'),
      kpi('Withholding tax', '₱364,000', '20% final tax', 'Remitted to BIR', 'warning', 'flat'),
      kpi('Net payable', '₱1.456M', 'Members and beneficiaries', 'Released Dec 18, 2025', 'positive', 'up'),
      kpi('Members covered', '2,461', 'All active shareholders', 'Including 36 institutional', 'default', 'flat'),
    ],
    charts: [
      {
        type: 'bar',
        title: 'Dividend declaration history',
        subtitle: 'Gross cash dividends, 2021 – 2025',
        currency: true,
        xKey: 'year',
        data: [
          { year: '2021', declared: 980_000 },
          { year: '2022', declared: 1_120_000 },
          { year: '2023', declared: 1_330_000 },
          { year: '2024', declared: 1_575_000 },
          { year: '2025', declared: 1_820_000 },
        ],
        series: [{ key: 'declared', label: 'Dividend declared' }],
      },
    ],
    actions: ['report', 'print'],
    report: {
      title: 'Dividend Declaration Report',
      subtitle: 'Cash dividend on share capital – 5.2% per share',
      period: 'For calendar year 2025 · Paid-up capital as of record date Nov 15, 2025',
      meta: [
        { label: 'Board resolution', value: 'No. 2025-118' },
        { label: 'Declaration date', value: 'Nov 28, 2025' },
        { label: 'Record date', value: 'Nov 15, 2025' },
        { label: 'Payment date', value: 'Dec 18, 2025' },
      ],
      columns: [
        { label: 'Member' },
        { label: 'Paid-up capital', align: 'right', type: 'money' },
        { label: 'Gross dividend', align: 'right', type: 'money' },
        { label: '20% final tax', align: 'right', type: 'money' },
        { label: 'Net dividend', align: 'right', type: 'money' },
      ],
      rows: DIVIDEND_LINES.map((d) => [d.member, d.shareCapital, d.gross, d.tax, d.net]),
      totals: ['TOTAL – 10 accounts listed', 2_461_500, 127_998, 25_599.6, 102_398.4],
      sections: [
        {
          heading: 'Declaration summary',
          rows: [
            ['Total paid-up capital (all shareholders)', '', '', '', 35_000_000],
            ['Dividend rate per share', '', '', '', '5.2%'],
            ['Total dividend declared', '', '', '', 1_820_000],
            ['20% final withholding tax', '', '', '', 364_000],
            ['Net dividend payable', '', '', '', 1_456_000],
          ],
        },
      ],
      notes: [
        'Dividend rate of 5.2% per share approved by the Board of Directors under Resolution No. 2025-118.',
        'Computed on paid-up share capital standing as of the record date, Nov 15, 2025.',
        '20% final withholding tax applied per member account; net amount is credited to savings or claimed at the teller.',
        'Amounts are rounded to the nearest centavo; unclaimed dividends are held in a payable account.',
        'Demo document generated from sample data – not an official BIR document or audited financial statement.',
      ],
      signatures: ['Arnel P. Bautista · Finance & Accounting Head', 'Lourdes T. Bacani · Treasurer', 'Rebecca V. Tolentino · General Manager'],
    },
    table: table(
      [col.id('Posting no.'), col.member('Member'), col.text('branch', 'Branch'), col.money('shareCapital', 'Share capital'), col.money('gross', 'Gross dividend'), col.money('tax', '20% tax'), col.money('net', 'Net dividend'), col.date('date', 'Date posted'), col.status('status', 'Status')],
      DIVIDEND_LINES.map((d, i) => ({
        id: `DIV-2025-${1201 - i}`,
        member: d.member,
        branch: branchOf(d.member),
        shareCapital: d.shareCapital,
        gross: d.gross,
        tax: d.tax,
        net: d.net,
        date: '2025-12-18',
        status: d.status,
      })),
      {
        addLabel: 'Declare Dividend',
        filters: [branchFilter(), statusFilter('Posted', 'Pending', 'For Approval', 'Released')],
        searchKeys: ['id', 'member', 'branch'],
        exportName: 'dividend-postings',
        formFields: [
          { name: 'member', label: 'Member', type: 'select', options: MEMBER_NAMES, required: true },
          { name: 'shareCapital', label: 'Share capital (₱)', type: 'number', required: true },
          { name: 'rate', label: 'Dividend rate (%)', type: 'number', defaultValue: 5.2 },
          { name: 'date', label: 'Date declared', type: 'date' },
          { name: 'paymentMode', label: 'Payment mode', type: 'select', options: ['Credit to savings', 'Check', 'Cash'] },
          { name: 'status', label: 'Status', type: 'select', options: ['Posted', 'Pending', 'For Approval'] },
          { name: 'remarks', label: 'Remarks', type: 'textarea' },
        ],
      },
    ),
    panels: [
      {
        title: 'Dividend policy',
        subtitle: 'CY 2025 declaration',
        icon: 'calendar',
        items: [
          { title: 'Rate declaration', meta: '5.2% approved by the Board on Nov 28, 2025', badge: 'Resolution', tone: 'info' },
          { title: 'Record date', meta: 'Paid-up balance as of Nov 15, 2025', badge: 'Nov 15', tone: 'neutral' },
          { title: 'Withholding', meta: '20% final tax on cash dividends', badge: 'Tax', tone: 'warning' },
          { title: 'Release', meta: 'Credited to savings or claimed at the teller', badge: 'Dec 18', tone: 'positive' },
        ],
      },
    ],
  }),

  page('Share Capital', '/shares/patronage', 'Patronage Refunds', 'Patronage refund allocation based on member business volume with loans, savings and store patronage weights.', {
    kpis: [
      kpi('Refund pool CY 2025', '₱860,000', 'Board-approved', 'Net surplus allocation', 'default', 'up'),
      kpi('Members eligible', '2,102', '84.1% of members', 'With patronage activity', 'positive', 'up'),
      kpi('Average refund', '₱409', 'Per eligible member', 'Weighted by patronage', 'default', 'flat'),
      kpi('Released to date', '₱712,000', '82.8% of pool', 'Savings credit and checks', 'positive', 'up'),
      kpi('Unclaimed', '₱148,000', '148 members', 'For follow-up', 'warning', 'down'),
    ],
    charts: [
      {
        type: 'donut',
        title: 'Refund allocation by business line',
        subtitle: '₱860,000 pool, CY 2025',
        currency: true,
        xKey: 'name',
        data: [
          { name: 'Loans', value: 395_600 },
          { name: 'Savings', value: 189_200 },
          { name: 'Consumer store', value: 275_200 },
        ],
        series: [{ key: 'value', label: 'Patronage refund' }],
      },
    ],
    table: table(
      [col.id('Refund no.'), col.member('Member'), col.text('branch', 'Branch'), col.money('loanInterest', 'Loan interest paid'), col.money('savingsInterest', 'Savings interest'), col.money('storePurchases', 'Store purchases'), col.money('refund', 'Patronage refund'), col.text('mode', 'Release mode'), col.status('status', 'Status')],
      [
        { id: 'PR-2025-0412', member: 'Maria Elena B. Dela Cruz', branch: branchOf('Maria Elena B. Dela Cruz'), loanInterest: 12_480, savingsInterest: 6_540, storePurchases: 18_200, refund: 3_420, mode: 'Credit to savings', status: 'Posted' },
        { id: 'PR-2025-0411', member: 'Juan P. Santos', branch: branchOf('Juan P. Santos'), loanInterest: 28_600, savingsInterest: 4_210, storePurchases: 9_800, refund: 4_180, mode: 'Check', status: 'Posted' },
        { id: 'PR-2025-0410', member: 'Ana Marie C. Rosario', branch: branchOf('Ana Marie C. Rosario'), loanInterest: 6_540, savingsInterest: 3_860, storePurchases: 5_400, refund: 1_560, mode: 'Credit to savings', status: 'Posted' },
        { id: 'PR-2025-0409', member: 'Lourdes T. Bacani', branch: branchOf('Lourdes T. Bacani'), loanInterest: 0, savingsInterest: 8_540, storePurchases: 12_100, refund: 2_090, mode: 'Credit to savings', status: 'Posted' },
        { id: 'PR-2025-0408', member: 'Emmanuel D. Padilla', branch: branchOf('Emmanuel D. Padilla'), loanInterest: 17_600, savingsInterest: 2_440, storePurchases: 7_300, refund: 2_730, mode: 'Check', status: 'Pending' },
        { id: 'PR-2025-0407', member: 'Rowena A. Marquez', branch: branchOf('Rowena A. Marquez'), loanInterest: 9_240, savingsInterest: 1_910, storePurchases: 4_200, refund: 1_530, mode: 'Credit to savings', status: 'Posted' },
        { id: 'PR-2025-0406', member: 'Teresita Q. Abad', branch: branchOf('Teresita Q. Abad'), loanInterest: 14_300, savingsInterest: 2_220, storePurchases: 8_900, refund: 2_540, mode: 'Check', status: 'For Approval' },
        { id: 'PR-2025-0405', member: 'Florante G. Estrada', branch: branchOf('Florante G. Estrada'), loanInterest: 5_260, savingsInterest: 320, storePurchases: 1_100, refund: 660, mode: 'Cash', status: 'Pending' },
      ],
      {
        addLabel: 'Release Refund',
        filters: [branchFilter(), statusFilter('Posted', 'Pending', 'For Approval'), { key: 'mode', label: 'Release mode', options: ['Credit to savings', 'Check', 'Cash'] }],
        searchKeys: ['id', 'member', 'branch', 'mode'],
        exportName: 'patronage-refunds',
        formFields: [
          { name: 'member', label: 'Member', type: 'select', options: MEMBER_NAMES, required: true },
          { name: 'loanInterest', label: 'Loan interest paid (₱)', type: 'number' },
          { name: 'savingsInterest', label: 'Savings interest earned (₱)', type: 'number' },
          { name: 'storePurchases', label: 'Store purchases (₱)', type: 'number' },
          { name: 'refund', label: 'Patronage refund (₱)', type: 'number', required: true },
          { name: 'mode', label: 'Release mode', type: 'select', options: ['Credit to savings', 'Check', 'Cash'] },
          { name: 'date', label: 'Date released', type: 'date' },
          { name: 'remarks', label: 'Remarks', type: 'textarea' },
        ],
      },
    ),
  }),
]
