import type { PageConfig } from '../components/ModulePage'
import { COA, JOURNAL_ENTRIES } from '../data/demo'
import { branchFilter, col, kpi, moneyCol, page, report, statusFilter, table, textCol } from './helpers'

export const ACCOUNTING_PAGES: PageConfig[] = [
  page('Accounting & Finance', '/accounting', 'Accounting Dashboard', 'Financial position, posting activity, reconciliation status and period-closing progress.', {
    kpis: [
      kpi('Total assets', '₱71.94M', '+3.4% YTD', 'Per balance sheet', 'default', 'up'),
      kpi('Total liabilities', '₱32.50M', '45.2% of assets', 'Deposits-driven', 'default'),
      kpi('Total equity', '₱39.44M', '+1.8% YTD', 'Share capital ₱35.00M', 'positive', 'up'),
      kpi('Net surplus (FY2025)', '₱1.24M', '+12.4%', 'Net margin 17.7%', 'positive', 'up'),
      kpi('Unposted journals', '3', '₱38,500', 'Awaiting review', 'warning'),
    ],
    charts: [
      { type: 'bar', title: 'Revenue vs. expenses', subtitle: 'Monthly, ₱ millions', data: [{ month: 'Jul', revenue: 0.52, expenses: 0.44 }, { month: 'Aug', revenue: 0.55, expenses: 0.46 }, { month: 'Sep', revenue: 0.57, expenses: 0.47 }, { month: 'Oct', revenue: 0.59, expenses: 0.48 }, { month: 'Nov', revenue: 0.61, expenses: 0.49 }, { month: 'Dec', revenue: 0.64, expenses: 0.52 }], series: [{ key: 'revenue', label: 'Revenue', color: '#2557d8' }, { key: 'expenses', label: 'Expenses', color: '#f59e0b' }], legend: true },
      { type: 'donut', title: 'Asset composition', subtitle: '₱71.94M total assets', data: [{ name: 'Loans receivable', value: 41_250_000 }, { name: 'Property & equipment', value: 12_300_000 }, { name: 'Cash', value: 8_420_000 }, { name: 'Investments', value: 5_000_000 }, { name: 'Accounts receivable', value: 2_440_000 }, { name: 'Inventory', value: 1_850_000 }, { name: 'Other', value: 680_000 }], xKey: 'name', series: [{ key: 'value', label: 'Amount' }], currency: true },
    ],
    table: table(
      [col.id('Entry no.'), col.date('date', 'Date'), col.text('ref', 'Reference'), col.text('description', 'Description'), col.text('debit', 'Debit account', { type: 'mono' }), col.text('credit', 'Credit account', { type: 'mono' }), col.money('amount', 'Amount'), col.status('status', 'Status')],
      JOURNAL_ENTRIES.map((j) => ({ ...j })) as never,
      { addLabel: 'New Journal Entry', filters: [statusFilter('Posted', 'Draft')], readOnly: true },
    ),
    panels: [
      { title: 'Closing checklist', subtitle: 'December 2025 period', icon: 'check', items: [{ title: 'Bank reconciliations', meta: '2 of 3 complete', badge: '67%', tone: 'warning' }, { title: 'Accruals & provisions', meta: 'Interest accrual posted', badge: 'Done', tone: 'positive' }, { title: 'Inventory valuation', meta: 'Pending physical count', badge: 'Open', tone: 'danger' }] },
      { title: 'Cash position', subtitle: 'Bank accounts', icon: 'shield', items: [{ title: 'BDO – Main Office', meta: 'Operating account', badge: '₱5.12M', tone: 'positive' }, { title: 'LBP – Main Office', meta: 'Payroll account', badge: '₱2.44M', tone: 'positive' }, { title: 'Metrobank – Bauang', meta: 'Branch operating', badge: '₱860K', tone: 'info' }] },
      { title: 'Compliance reminders', subtitle: 'This period', icon: 'calendar', items: [{ title: 'BIR 2550M filing', meta: 'Due Dec 20', badge: 'Due', tone: 'warning' }, { title: 'SSS contribution remittance', meta: 'Due Dec 30', badge: 'Due', tone: 'warning' }, { title: 'CDA annual report', meta: 'Submitted Nov 28', badge: 'Filed', tone: 'positive' }] },
    ],
  }),

  page('Accounting & Finance', '/accounting/coa', 'Chart of Accounts', 'The cooperative’s account structure for assets, liabilities, equity, revenue and expenses.', {
    kpis: [kpi('Total accounts', '48', '5 unposted', 'Across 5 classifications', 'default'), kpi('Asset accounts', '16', '₱71.94M', 'Largest: loans receivable', 'info'), kpi('Liability accounts', '9', '₱32.50M', 'Including member deposits', 'warning'), kpi('Revenue accounts', '8', '₱7.00M YTD', 'Interest-driven', 'positive')],
    table: table(
      [col.text('code', 'Account code', { type: 'mono' }), col.text('name', 'Account title'), col.text('type', 'Classification'), col.text('normal', 'Normal balance'), col.money('balance', 'Balance'), col.status('status', 'Status')],
      COA.map((a) => ({ id: a.code, code: a.code, name: a.name, type: a.type, normal: a.normal, balance: a.balance, status: 'Active' })),
      {
        addLabel: 'Add Account', pageSize: 10,
        filters: [{ key: 'type', label: 'Type', options: ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'] }],
        formFields: [{ name: 'code', label: 'Account code', required: true }, { name: 'name', label: 'Account title', required: true }, { name: 'type', label: 'Classification', type: 'select', options: ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'] }, { name: 'normal', label: 'Normal balance', type: 'select', options: ['Debit', 'Credit'] }],
      },
    ),
  }),

  page('Accounting & Finance', '/accounting/ledger', 'General Ledger', 'Detailed ledger by account with running balances for the current period.', {
    kpis: [kpi('Accounts with activity', '31', 'Dec 2025', 'Of 48 configured', 'default'), kpi('Ledger entries', '1,284', 'This period', 'Posted journals', 'info'), kpi('Debits', '₱78.45M', 'Trial balance total', 'Equals credits', 'positive'), kpi('Credits', '₱78.45M', 'Trial balance total', 'Balanced', 'positive')],
    table: table(
      [col.date('date', 'Date'), col.id('Entry no.'), col.text('account', 'Account', { type: 'mono' }), col.text('description', 'Description'), col.money('debit', 'Debit'), col.money('credit', 'Credit'), col.money('balance', 'Running balance')],
      [
        { id: 'JE-2025-0444', date: '2025-12-05', account: '1000 · Cash', description: 'Loan payment – M. Dela Cruz', debit: 6643.81, credit: 0, balance: 8426643.81 },
        { id: 'JE-2025-0445', date: '2025-12-05', account: '4200 · Store Sales', description: 'POS daily sales summary', debit: 0, credit: 1245.5, balance: 1561245.5 },
        { id: 'JE-2025-0443', date: '2025-12-05', account: '2000 · Savings Deposits', description: 'Savings deposit – J. Santos', debit: 0, credit: 15000, balance: 18515000 },
        { id: 'JE-2025-0442', date: '2025-12-04', account: '1100 · Loans Receivable', description: 'Loan release – E. Padilla', debit: 280000, credit: 0, balance: 42280000 },
        { id: 'JE-2025-0441', date: '2025-12-04', account: '1000 · Cash', description: 'Loan payment – A. Rosario', debit: 4614.49, credit: 0, balance: 8420000 },
        { id: 'JE-2025-0440', date: '2025-12-03', account: '1300 · Inventory', description: 'Store stock replenishment', debit: 86200, credit: 0, balance: 1936200 },
        { id: 'JE-2025-0439', date: '2025-12-03', account: '2200 · Accounts Payable', description: 'Supplier invoice – Bauang Grocers', debit: 0, credit: 86200, balance: 1336200 },
        { id: 'JE-2025-0446', date: '2025-12-05', account: '4000 · Interest Income', description: 'Interest accrual – loan portfolio', debit: 0, credit: 38500, balance: 4888500 },
      ],
      { addLabel: 'New Ledger Entry', filters: [statusFilter('Posted', 'Draft')], readOnly: true },
    ),
  }),

  page('Accounting & Finance', '/accounting/journal', 'Journal Entries', 'Manual and system-generated journal vouchers with posting status.', {
    kpis: [kpi('Entries this period', '186', '12 manual', '174 system-generated', 'default'), kpi('Posted', '183', '98.4%', 'To the general ledger', 'positive'), kpi('Drafts', '3', '₱38,500', 'Awaiting review', 'warning'), kpi('Reversing entries', '2', 'Scheduled Jan 1', 'Accruals', 'info')],
    table: table(
      [col.id('Entry no.'), col.date('date', 'Date'), col.text('ref', 'Reference'), col.text('description', 'Description'), col.text('debit', 'Debit', { type: 'mono' }), col.text('credit', 'Credit', { type: 'mono' }), col.money('amount', 'Amount'), col.status('status', 'Status')],
      JOURNAL_ENTRIES.map((j) => ({ ...j })) as never,
      { addLabel: 'New Journal Entry', filters: [statusFilter('Posted', 'Draft')], formFields: [{ name: 'date', label: 'Entry date', type: 'date', required: true }, { name: 'ref', label: 'Reference' }, { name: 'description', label: 'Description', span: 2 }, { name: 'debit', label: 'Debit account', type: 'select', options: COA.slice(0, 8).map((a) => `${a.code} · ${a.name}`) }, { name: 'credit', label: 'Credit account', type: 'select', options: COA.slice(0, 8).map((a) => `${a.code} · ${a.name}`) }, { name: 'amount', label: 'Amount', type: 'number', required: true }] },
    ),
  }),

  page('Accounting & Finance', '/accounting/receipts', 'Cash Receipts', 'Official receipts issued for collections, deposits and store sales.', {
    kpis: [kpi('Receipts today', '₱184,320', '42 receipts', 'All branches', 'positive', 'up'), kpi('This month', '₱8.50M', '2,184 receipts', 'Matched to collections', 'positive', 'up'), kpi('Unposted', '3', '₱12,460', 'Awaiting validation', 'warning'), kpi('Voided', '1', '₱2,000', 'Duplicate entry', 'danger')],
    table: table(
      [col.id('OR number'), col.date('date', 'Date'), col.text('payer', 'Payer'), col.text('particulars', 'Particulars'), col.money('amount', 'Amount'), col.text('collector', 'Received by'), col.text('branch', 'Branch'), col.status('status', 'Status')],
      [
        { id: 'OR-448205', date: '2025-12-05', payer: 'Maria Elena B. Dela Cruz', particulars: 'Loan payment · LN-2025-0418', amount: 6643.81, collector: 'Marlon T. Cabrera', branch: 'Main Office', status: 'Posted' },
        { id: 'OR-448204', date: '2025-12-05', payer: 'Juan P. Santos', particulars: 'Savings deposit · SA-0114-007', amount: 15000, collector: 'Marlon T. Cabrera', branch: 'Main Office', status: 'Posted' },
        { id: 'OR-448203', date: '2025-12-05', payer: 'Teresita Q. Abad', particulars: 'Share capital · SC-0821', amount: 5000, collector: 'Marilou S. Fontanilla', branch: 'Branch 3 – Agoo', status: 'Posted' },
        { id: 'OR-448202', date: '2025-12-05', payer: 'Walk-in Customer', particulars: 'Store sale · POS-091883', amount: 1245.5, collector: 'Marlon T. Cabrera', branch: 'Main Office', status: 'Posted' },
        { id: 'OR-448201', date: '2025-12-05', payer: 'Rowena A. Marquez', particulars: 'Loan payment · LN-2025-0441', amount: 4349.87, collector: 'Dennis M. Olario', branch: 'Branch 2 – Bauang', status: 'Unposted' },
        { id: 'OR-448200', date: '2025-12-05', payer: 'Cristina M. Villanueva', particulars: 'Savings deposit · SA-0531-004', amount: 3000, collector: 'Marlon T. Cabrera', branch: 'Main Office', status: 'Voided' },
      ],
      { addLabel: 'New Receipt', filters: [branchFilter(), statusFilter('Posted', 'Unposted', 'Voided')] },
    ),
  }),

  page('Accounting & Finance', '/accounting/disbursements', 'Cash Disbursements', 'Check vouchers and cash payouts for releases, expenses and supplier payments.', {
    kpis: [kpi('Disbursed today', '₱312,400', '8 vouchers', 'Released by treasury', 'default'), kpi('This month', '₱4.18M', '86 vouchers', 'Including loan releases', 'default', 'up'), kpi('For approval', '2', '₱96,300', 'Pending signatories', 'warning'), kpi('Checks outstanding', '14', '₱620,500', 'Not yet cleared', 'info')],
    table: table(
      [col.id('Voucher no.'), col.date('date', 'Date'), col.text('payee', 'Payee'), col.text('particulars', 'Particulars'), col.money('amount', 'Amount'), col.text('check', 'Check no.', { type: 'mono' }), col.text('approvedBy', 'Approved by'), col.status('status', 'Status')],
      [
        { id: 'CV-220114', date: '2025-12-04', payee: 'Emmanuel D. Padilla', particulars: 'Loan release · LN-2025-0438', amount: 279200, check: 'CHK-004512', approvedBy: 'Rebecca V. Tolentino', status: 'Released' },
        { id: 'CV-220115', date: '2025-12-04', payee: 'Bauang Grocers Wholesale', particulars: 'Store stock · PO-2025-0188', amount: 186500, check: 'CHK-004513', approvedBy: 'Arnel P. Bautista', status: 'Released' },
        { id: 'CV-220116', date: '2025-12-05', payee: 'North Luzon Office Solutions', particulars: 'Office supplies · PO-2025-0189', amount: 74800, check: 'CHK-004514', approvedBy: 'Rebecca V. Tolentino', status: 'For Approval' },
        { id: 'CV-220117', date: '2025-12-05', payee: 'Prime Print & Packaging', particulars: 'Member certificates printing', amount: 16400, check: 'CHK-004515', approvedBy: 'Arnel P. Bautista', status: 'Released' },
        { id: 'CV-220118', date: '2025-12-05', payee: 'Bureau of Internal Revenue', particulars: 'Withholding tax remittance', amount: 51200, check: 'CHK-004516', approvedBy: 'Arnel P. Bautista', status: 'Pending' },
      ],
      { addLabel: 'New Voucher', filters: [statusFilter('Released', 'For Approval', 'Pending'), branchFilter()] },
    ),
  }),

  page('Accounting & Finance', '/accounting/payable', 'Accounts Payable', 'Supplier and expense obligations with due dates and payment status.', {
    kpis: [kpi('Total payable', '₱1.25M', '12 open invoices', 'Per balance sheet', 'warning'), kpi('Due this week', '₱284,600', '4 invoices', 'Prioritize', 'danger'), kpi('Paid this month', '₱1.86M', '24 invoices', 'On-time 92%', 'positive'), kpi('Overdue', '₱86,200', '2 invoices', 'Supplier follow-up', 'danger')],
    table: table(
      [col.id('AP no.'), col.text('supplier', 'Supplier'), col.text('invoice', 'Invoice no.', { type: 'mono' }), col.date('due', 'Due date'), col.money('amount', 'Amount'), col.money('paid', 'Paid'), col.money('balance', 'Balance'), col.status('status', 'Status')],
      [
        { id: 'AP-2025-0311', supplier: 'Bauang Grocers Wholesale', invoice: 'INV-88412', due: '2025-12-10', amount: 186500, paid: 0, balance: 186500, status: 'Pending' },
        { id: 'AP-2025-0310', supplier: 'North Luzon Office Solutions', invoice: 'INV-77401', due: '2025-12-12', amount: 74800, paid: 0, balance: 74800, status: 'For Approval' },
        { id: 'AP-2025-0309', supplier: 'Ilocos Agri Supply Corporation', invoice: 'INV-66208', due: '2025-12-15', amount: 122300, paid: 0, balance: 122300, status: 'Approved' },
        { id: 'AP-2025-0308', supplier: 'La Union Hardware Depot', invoice: 'INV-51288', due: '2025-12-06', amount: 58900, paid: 0, balance: 58900, status: 'Overdue' },
        { id: 'AP-2025-0307', supplier: 'Prime Print & Packaging', invoice: 'INV-40911', due: '2025-11-28', amount: 16400, paid: 16400, balance: 0, status: 'Paid' },
        { id: 'AP-2025-0306', supplier: 'Highland Coffee Traders', invoice: 'INV-30122', due: '2025-12-01', amount: 27300, paid: 0, balance: 27300, status: 'Overdue' },
      ],
      { addLabel: 'New Payable', filters: [statusFilter('Pending', 'For Approval', 'Approved', 'Paid', 'Overdue')] },
    ),
    actions: ['payment'],
  }),

  page('Accounting & Finance', '/accounting/receivable', 'Accounts Receivable', 'Amounts due to the cooperative from store credit, employees and other sources.', {
    kpis: [kpi('Total receivable', '₱2.44M', 'Per balance sheet', '18 open items', 'default'), kpi('Current', '₱2.18M', '89.3%', 'Not yet due', 'positive'), kpi('Past due', '₱260K', '10.7%', 'Follow-up required', 'warning'), kpi('Allowance', '₱24K', '1% of receivable', 'Policy-based', 'neutral')],
    table: table(
      [col.id('AR no.'), col.text('debtor', 'Debtor'), col.text('source', 'Source'), col.date('due', 'Due date'), col.money('amount', 'Amount'), col.money('collected', 'Collected'), col.money('balance', 'Balance'), col.status('status', 'Status')],
      [
        { id: 'AR-2025-0142', debtor: 'Loft Consumer Store – credit sales', source: 'Store credit', due: '2025-12-15', amount: 1860000, collected: 1680000, balance: 180000, status: 'Current' },
        { id: 'AR-2025-0141', debtor: 'Canteen concessionaire', source: 'Rental', due: '2025-12-10', amount: 240000, collected: 120000, balance: 120000, status: 'Current' },
        { id: 'AR-2025-0140', debtor: 'Employee cash advances', source: 'Payroll deduction', due: '2025-12-31', amount: 186000, collected: 46000, balance: 140000, status: 'Current' },
        { id: 'AR-2025-0139', debtor: 'Provincial cooperative federation', source: 'Training fees', due: '2025-11-30', amount: 84000, collected: 0, balance: 84000, status: 'Past Due' },
        { id: 'AR-2025-0138', debtor: 'Insurance commission', source: 'Credit life premiums', due: '2025-12-20', amount: 130000, collected: 0, balance: 130000, status: 'Current' },
      ],
      { addLabel: 'New Receivable', filters: [statusFilter('Current', 'Past Due', 'Collected')] },
    ),
  }),

  page('Accounting & Finance', '/accounting/banks', 'Bank Accounts', 'Cash and bank account register with book balances and signatories.', {
    kpis: [kpi('Cash in bank', '₱8.42M', '3 accounts', 'Per balance sheet', 'positive'), kpi('Operating account', '₱5.12M', 'BDO Main', '60.8% of cash', 'default'), kpi('Last reconciled', 'Nov 30, 2025', 'Due Dec 31', 'Monthly policy', 'warning'), kpi('Outstanding checks', '₱620.5K', '14 checks', 'Not yet cleared', 'info')],
    table: table(
      [col.id('Bank code'), col.text('bank', 'Bank'), col.text('accountNo', 'Account number', { type: 'mono' }), col.text('type', 'Account type'), col.money('book', 'Book balance'), col.text('signatories', 'Signatories'), col.status('status', 'Status')],
      [
        { id: 'BDO-001', bank: 'Banco de Oro – San Fernando', accountNo: '0041-8822-1104', type: 'Checking', book: 5120000, signatories: 'R. Tolentino / A. Bautista', status: 'Active' },
        { id: 'LBP-002', bank: 'Land Bank – San Fernando', accountNo: '0412-778-001', type: 'Savings', book: 2440000, signatories: 'R. Tolentino / L. Bacani', status: 'Active' },
        { id: 'MB-003', bank: 'Metrobank – Bauang', accountNo: '588-011-224', type: 'Savings', book: 860000, signatories: 'D. Olario / M. Cabrera', status: 'Active' },
        { id: 'PC-004', bank: 'Petty Cash – Main Office', accountNo: 'PC-MAIN-01', type: 'Cash fund', book: 25000, signatories: 'M. Cabrera', status: 'Active' },
      ],
      { addLabel: 'Add Bank Account' },
    ),
  }),

  page('Accounting & Finance', '/accounting/reconciliation', 'Bank Reconciliation', 'Match bank statements against the book of accounts and clear reconciling items.', {
    kpis: [kpi('Accounts reconciled', '2 of 3', 'November period', 'Metrobank pending', 'warning'), kpi('Reconciling items', '5', '₱74,200 net', 'Outstanding checks & deposits', 'warning'), kpi('Unreconciled difference', '₱0.00', 'BDO & LBP', 'Balanced', 'positive'), kpi('Last close', 'Nov 30, 2025', 'Posted by A. Bautista', 'Period 11 closed', 'positive')],
    table: table(
      [col.id('Recon ID'), col.text('bank', 'Bank account'), col.date('date', 'Statement date'), col.money('book', 'Book balance'), col.money('bankBalance', 'Bank balance'), col.money('outstandingCheck', 'Outstanding checks'), col.money('depositTransit', 'Deposits in transit'), col.money('difference', 'Difference'), col.status('status', 'Status')],
      [
        { id: 'BR-2025-11-BDO', bank: 'BDO – Main Office', date: '2025-11-30', book: 5120000, bankBalance: 5572400, outstandingCheck: 468000, depositTransit: 15600, difference: 0, status: 'Reconciled' },
        { id: 'BR-2025-11-LBP', bank: 'Land Bank – Main Office', date: '2025-11-30', book: 2440000, bankBalance: 2390800, outstandingCheck: 152500, depositTransit: 103300, difference: 0, status: 'Reconciled' },
        { id: 'BR-2025-11-MB', bank: 'Metrobank – Bauang', date: '2025-11-30', book: 860000, bankBalance: 934200, outstandingCheck: 0, depositTransit: 0, difference: 74200, status: 'For Review' },
        { id: 'BR-2025-10-BDO', bank: 'BDO – Main Office', date: '2025-10-31', book: 4680000, bankBalance: 5010000, outstandingCheck: 330000, depositTransit: 0, difference: 0, status: 'Reconciled' },
      ],
      { addLabel: 'New Reconciliation', filters: [statusFilter('Reconciled', 'For Review')] },
    ),
  }),

  page('Accounting & Finance', '/accounting/trial-balance', 'Trial Balance', 'All account balances as of the period, proving that total debits equal total credits.', {
    kpis: [kpi('Total debits', '₱78.45M', '16 accounts', 'As of Nov 30, 2025', 'default'), kpi('Total credits', '₱78.45M', '13 accounts', 'As of Nov 30, 2025', 'positive'), kpi('Difference', '₱0.00', 'Balanced', 'Pre-closing', 'positive'), kpi('Accounts listed', '29', 'Of 48 configured', 'With balances', 'info')],
    report: report(
      'Trial Balance',
      [textCol('Account code'), textCol('Account title'), moneyCol('Debit'), moneyCol('Credit')],
      [
        ['1000', 'Cash on hand', 1120000, ''],
        ['1010', 'Cash in bank', 7300000, ''],
        ['1200', 'Accounts receivable', 2440000, ''],
        ['1100', 'Loans receivable', 42000000, ''],
        ['1150', 'Allowance for loan losses', '', 750000],
        ['1300', 'Inventory – Consumer Store', 1850000, ''],
        ['1400', 'Investments', 5000000, ''],
        ['1500', 'Property and Equipment', 12300000, ''],
        ['1900', 'Other Assets', 680000, ''],
        ['2000', 'Savings Deposits Payable', '', 18500000],
        ['2100', 'Time Deposits Payable', '', 4200000],
        ['2200', 'Accounts Payable', '', 1250000],
        ['2300', 'Borrowings', '', 8000000],
        ['2900', 'Other Liabilities', '', 550000],
        ['3000', 'Share Capital', '', 35000000],
        ['3100', 'Statutory Reserves', '', 1200000],
        ['3200', 'Retained Earnings', '', 1000000],
        ['4000', 'Interest Income – Loans', '', 4850000],
        ['4100', 'Service Fees', '', 380000],
        ['4200', 'Store Sales', '', 1560000],
        ['4300', 'Investment Income', '', 210000],
        ['5000', 'Interest Expense – Deposits', 620000, ''],
        ['5100', 'Salaries and Benefits', 1680000, ''],
        ['5200', 'Administrative Expense', 420000, ''],
        ['5300', 'Depreciation Expense', 310000, ''],
        ['5400', 'Provision for Loan Losses', 250000, ''],
        ['5500', 'Member Benefits', 350000, ''],
        ['5600', 'Cost of Goods Sold', 1950000, ''],
        ['5900', 'Other Expenses', 180000, ''],
      ],
      {
        subtitle: 'Pre-closing · All branches',
        period: 'As of November 30, 2025',
        meta: [{ label: 'Currency', value: 'PHP' }, { label: 'Prepared by', value: 'Accounting Department' }, { label: 'Status', value: 'Balanced' }],
        totals: ['', 'TOTAL', 78450000, 78450000],
        notes: ['Totals are equal, indicating the ledger is in balance before period closing.', 'Balances are in Philippine pesos and are rounded to the nearest peso.'],
        signatures: ['Prepared: A. Bautista · Accounting Head', 'Reviewed: R. Tolentino · General Manager'],
      },
    ),
    actions: ['report', 'print'],
  }),

  page('Accounting & Finance', '/accounting/income-statement', 'Income Statement', 'Statement of revenue and expenses for the fiscal year, showing the cooperative’s net surplus.', {
    kpis: [kpi('Total revenue', '₱7.00M', 'FY 2025', 'Interest-driven', 'positive'), kpi('Total expenses', '₱5.76M', '82.3% of revenue', 'Including COGS', 'default'), kpi('Net surplus', '₱1.24M', '17.7% net margin', 'Before patronage refund', 'positive'), kpi('Interest income', '₱4.85M', '69.3% of revenue', 'Loan portfolio', 'info')],
    report: report(
      'Statement of Surplus and Deficit',
      [textCol('Particulars'), moneyCol('Amount (₱)')],
      [
        ['REVENUE', ''],
        ['Interest income – loans', 4850000],
        ['Interest income – investments', 210000],
        ['Service fees and penalties', 380000],
        ['Store sales revenue', 1560000],
        ['TOTAL REVENUE', 7000000],
        ['', ''],
        ['EXPENSES', ''],
        ['Interest on member deposits', 620000],
        ['Salaries and employee benefits', 1680000],
        ['Administrative and general expenses', 420000],
        ['Depreciation', 310000],
        ['Provision for loan losses', 250000],
        ['Member benefits', 350000],
        ['Cost of goods sold – store', 1950000],
        ['Other operating expenses', 180000],
        ['TOTAL EXPENSES', 5760000],
        ['', ''],
        ['NET SURPLUS FOR THE YEAR', 1240000],
      ],
      {
        subtitle: 'For the year ended December 31, 2025',
        period: 'All branches · Unaudited draft',
        meta: [{ label: 'Currency', value: 'PHP' }, { label: 'Net margin', value: '17.7%' }, { label: 'Prepared', value: 'Dec 31, 2025' }],
        notes: ['Net surplus is before allocation to statutory reserves and patronage refund.', 'Interest on loans is recognized using the accrual basis.', 'Demo statement – not an audited financial statement.'],
        signatures: ['Arnel P. Bautista · Accounting Head', 'Lourdes T. Bacani · Treasurer', 'Rebecca V. Tolentino · General Manager'],
      },
    ),
    actions: ['report', 'print'],
  }),

  page('Accounting & Finance', '/accounting/balance-sheet', 'Balance Sheet', 'Statement of financial position: assets, liabilities and member equity as of the reporting date.', {
    kpis: [kpi('Total assets', '₱71.94M', 'Dec 31, 2025', 'Loans are 57.3%', 'default'), kpi('Total liabilities', '₱32.50M', '45.2% of assets', 'Member deposits 69.8%', 'warning'), kpi('Total equity', '₱39.44M', '54.8% of assets', 'Members own the rest', 'positive'), kpi('Check', 'Balanced', 'Assets = L + E', '₱71.94M = ₱71.94M', 'positive')],
    report: report(
      'Statement of Financial Position',
      [textCol('Particulars'), moneyCol('Amount (₱)')],
      [
        ['ASSETS', ''],
        ['Cash and cash equivalents', 8420000],
        ['Loans receivable – net of allowance', 41250000],
        ['Accounts receivable', 2440000],
        ['Inventory – consumer store', 1850000],
        ['Investments', 5000000],
        ['Property and equipment – net', 12300000],
        ['Other assets', 680000],
        ['TOTAL ASSETS', 71940000],
        ['', ''],
        ['LIABILITIES', ''],
        ['Savings deposits payable', 18500000],
        ['Time deposits payable', 4200000],
        ['Accounts payable', 1250000],
        ['Borrowings', 8000000],
        ['Other liabilities', 550000],
        ['TOTAL LIABILITIES', 32500000],
        ['', ''],
        ['MEMBERS’ EQUITY', ''],
        ['Share capital', 35000000],
        ['Statutory reserves', 1200000],
        ['Retained earnings', 3240000],
        ['TOTAL EQUITY', 39440000],
        ['TOTAL LIABILITIES AND EQUITY', 71940000],
      ],
      {
        subtitle: 'As of December 31, 2025',
        period: 'All branches · Unaudited draft',
        meta: [{ label: 'Currency', value: 'PHP' }, { label: 'Comparison', value: 'Prior year not shown in demo' }],
        notes: ['Loans receivable is net of ₱750,000 allowance for loan losses.', 'Figures are demo values and do not represent an audited statement.', 'Assets equal liabilities plus equity: ₱71,940,000.'],
        signatures: ['Arnel P. Bautista · Accounting Head', 'Lourdes T. Bacani · Treasurer', 'Rebecca V. Tolentino · General Manager'],
      },
    ),
    actions: ['report', 'print'],
  }),

  page('Accounting & Finance', '/accounting/cash-flow', 'Cash Flow Statement', 'Cash generated and used by operating, investing and financing activities.', {
    kpis: [kpi('Net cash from operations', '₱300K', 'Positive', 'Collections-driven', 'positive'), kpi('Net cash used in investing', '(₱1.65M)', 'PPE & investments', 'Capital projects', 'warning'), kpi('Net cash from financing', '₱600K', 'Net of dividends', 'Share capital inflows', 'info'), kpi('Net change in cash', '(₱750K)', 'Ending ₱8.42M', 'Ties to balance sheet', 'default', 'down')],
    report: report(
      'Statement of Cash Flows',
      [textCol('Particulars'), moneyCol('Amount (₱)')],
      [
        ['CASH FLOWS FROM OPERATING ACTIVITIES', ''],
        ['Net surplus for the year', 1240000],
        ['Adjustments: depreciation', 310000],
        ['Adjustments: provision for loan losses', 250000],
        ['Increase in loans receivable', -3200000],
        ['Increase in inventory', -250000],
        ['Increase in accounts receivable', -440000],
        ['Increase in savings and time deposits', 2250000],
        ['Increase in accounts payable', 320000],
        ['Decrease in other liabilities', -180000],
        ['NET CASH FROM OPERATING ACTIVITIES', 300000],
        ['', ''],
        ['CASH FLOWS FROM INVESTING ACTIVITIES', ''],
        ['Acquisition of property and equipment', -1150000],
        ['Purchase of investments', -500000],
        ['NET CASH USED IN INVESTING ACTIVITIES', -1650000],
        ['', ''],
        ['CASH FLOWS FROM FINANCING ACTIVITIES', ''],
        ['Proceeds from share capital subscriptions', 1900000],
        ['Dividends paid', -600000],
        ['Repayment of borrowings', -700000],
        ['NET CASH FROM FINANCING ACTIVITIES', 600000],
        ['', ''],
        ['NET DECREASE IN CASH', -750000],
        ['CASH AT BEGINNING OF YEAR', 9170000],
        ['CASH AT END OF YEAR', 8420000],
      ],
      {
        subtitle: 'For the year ended December 31, 2025',
        period: 'All branches · Indirect method',
        meta: [{ label: 'Currency', value: 'PHP' }, { label: 'Method', value: 'Indirect' }],
        notes: ['Cash includes cash on hand and cash in bank. Ending cash of ₱8.42M agrees with the balance sheet.', 'Demo statement for presentation purposes only.'],
        signatures: ['Arnel P. Bautista · Accounting Head', 'Lourdes T. Bacani · Treasurer'],
      },
    ),
    actions: ['report', 'print'],
  }),

  page('Accounting & Finance', '/accounting/budget', 'Budget Management', 'Approved 2026 budget versus actual utilization by department and expense class.', {
    kpis: [kpi('Approved budget', '₱68.20M', 'FY 2026', 'Board-approved', 'default'), kpi('Utilized YTD', '₱41.86M', '61.4%', 'As of Dec 19', 'info'), kpi('Available', '₱26.34M', '38.6%', 'Remaining', 'positive'), kpi('Overspending lines', '2', '₱84,200', 'Require explanation', 'danger')],
    table: table(
      [col.id('Budget code'), col.text('department', 'Department / cost center'), col.text('category', 'Expense class'), col.money('budget', 'Approved budget'), col.money('actual', 'Actual'), col.money('variance', 'Variance'), col.percent('utilization', 'Utilization'), col.status('status', 'Status')],
      [
        { id: 'BD-001', department: 'Loans Department', category: 'Operating expenses', budget: 4200000, actual: 2380000, variance: 1820000, utilization: 56.7, status: 'Within budget' },
        { id: 'BD-002', department: 'Treasury', category: 'Interest expense', budget: 8400000, actual: 6890000, variance: 1510000, utilization: 82.0, status: 'Within budget' },
        { id: 'BD-003', department: 'Human Resources', category: 'Salaries & benefits', budget: 21600000, actual: 16800000, variance: 4800000, utilization: 77.8, status: 'Within budget' },
        { id: 'BD-004', department: 'Consumer Store', category: 'Cost of goods', budget: 18600000, actual: 18900000, variance: -300000, utilization: 101.6, status: 'Over budget' },
        { id: 'BD-005', department: 'IT Department', category: 'IT & software', budget: 2400000, actual: 1460200, variance: 939800, utilization: 60.8, status: 'Within budget' },
        { id: 'BD-006', department: 'Administration', category: 'General & admin', budget: 3600000, actual: 2456800, variance: 1143200, utilization: 68.2, status: 'Within budget' },
      ],
      { addLabel: 'New Budget Line', filters: [statusFilter('Within budget', 'Over budget')] },
    ),
  }),

  page('Accounting & Finance', '/accounting/closing', 'Financial Period Closing', 'Month-end and year-end closing checklist, controls and lock status per period.', {
    kpis: [kpi('Current period', 'November 2025', 'Closed Nov 30', 'December open', 'info'), kpi('Closing tasks', '8 of 12', 'November cycle', '4 remaining', 'warning'), kpi('Unposted entries', '3', 'Must clear before close', 'Warning', 'danger'), kpi('Last closed by', 'A. Bautista', 'Nov 30, 2025', 'Accounting Head', 'default')],
    table: table(
      [col.id('Task ID'), col.text('task', 'Closing task'), col.text('owner', 'Owner'), col.date('due', 'Due date'), col.text('period', 'Period'), col.status('status', 'Status'), col.text('notes', 'Notes')],
      [
        { id: 'CL-01', task: 'Post all cash receipts and disbursements', owner: 'Treasury', due: '2025-12-31', period: 'December 2025', status: 'Completed', notes: '2,184 receipts posted' },
        { id: 'CL-02', task: 'Reconcile all bank accounts', owner: 'Accounting', due: '2025-12-31', period: 'December 2025', status: 'In Progress', notes: 'Metrobank Bauang pending' },
        { id: 'CL-03', task: 'Accrue loan interest income', owner: 'Accounting', due: '2025-12-31', period: 'December 2025', status: 'Completed', notes: '₱38,500 posted' },
        { id: 'CL-04', task: 'Value inventory and record shrinkage', owner: 'Warehouse', due: '2025-12-28', period: 'December 2025', status: 'Pending', notes: 'Physical count variance open' },
        { id: 'CL-05', task: 'Recompute allowance for loan losses', owner: 'Credit & Accounting', due: '2025-12-31', period: 'December 2025', status: 'Completed', notes: '₱750,000 allowance' },
        { id: 'CL-06', task: 'Review unposted journal vouchers', owner: 'Accounting', due: '2025-12-30', period: 'December 2025', status: 'Pending', notes: '3 drafts remain' },
        { id: 'CL-07', task: 'Generate financial statements for approval', owner: 'Accounting Head', due: '2026-01-10', period: 'FY 2025', status: 'Pending', notes: 'After December close' },
      ],
      { addLabel: 'Add Task', filters: [statusFilter('Completed', 'In Progress', 'Pending')] },
    ),
  }),
]
