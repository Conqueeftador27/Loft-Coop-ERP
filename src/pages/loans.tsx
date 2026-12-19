import type { PageConfig } from '../components/ModulePage'
import { LOANS, LOAN_PRODUCTS } from '../data/demo'
import { branchFilter, col, kpi, page, report, statusFilter, table } from './helpers'

const loanRows = LOANS.map((l) => ({
  id: l.id,
  member: l.member,
  product: l.product,
  principal: l.principal,
  applied: l.applied,
  released: l.released,
  balance: l.balance,
  rate: l.rate,
  term: l.term,
  amortization: l.amortization,
  status: l.status,
  approval: l.approval,
  disbursement: l.disbursement,
  branch: l.branch,
  purpose: l.purpose,
}))

export const LOAN_PAGES: PageConfig[] = [
  page('Loan Management', '/loans', 'Loan Dashboard', 'Portfolio health, releases, collections and delinquency at a glance.', {
    kpis: [
      kpi('Outstanding portfolio', '₱42.00M', '+3.1% MoM', '1,047 active loans', 'default', 'up'),
      kpi('Releases this month', '₱3.24M', '68 loans', 'Main + 2 branches', 'positive', 'up'),
      kpi('Collections this month', '₱8.50M', '96.4% efficiency', 'Target ₱8.80M', 'positive', 'up'),
      kpi('Past due', '₱2.50M', '5.95% PAR', 'Policy cap 8%', 'warning', 'down'),
      kpi('Pending approvals', '5', '2 high priority', 'Awaiting credit committee', 'warning'),
    ],
    charts: [
      { type: 'area', title: 'Portfolio trend', subtitle: 'Outstanding balance, Jan–Dec 2025', currency: true, data: [{ month: 'Jan', loans: 34_200_000 }, { month: 'Feb', loans: 35_100_000 }, { month: 'Mar', loans: 36_000_000 }, { month: 'Apr', loans: 36_800_000 }, { month: 'May', loans: 37_700_000 }, { month: 'Jun', loans: 38_400_000 }, { month: 'Jul', loans: 39_200_000 }, { month: 'Aug', loans: 39_900_000 }, { month: 'Sep', loans: 40_600_000 }, { month: 'Oct', loans: 41_200_000 }, { month: 'Nov', loans: 41_700_000 }, { month: 'Dec', loans: 42_000_000 }], series: [{ key: 'loans', label: 'Portfolio', color: '#0ea5e9' }] },
      { type: 'bar', title: 'Releases vs. collections', subtitle: '₱ millions, last 6 months', data: [{ month: 'Jul', releases: 2.8, collections: 7.9 }, { month: 'Aug', releases: 3.0, collections: 8.0 }, { month: 'Sep', releases: 2.7, collections: 8.1 }, { month: 'Oct', releases: 3.1, collections: 8.2 }, { month: 'Nov', releases: 3.3, collections: 8.4 }, { month: 'Dec', releases: 3.24, collections: 8.5 }], series: [{ key: 'releases', label: 'Releases', color: '#2557d8' }, { key: 'collections', label: 'Collections', color: '#10b981' }], legend: true },
    ],
    table: table(
      [col.id('Application no.'), col.member('Member'), col.text('product', 'Loan product'), col.money('principal', 'Requested amount'), col.date('applied', 'Application date'), col.status('approval', 'Approval'), col.status('status', 'Loan status')],
      loanRows.slice(0, 8),
      {
        addLabel: 'New Loan Application',
        filters: [branchFilter(), statusFilter('Released', 'In Review', 'For Evaluation', 'Past Due', 'Submitted', 'Rejected'), { key: 'product', label: 'Product', options: LOAN_PRODUCTS.map((p) => p.name) }],
        rowLink: { label: 'Open loan details', to: (row) => `/loans/applications/${row.id}` },
        formFields: [
          { name: 'member', label: 'Borrower', type: 'select', options: ['Maria Elena B. Dela Cruz', 'Juan P. Santos', 'Ana Marie C. Rosario', 'Emmanuel D. Padilla', 'Teresita Q. Abad'], required: true },
          { name: 'product', label: 'Loan product', type: 'select', options: LOAN_PRODUCTS.map((p) => p.name), required: true },
          { name: 'principal', label: 'Principal amount (₱)', type: 'number', required: true },
          { name: 'term', label: 'Term (months)', type: 'number' },
          { name: 'purpose', label: 'Purpose of loan', type: 'textarea' },
          { name: 'branch', label: 'Branch', type: 'select', options: ['Main Office', 'Branch 2 – Bauang', 'Branch 3 – Agoo'] },
        ],
      },
    ),
    panels: [
      { title: 'Approval queue', subtitle: 'Pending credit decisions', icon: 'check', items: [{ title: 'AP-1042 · Teresita Q. Abad', meta: 'Multipurpose · ₱220,000', badge: 'High', tone: 'danger' }, { title: 'AP-1038 · Ricardo S. Agustin', meta: 'Restructuring · ₱45,000', badge: 'High', tone: 'danger' }, { title: 'AP-1035 · Cristina M. Villanueva', meta: 'Regular · ₱60,000', badge: 'Normal', tone: 'warning' }], footer: 'Open Approval Queue →' },
      { title: 'Maturity this month', subtitle: 'Loans ending Dec 2025', icon: 'calendar', items: [{ title: 'LN-2023-0912 · Lourdes T. Bacani', meta: 'Due Dec 15 · ₱52,400', badge: 'Maturing', tone: 'info' }, { title: 'LN-2023-0884 · Juan P. Santos', meta: 'Due Dec 22 · ₱38,100', badge: 'Maturing', tone: 'info' }, { title: '9 more loans', meta: 'Total ₱612,800', badge: 'List', tone: 'neutral' }] },
      { title: 'Risk indicators', subtitle: 'Portfolio quality', icon: 'alert', items: [{ title: 'Portfolio at risk (PAR)', meta: '₱2.50M of ₱42.00M', badge: '5.95%', tone: 'warning' }, { title: '90+ days delinquency', meta: '8 accounts · ₱510,200', badge: 'Watch', tone: 'danger' }, { title: 'Loan loss allowance', meta: '₱750,000 · 1.79% coverage', badge: 'Adequate', tone: 'positive' }] },
    ],
  }),

  page('Loan Management', '/loans/products', 'Loan Products', 'Loan product catalog, interest rates, terms and portfolio allocation.', {
    kpis: [
      kpi('Active products', '5', '1 inactive', 'Of 6 configured', 'default'),
      kpi('Total portfolio', '₱42.00M', 'Across all products', '1,047 loans', 'positive', 'up'),
      kpi('Average rate', '11.4% p.a.', 'Weighted', 'Policy range 8–14%', 'default'),
      kpi('Largest product', 'Regular Loan', '₱24.18M', '57.6% of portfolio', 'info'),
    ],
    table: table(
      [col.id('Product code'), col.text('name', 'Loan product'), col.percent('rate', 'Interest rate'), col.number('term', 'Term (months)'), col.money('min', 'Minimum'), col.money('max', 'Maximum'), col.number('count', 'Loans'), col.money('portfolio', 'Portfolio'), col.status()],
      LOAN_PRODUCTS.map((p) => ({ id: p.code, name: p.name, rate: p.rate, term: p.term, min: p.min, max: p.max, count: p.count, portfolio: p.portfolio, status: p.status })),
      { addLabel: 'New Loan Product', filters: [statusFilter('Active', 'Inactive')], formFields: [{ name: 'name', label: 'Product name', required: true }, { name: 'rate', label: 'Interest rate (% p.a.)', type: 'number', required: true }, { name: 'term', label: 'Maximum term (months)', type: 'number' }, { name: 'min', label: 'Minimum amount', type: 'number' }, { name: 'max', label: 'Maximum amount', type: 'number' }, { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] }] },
    ),
    charts: [
      { type: 'pie', title: 'Portfolio by product', subtitle: 'Outstanding balance', currency: true, data: LOAN_PRODUCTS.map((p) => ({ name: p.name, value: p.portfolio })), xKey: 'name', series: [{ key: 'value', label: 'Portfolio' }] },
    ],
  }),

  page('Loan Management', '/loans/applications', 'Loan Applications', 'Intake and tracking of loan applications from submission to release.', {
    kpis: [
      kpi('Applications this month', '68', '+12 vs Nov', 'All branches', 'default', 'up'),
      kpi('Awaiting action', '6', '2 high priority', 'Evaluation / approval', 'warning'),
      kpi('Approved this month', '54', '₱3.24M released', 'Approval rate 79.4%', 'positive', 'up'),
      kpi('Rejected this month', '8', '11.8% of decided', 'Mainly capacity issues', 'danger', 'down'),
    ],
    table: table(
      [col.id('Application no.'), col.member('Borrower'), col.text('product', 'Loan product'), col.money('principal', 'Requested'), col.date('applied', 'Applied'), col.text('branch', 'Branch'), col.status('approval', 'Approval'), col.status('status', 'Status')],
      loanRows,
      {
        addLabel: 'New Application', pageSize: 10,
        filters: [branchFilter(), statusFilter('Submitted', 'In Review', 'For Evaluation', 'Released', 'Rejected', 'Past Due', 'Delinquent', 'Fully Paid'), { key: 'product', label: 'Product', options: LOAN_PRODUCTS.map((p) => p.name) }],
        rowLink: { label: 'Open loan details', to: (row) => `/loans/applications/${row.id}` },
        formFields: [{ name: 'member', label: 'Borrower', type: 'select', options: ['Maria Elena B. Dela Cruz', 'Juan P. Santos', 'Ana Marie C. Rosario'], required: true }, { name: 'product', label: 'Loan product', type: 'select', options: LOAN_PRODUCTS.map((p) => p.name), required: true }, { name: 'principal', label: 'Amount (₱)', type: 'number', required: true }, { name: 'purpose', label: 'Purpose', type: 'textarea' }],
      },
    ),
  }),

  page('Loan Management', '/loans/credit-investigation', 'Credit Investigation', 'Field and background verification for loan applicants, including capacity and character checks.', {
    kpis: [
      kpi('Open investigations', '9', '3 due today', 'Assigned to 4 officers', 'warning'),
      kpi('Cleared this month', '41', '92.3% of requests', 'Average 2.1 days', 'positive', 'up'),
      kpi('With adverse findings', '3', '7.3%', 'Referred to committee', 'danger'),
      kpi('Average turnaround', '2.1 days', '-0.4 days', 'Target ≤ 3 days', 'positive', 'up'),
    ],
    table: table(
      [col.id('CI reference'), col.member('Applicant'), col.text('loan', 'Application', { type: 'mono' }), col.text('investigator', 'Investigator'), col.date('requested', 'Requested'), col.text('findings', 'Findings'), col.status('result', 'Result'), col.status('status', 'Status')],
      [
        { id: 'CI-2025-0412', member: 'Teresita Q. Abad', loan: 'LN-2025-0462', investigator: 'Jocelyn R. Fernandez', requested: '2025-11-26', findings: 'Verified business, positive references', result: 'Cleared', status: 'Completed' },
        { id: 'CI-2025-0413', member: 'Cristina M. Villanueva', loan: 'LN-2025-0465', investigator: 'Paolo J. Reyes', requested: '2025-11-28', findings: 'On-going neighborhood check', result: 'Pending', status: 'In Progress' },
        { id: 'CI-2025-0414', member: 'Maria Elena B. Dela Cruz', loan: 'LN-2025-0484', investigator: 'Jocelyn R. Fernandez', requested: '2025-11-29', findings: 'Employment verified with DepEd', result: 'Cleared', status: 'Completed' },
        { id: 'CI-2025-0415', member: 'Florante G. Estrada', loan: 'LN-2025-0472', investigator: 'Paolo J. Reyes', requested: '2025-11-29', findings: 'Existing delinquency on another account', result: 'With findings', status: 'For Review' },
        { id: 'CI-2025-0416', member: 'Emmanuel D. Padilla', loan: 'LN-2025-0486', investigator: 'Dennis M. Olario', requested: '2025-11-30', findings: 'Income documents incomplete', result: 'With findings', status: 'For Review' },
        { id: 'CI-2025-0417', member: 'Ana Marie C. Rosario', loan: 'LN-2025-0433', investigator: 'Marilou S. Fontanilla', requested: '2025-12-01', findings: 'Employer confirmation received', result: 'Cleared', status: 'Completed' },
      ],
      { addLabel: 'New Investigation', filters: [statusFilter('Pending', 'In Progress', 'Completed', 'For Review'), { key: 'result', label: 'Result', options: ['Cleared', 'With findings', 'Pending'] }] },
    ),
  }),

  page('Loan Management', '/loans/evaluation', 'Loan Evaluation', 'Credit scoring, capacity analysis and recommendation for each loan application.', {
    kpis: [
      kpi('For evaluation', '6', '₱685,000 requested', 'Awaiting credit officer', 'warning'),
      kpi('Recommended', '4', '₱520,000', 'Forwarded to approval', 'positive'),
      kpi('For decline', '1', '₱25,000', 'Capacity issue', 'danger'),
      kpi('Average score', '78.4', 'Out of 100', 'Minimum passing 70', 'default'),
    ],
    table: table(
      [col.id('Application'), col.member('Borrower'), col.money('amount', 'Requested'), col.number('score', 'Credit score'), col.percent('dti', 'DTI ratio'), col.text('collateral', 'Collateral'), col.status('recommendation', 'Recommendation'), col.status('status', 'Evaluation')],
      [
        { id: 'LN-2025-0462', member: 'Teresita Q. Abad', amount: 220000, score: 82, dti: 31.4, collateral: 'Market stall chattel', recommendation: 'Recommended', status: 'Evaluated' },
        { id: 'LN-2025-0465', member: 'Cristina M. Villanueva', amount: 60000, score: 76, dti: 28.2, collateral: 'Unsecured / payroll', recommendation: 'Recommended', status: 'For Review' },
        { id: 'LN-2025-0484', member: 'Maria Elena B. Dela Cruz', amount: 90000, score: 88, dti: 24.8, collateral: 'Salary assignment', recommendation: 'Recommended', status: 'Evaluated' },
        { id: 'LN-2025-0486', member: 'Emmanuel D. Padilla', amount: 25000, score: 61, dti: 46.5, collateral: 'None', recommendation: 'For decline', status: 'Rejected' },
        { id: 'LN-2025-0478', member: 'Lourdes T. Bacani', amount: 150000, score: 91, dti: 19.2, collateral: 'Time deposit hold-out', recommendation: 'Recommended', status: 'Approved' },
        { id: 'LN-2025-0481', member: 'Ana Marie C. Rosario', amount: 120000, score: 84, dti: 26.6, collateral: 'Salary assignment', recommendation: 'Recommended', status: 'Approved' },
      ],
      { addLabel: 'Evaluate Loan', filters: [statusFilter('Evaluated', 'For Review', 'Approved', 'Rejected'), { key: 'recommendation', label: 'Recommendation', options: ['Recommended', 'For decline'] }] },
    ),
    panels: [{ title: 'Scoring model', subtitle: 'Weights used in demo evaluation', icon: 'shield', items: [{ title: 'Capacity (income / DTI)', meta: '35% weight', badge: 'Highest', tone: 'info' }, { title: 'Character (payment history)', meta: '25% weight', badge: 'History', tone: 'positive' }, { title: 'Collateral', meta: '20% weight', badge: 'Security', tone: 'neutral' }, { title: 'Capital / net worth', meta: '20% weight', badge: 'Buffer', tone: 'neutral' }] }],
  }),

  page('Loan Management', '/loans/disbursement', 'Loan Disbursement', 'Release vouchers, check preparation and borrower acknowledgement of loan proceeds.', {
    kpis: [
      kpi('For release', '4', '₱485,000', 'Approved this week', 'warning'),
      kpi('Released today', '3', '₱362,000', '68 loans this month', 'positive', 'up'),
      kpi('Average release time', '1.8 days', 'From approval', 'Target ≤ 2 days', 'positive', 'up'),
      kpi('On hold', '1', 'Incomplete requirements', 'Member follow-up', 'danger'),
    ],
    table: table(
      [col.id('Voucher no.'), col.text('loan', 'Loan', { type: 'mono' }), col.member('Borrower'), col.money('amount', 'Net proceeds'), col.text('method', 'Release method'), col.date('date', 'Release date'), col.text('releasedBy', 'Released by'), col.status('status', 'Status')],
      [
        { id: 'CV-220114', loan: 'LN-2025-0438', member: 'Emmanuel D. Padilla', amount: 279200, method: 'Check', date: '2025-12-04', releasedBy: 'Marlon T. Cabrera', status: 'Released' },
        { id: 'CV-220115', loan: 'LN-2025-0462', member: 'Teresita Q. Abad', amount: 219800, method: 'Bank transfer', date: '2025-12-05', releasedBy: 'Marlon T. Cabrera', status: 'For Release' },
        { id: 'CV-220116', loan: 'LN-2025-0465', member: 'Cristina M. Villanueva', amount: 59800, method: 'Cash', date: '2025-12-05', releasedBy: 'Marlon T. Cabrera', status: 'For Release' },
        { id: 'CV-220117', loan: 'LN-2025-0484', member: 'Maria Elena B. Dela Cruz', amount: 89700, method: 'Bank transfer', date: '2025-12-06', releasedBy: '—', status: 'Pending' },
        { id: 'CV-220118', loan: 'LN-2025-0486', member: 'Emmanuel D. Padilla', amount: 24800, method: 'Cash', date: '2025-12-06', releasedBy: '—', status: 'On Hold' },
      ],
      { addLabel: 'New Disbursement', filters: [statusFilter('Released', 'For Release', 'Pending', 'On Hold')] },
    ),
    actions: ['payment'],
  }),

  page('Loan Management', '/loans/amortization', 'Amortization Schedules', 'Generated repayment schedules with installment status and outstanding balances.', {
    kpis: [
      kpi('Active schedules', '1,047', 'Loans with balance', 'Average 21 instalments', 'default'),
      kpi('Due this week', '₱1.42M', '318 accounts', 'Including 12 past due', 'warning'),
      kpi('Average amortization', '₱5,742', 'Per account / month', 'Across products', 'default'),
      kpi('Pre-terminated', '14', 'This year', 'Fully paid ahead', 'positive'),
    ],
    table: table(
      [col.id('Loan no.'), col.member('Borrower'), col.money('principal', 'Principal'), col.number('term', 'Term'), col.money('amort', 'Monthly amort.'), col.date('nextDue', 'Next due date'), col.number('paid', 'Paid'), col.money('balance', 'Balance'), col.status('status', 'Schedule')],
      [
        { id: 'LN-2025-0418', member: 'Maria Elena B. Dela Cruz', principal: 200000, term: 36, amort: 6643.81, nextDue: '2025-12-10', paid: 1, balance: 185000, status: 'Active' },
        { id: 'LN-2025-0421', member: 'Juan P. Santos', principal: 450000, term: 24, amort: 21600, nextDue: '2025-12-12', paid: 1, balance: 420000, status: 'Active' },
        { id: 'LN-2025-0433', member: 'Ana Marie C. Rosario', principal: 100000, term: 24, amort: 4614.49, nextDue: '2025-12-14', paid: 1, balance: 96000, status: 'Active' },
        { id: 'LN-2025-0438', member: 'Emmanuel D. Padilla', principal: 280000, term: 36, amort: 9301.33, nextDue: '2025-12-18', paid: 1, balance: 260000, status: 'Active' },
        { id: 'LN-2025-0441', member: 'Rowena A. Marquez', principal: 50000, term: 12, amort: 4349.87, nextDue: '2025-12-16', paid: 1, balance: 44200, status: 'Active' },
        { id: 'LN-2025-0469', member: 'Ricardo S. Agustin', principal: 80000, term: 36, amort: 2545.67, nextDue: '2025-11-15', paid: 12, balance: 45000, status: 'Past Due' },
        { id: 'LN-2025-0478', member: 'Lourdes T. Bacani', principal: 150000, term: 24, amort: 7200, nextDue: '—', paid: 24, balance: 0, status: 'Fully Paid' },
      ],
      { addLabel: 'Generate Schedule', filters: [statusFilter('Active', 'Past Due', 'Fully Paid')] },
    ),
  }),

  page('Loan Management', '/loans/payments', 'Loan Payments', 'Posted loan payments, official receipts and amortization application.', {
    kpis: [
      kpi('Posted today', '₱184,320', '42 receipts', 'All branches', 'positive', 'up'),
      kpi('Posted this month', '₱8.50M', '96.4% of collectibles', 'Target ₱8.80M', 'positive', 'up'),
      kpi('Unposted payments', '3', '₱12,460', 'For validation', 'warning'),
      kpi('Payment reversals', '1', '₱6,643.81', 'Awaiting approval', 'danger'),
    ],
    table: table(
      [col.id('OR number'), col.date('date', 'Date'), col.member('Member'), col.text('loan', 'Loan account', { type: 'mono' }), col.money('amount', 'Amount paid'), col.text('type', 'Payment type'), col.text('collector', 'Received by'), col.status('status', 'Posting')],
      [
        { id: 'OR-448201', date: '2025-12-05', member: 'Maria Elena B. Dela Cruz', loan: 'LN-2025-0418', amount: 6643.81, type: 'Regular', collector: 'Marlon T. Cabrera', status: 'Posted' },
        { id: 'OR-448197', date: '2025-12-04', member: 'Ana Marie C. Rosario', loan: 'LN-2025-0433', amount: 4614.49, type: 'Regular', collector: 'Dennis M. Olario', status: 'Posted' },
        { id: 'OR-448196', date: '2025-12-04', member: 'Rowena A. Marquez', loan: 'LN-2025-0441', amount: 4349.87, type: 'Regular', collector: 'Paolo J. Reyes', status: 'Posted' },
        { id: 'OR-448190', date: '2025-12-03', member: 'Ricardo S. Agustin', loan: 'LN-2025-0469', amount: 2545.67, type: 'Partial', collector: 'Marilou S. Fontanilla', status: 'Posted' },
        { id: 'OR-448188', date: '2025-12-03', member: 'Emmanuel D. Padilla', loan: 'LN-2025-0438', amount: 9301.33, type: 'Advance', collector: 'Marlon T. Cabrera', status: 'Unposted' },
        { id: 'OR-448185', date: '2025-12-02', member: 'Lourdes T. Bacani', loan: 'LN-2025-0478', amount: 7200, type: 'Final', collector: 'Marlon T. Cabrera', status: 'Posted' },
        { id: 'OR-448180', date: '2025-12-01', member: 'Florante G. Estrada', loan: 'LN-2025-0472', amount: 2000, type: 'Partial', collector: 'Paolo J. Reyes', status: 'Reversed' },
      ],
      { addLabel: 'Post Payment', filters: [branchFilter(), statusFilter('Posted', 'Unposted', 'Reversed')] },
    ),
    actions: ['payment'],
  }),

  page('Loan Management', '/loans/restructuring', 'Loan Restructuring', 'Requests to modify loan terms due to financial hardship, with committee decision tracking.', {
    kpis: [
      kpi('Open requests', '4', '₱186,000 affected', '2 for committee', 'warning'),
      kpi('Approved this year', '17', '₱1.24M restructured', 'Recovery rate 78%', 'positive'),
      kpi('Rejected this year', '5', 'Insufficient justification', 'Members notified', 'danger'),
      kpi('Average extension', '8 months', 'Per approved request', 'Rate unchanged', 'default'),
    ],
    table: table(
      [col.id('Request no.'), col.member('Borrower'), col.text('loan', 'Loan', { type: 'mono' }), col.text('original', 'Original terms'), col.text('proposed', 'Proposed terms'), col.text('reason', 'Reason'), col.status('status', 'Decision')],
      [
        { id: 'RS-2025-0042', member: 'Ricardo S. Agustin', loan: 'LN-2025-0469', original: '36 mo · 9% · ₱2,545.67', proposed: '48 mo · 9% · ₱2,100.00', reason: 'Crop failure', status: 'For Approval' },
        { id: 'RS-2025-0041', member: 'Florante G. Estrada', loan: 'LN-2025-0472', original: '12 mo · 8% · ₱2,609.92', proposed: '24 mo · 8% · ₱1,450.00', reason: 'Boat repair, reduced income', status: 'For Approval' },
        { id: 'RS-2025-0040', member: 'Teresita Q. Abad', loan: 'LN-2023-0712', original: '24 mo · 10% · ₱4,800.00', proposed: '30 mo · 10% · ₱4,050.00', reason: 'Temporary illness', status: 'Approved' },
        { id: 'RS-2025-0039', member: 'Juan P. Santos', loan: 'LN-2024-0818', original: '24 mo · 14% · ₱21,600.00', proposed: '30 mo · 14% · ₱18,200.00', reason: 'Business slowdown', status: 'Approved' },
        { id: 'RS-2025-0038', member: 'Benjamin L. Dinglasan', loan: 'LN-2022-0402', original: '12 mo · 8% · ₱3,100.00', proposed: '18 mo · 8% · ₱2,200.00', reason: 'No supporting documents', status: 'Rejected' },
      ],
      { addLabel: 'New Request', filters: [statusFilter('For Approval', 'Approved', 'Rejected')] },
    ),
  }),

  page('Loan Management', '/loans/renewal', 'Loan Renewal', 'Eligibility and processing of loan renewals for members with a good repayment record.', {
    table: table(
      [col.id('Renewal no.'), col.member('Borrower'), col.text('loan', 'Existing loan', { type: 'mono' }), col.money('balance', 'Existing balance'), col.money('renewal', 'Renewal amount'), col.text('eligibility', 'Eligibility'), col.date('date', 'Requested'), col.status('status', 'Status')],
      [
        { id: 'RN-2025-0088', member: 'Lourdes T. Bacani', loan: 'LN-2025-0478', balance: 0, renewal: 200000, eligibility: 'Eligible – fully paid', date: '2025-11-28', status: 'Approved' },
        { id: 'RN-2025-0087', member: 'Ana Marie C. Rosario', loan: 'LN-2025-0481', balance: 0, renewal: 150000, eligibility: 'Eligible – fully paid', date: '2025-11-26', status: 'For Review' },
        { id: 'RN-2025-0086', member: 'Maria Elena B. Dela Cruz', loan: 'LN-2025-0418', balance: 185000, renewal: 100000, eligibility: 'Eligible – 1 paid', date: '2025-11-25', status: 'Pending' },
        { id: 'RN-2025-0085', member: 'Juan P. Santos', loan: 'LN-2025-0421', balance: 420000, renewal: 250000, eligibility: 'Eligible – collateral', date: '2025-11-22', status: 'Pending' },
        { id: 'RN-2025-0084', member: 'Florante G. Estrada', loan: 'LN-2025-0472', balance: 78500, renewal: 30000, eligibility: 'Not eligible – past due', date: '2025-11-20', status: 'Rejected' },
      ],
      { addLabel: 'New Renewal', filters: [statusFilter('Approved', 'For Review', 'Pending', 'Rejected')] },
    ),
  }),

  page('Loan Management', '/loans/past-due', 'Past Due Accounts', 'Accounts with missed amortizations, overdue amounts and required follow-up actions.', {
    kpis: [
      kpi('Past due accounts', '23', '₱2.50M total', '5.95% of portfolio', 'warning'),
      kpi('90+ days', '8', '₱510,200', 'Classified doubtful', 'danger'),
      kpi('Recovered this month', '6', '₱184,600', 'From follow-up', 'positive', 'up'),
      kpi('For legal action', '2', '₱96,400', 'Referred to legal', 'danger'),
    ],
    table: table(
      [col.id('Loan no.'), col.member('Borrower'), col.money('overdue', 'Overdue amount'), col.number('days', 'Days past due'), col.date('lastPayment', 'Last payment'), col.text('classification', 'Classification'), col.status('status', 'Status')],
      [
        { id: 'LN-2025-0472', member: 'Florante G. Estrada', overdue: 78500, days: 96, lastPayment: '2025-08-30', classification: 'Doubtful', status: 'Delinquent' },
        { id: 'LN-2025-0469', member: 'Ricardo S. Agustin', overdue: 45000, days: 48, lastPayment: '2025-10-15', classification: 'Substandard', status: 'Past Due' },
        { id: 'LN-2024-0818', member: 'Juan P. Santos', overdue: 16200, days: 21, lastPayment: '2025-11-12', classification: 'Watchlist', status: 'Past Due' },
        { id: 'LN-2024-0733', member: 'Benjamin L. Dinglasan', overdue: 12800, days: 35, lastPayment: '2025-10-28', classification: 'Substandard', status: 'Past Due' },
        { id: 'LN-2023-0611', member: 'Perla D. Manaois', overdue: 9600, days: 14, lastPayment: '2025-11-20', classification: 'Watchlist', status: 'Past Due' },
        { id: 'LN-2022-0402', member: 'Editha M. Lazo', overdue: 4200, days: 8, lastPayment: '2025-11-26', classification: 'Watchlist', status: 'Past Due' },
      ],
      { addLabel: 'Log Follow-up', filters: [statusFilter('Past Due', 'Delinquent'), { key: 'classification', label: 'Classification', options: ['Watchlist', 'Substandard', 'Doubtful'] }] },
    ),
  }),

  page('Loan Management', '/loans/delinquency', 'Delinquency Monitoring', 'Delinquency buckets, risk ratings and recovery actions across the loan portfolio.', {
    kpis: [
      kpi('Delinquency rate', '5.95%', '-0.3 pts MoM', 'Policy cap 8%', 'warning', 'down'),
      kpi('Accounts delinquent', '23', '2.2% of borrowers', 'Across 3 branches', 'warning'),
      kpi('Amount at risk', '₱2.50M', '₱510K in 90+', 'Watchlist', 'danger'),
      kpi('Cures this month', '6', '₱184,600 recovered', 'Follow-up effective', 'positive', 'up'),
    ],
    charts: [
      { type: 'bar', title: 'Delinquency by aging bucket', subtitle: '₱ millions outstanding', data: [{ bucket: '1–30', amount: 0.92 }, { bucket: '31–60', amount: 0.58 }, { bucket: '61–90', amount: 0.49 }, { bucket: '91–180', amount: 0.35 }, { bucket: '180+', amount: 0.16 }], series: [{ key: 'amount', label: 'Outstanding (₱M)', color: '#f59e0b' }] },
      { type: 'line', title: 'Delinquency rate trend', subtitle: 'Monthly percent of portfolio', data: [{ month: 'Jul', rate: 6.7 }, { month: 'Aug', rate: 6.5 }, { month: 'Sep', rate: 6.4 }, { month: 'Oct', rate: 6.2 }, { month: 'Nov', rate: 6.1 }, { month: 'Dec', rate: 5.95 }], series: [{ key: 'rate', label: 'Delinquency %', color: '#f43f5e' }] },
    ],
    table: table(
      [col.id('Loan no.'), col.member('Borrower'), col.money('pastDue', 'Past due'), col.number('days', 'Days'), col.text('bucket', 'Bucket'), col.text('risk', 'Risk rating'), col.text('action', 'Recovery action'), col.status('status', 'Status')],
      [
        { id: 'LN-2025-0472', member: 'Florante G. Estrada', pastDue: 78500, days: 96, bucket: '91–180', risk: 'High', action: 'Final demand letter', status: 'Delinquent' },
        { id: 'LN-2025-0469', member: 'Ricardo S. Agustin', pastDue: 45000, days: 48, bucket: '31–60', risk: 'Medium', action: 'Restructuring offer', status: 'Past Due' },
        { id: 'LN-2024-0818', member: 'Juan P. Santos', pastDue: 16200, days: 21, bucket: '1–30', risk: 'Low', action: 'SMS + call', status: 'Past Due' },
        { id: 'LN-2024-0733', member: 'Benjamin L. Dinglasan', pastDue: 12800, days: 35, bucket: '31–60', risk: 'Medium', action: 'Field visit', status: 'Past Due' },
        { id: 'LN-2023-0611', member: 'Perla D. Manaois', pastDue: 9600, days: 14, bucket: '1–30', risk: 'Low', action: 'Reminder call', status: 'Past Due' },
      ],
      { filters: [statusFilter('Past Due', 'Delinquent'), { key: 'risk', label: 'Risk', options: ['Low', 'Medium', 'High'] }] },
    ),
  }),

  page('Loan Management', '/loans/aging', 'Loan Aging', 'Aging of loan receivables by bucket for provisioning and portfolio review.', {
    table: table(
      [col.text('bucket', 'Aging bucket'), col.number('accounts', 'Accounts'), col.money('principal', 'Outstanding principal'), col.money('interest', 'Interest receivable'), col.money('total', 'Total exposure'), col.percent('share', 'Share of portfolio'), col.text('provision', 'Provision'), col.status('status', 'Classification')],
      [
        { id: 'AG-01', bucket: 'Current (not due)', accounts: 1024, principal: 34800000, interest: 412000, total: 35212000, share: 82.9, provision: '1%', status: 'Passed' },
        { id: 'AG-02', bucket: '1–30 days', accounts: 12, principal: 920000, interest: 28500, total: 948500, share: 2.2, provision: '5%', status: 'Watchlist' },
        { id: 'AG-03', bucket: '31–60 days', accounts: 6, principal: 580000, interest: 19800, total: 599800, share: 1.4, provision: '25%', status: 'Substandard' },
        { id: 'AG-04', bucket: '61–90 days', accounts: 3, principal: 490000, interest: 16200, total: 506200, share: 1.2, provision: '50%', status: 'Substandard' },
        { id: 'AG-05', bucket: '91–180 days', accounts: 5, principal: 350000, interest: 12400, total: 362400, share: 0.9, provision: '75%', status: 'Doubtful' },
        { id: 'AG-06', bucket: '180+ days', accounts: 3, principal: 160200, interest: 6800, total: 167000, share: 0.4, provision: '100%', status: 'Loss' },
      ],
      { addLabel: 'Recalculate Aging', readOnly: true },
    ),
    panels: [{ title: 'Provision summary', subtitle: 'Demo figures', icon: 'shield', items: [{ title: 'Required allowance', meta: 'Based on classification', badge: '₱750K', tone: 'info' }, { title: 'Existing allowance', meta: 'Booked in GL', badge: '₱750K', tone: 'positive' }, { title: 'Provision this period', meta: 'Income statement charge', badge: '₱250K', tone: 'warning' }] }],
  }),

  page('Loan Management', '/loans/reports', 'Loan Reports', 'Printable portfolio, delinquency and product performance reports.', {
    kpis: [
      kpi('Portfolio', '₱42.00M', '5.95% PAR', '1,047 loans', 'default'),
      kpi('Net income from loans', '₱4.85M', 'Interest income', 'Less provision', 'positive', 'up'),
    ],
    report: report(
      'Loan Portfolio Summary Report',
      [{ label: 'Loan product' }, { label: 'Accounts', align: 'right', type: 'number' }, { label: 'Outstanding', align: 'right', type: 'money' }, { label: 'Past due', align: 'right', type: 'money' }, { label: 'PAR %', align: 'right', type: 'number' }, { label: 'Avg. balance', align: 'right', type: 'money' }],
      [
        ['Regular Loan', 412, 24180000, 1640000, 6.8, 58689],
        ['Emergency Loan', 186, 4120000, 180000, 4.4, 22151],
        ['Salary Loan', 244, 6880000, 320000, 4.7, 28197],
        ['Business Loan', 98, 4360000, 250000, 5.7, 44490],
        ['Agricultural Loan', 76, 1640000, 96000, 5.9, 21579],
        ['Multipurpose Loan', 31, 820000, 54000, 6.6, 26452],
      ],
      {
        subtitle: 'By loan product · All branches',
        period: 'For the period ending December 31, 2025',
        meta: [{ label: 'Prepared', value: 'Dec 31, 2025' }, { label: 'Currency', value: 'PHP' }, { label: 'Branch', value: 'All branches' }],
        totals: ['TOTAL', 1047, 42000000, 2500000, 5.95, 40115],
        notes: ['Past due amounts include all installments unpaid beyond their due dates.', 'PAR % = past due / outstanding balance per product.', 'Demo dataset; figures are illustrative only.'],
        signatures: ['Jocelyn R. Fernandez · Loan Officer', 'Arnel P. Bautista · Accounting Head', 'Rebecca V. Tolentino · General Manager'],
      },
    ),
    actions: ['report', 'print'],
  }),
]
