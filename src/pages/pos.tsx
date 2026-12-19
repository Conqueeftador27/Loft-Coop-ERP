import type { PageConfig } from '../components/ModulePage'
import { PRODUCTS } from '../data/demo'
import { branchFilter, col, kpi, moneyCol, numCol, page, report, statusFilter, table, textCol } from './helpers'

const productRows = PRODUCTS.map((p) => ({ ...p, id: p.code, value: p.stock * p.cost }))

export const POS_PAGES: PageConfig[] = [
  page('Consumer Store / POS', '/pos/products', 'Product Catalog', 'Store merchandise available across POS terminals, with member and regular pricing.', {
    kpis: [kpi('Store SKUs', '12', '4 categories', 'Across 3 warehouses', 'default'), kpi('Retail value', '₱184,300', 'At selling price', 'On-hand stock', 'positive'), kpi('Low stock', '4', '1 out of stock', 'Reorder required', 'warning'), kpi('Average margin', '18.4%', 'Cost to price', 'Grocery-led', 'info')],
    table: table(
      [col.id('Product code'), col.text('name', 'Product name'), col.text('category', 'Category'), col.number('stock', 'Stock'), col.text('unit', 'Unit'), col.money('cost', 'Unit cost'), col.money('price', 'Selling price'), col.money('value', 'Stock value'), col.status()],
      productRows,
      { addLabel: 'Add Product', filters: [{ key: 'category', label: 'Category', options: ['Grocery', 'Beverages', 'Household', 'School supplies', 'Health', 'Hardware'] }, statusFilter('In Stock', 'Low Stock', 'Out of Stock')] },
    ),
  }),

  page('Consumer Store / POS', '/pos/sales', 'Sales Transactions', 'All POS sales across terminals with payment type, cashier and posting status.', {
    kpis: [kpi('Sales today', '₱28,450', '86 transactions', '3 terminals', 'positive', 'up'), kpi('Sales this month', '₱642,800', '+8.2% vs Nov', 'Target ₱680K', 'positive', 'up'), kpi('Average basket', '₱331', 'Per transaction', 'Members 38%', 'default'), kpi('Voided sales', '2', '₱184', 'Manager-approved', 'danger')],
    table: table(
      [col.id('OR / POS no.'), col.date('date', 'Date'), col.text('customer', 'Customer'), col.text('items', 'Items'), col.money('amount', 'Amount'), col.text('payment', 'Payment'), col.text('cashier', 'Cashier'), col.text('terminal', 'Terminal'), col.status('status', 'Status')],
      [
        { id: 'POS-091883', date: '2025-12-05', customer: 'Walk-in Customer', items: '4 items', amount: 1245.5, payment: 'Cash', cashier: 'Marlon T. Cabrera', terminal: 'T-01 Main', status: 'Posted' },
        { id: 'POS-091882', date: '2025-12-05', customer: 'Maria Elena B. Dela Cruz', items: '6 items', amount: 1864.25, payment: 'Cash', cashier: 'Marlon T. Cabrera', terminal: 'T-01 Main', status: 'Posted' },
        { id: 'POS-091881', date: '2025-12-05', customer: 'Walk-in Customer', items: '2 items', amount: 168, payment: 'GCash (demo)', cashier: 'Marlon T. Cabrera', terminal: 'T-01 Main', status: 'Posted' },
        { id: 'POS-091880', date: '2025-12-05', customer: 'Juan P. Santos', items: '9 items', amount: 3240, payment: 'Member charge', cashier: 'Liza M. Ocampo', terminal: 'T-02 Bauang', status: 'Posted' },
        { id: 'POS-091879', date: '2025-12-04', customer: 'Walk-in Customer', items: '3 items', amount: 412.75, payment: 'Cash', cashier: 'Liza M. Ocampo', terminal: 'T-02 Bauang', status: 'Posted' },
        { id: 'POS-091878', date: '2025-12-04', customer: 'Walk-in Customer', items: '1 item', amount: 92, payment: 'Cash', cashier: 'Marlon T. Cabrera', terminal: 'T-01 Main', status: 'Voided' },
      ],
      { addLabel: 'New Sale', filters: [branchFilter('terminal'), statusFilter('Posted', 'Voided')], rowLink: undefined },
    ),
  }),

  page('Consumer Store / POS', '/pos/returns', 'Returns & Refunds', 'Customer returns, exchange and refund processing with approval trail.', {
    kpis: [kpi('Returns this month', '14', '₱4,280 refunded', '0.7% of sales', 'warning'), kpi('Pending approval', '2', '₱640', 'Manager review', 'warning'), kpi('Items restocked', '11 of 14', '78.6%', 'Sellable condition', 'positive'), kpi('Average processing', '12 minutes', 'At the counter', 'Good service', 'positive')],
    table: table(
      [col.id('Return no.'), col.date('date', 'Date'), col.text('customer', 'Customer'), col.text('product', 'Product'), col.number('qty', 'Qty'), col.money('amount', 'Refund amount'), col.text('reason', 'Reason'), col.text('approvedBy', 'Approved by'), col.status('status', 'Status')],
      [
        { id: 'RT-2025-0188', date: '2025-12-05', customer: 'Maria Elena B. Dela Cruz', product: 'Instant Coffee 100g', qty: 1, amount: 105, reason: 'Damaged packaging', approvedBy: 'Marlon T. Cabrera', status: 'Refunded' },
        { id: 'RT-2025-0187', date: '2025-12-04', customer: 'Walk-in Customer', product: 'Cooking Oil 1L', qty: 2, amount: 196, reason: 'Wrong item', approvedBy: 'Marlon T. Cabrera', status: 'Refunded' },
        { id: 'RT-2025-0186', date: '2025-12-04', customer: 'Juan P. Santos', product: 'LED Bulb 9W', qty: 1, amount: 120, reason: 'Defective', approvedBy: 'Pending', status: 'For Approval' },
        { id: 'RT-2025-0185', date: '2025-12-02', customer: 'Walk-in Customer', product: 'Notebook 200 leaves', qty: 3, amount: 135, reason: 'Exchanged', approvedBy: 'Liza M. Ocampo', status: 'Completed' },
        { id: 'RT-2025-0184', date: '2025-11-30', customer: 'Walk-in Customer', product: 'Bottled Water 500ml', qty: 6, amount: 90, reason: 'Customer changed mind', approvedBy: 'Marlon T. Cabrera', status: 'Refunded' },
      ],
      { addLabel: 'Process Return', filters: [statusFilter('Refunded', 'For Approval', 'Completed')] },
    ),
  }),

  page('Consumer Store / POS', '/pos/discounts', 'Discounts', 'Discount policies for members, seniors, PWDs and promotional campaigns.', {
    kpis: [kpi('Active schemes', '5', '2 promotional', 'Applied at POS', 'info'), kpi('Discount given this month', '₱32,840', '5.1% of sales', 'Member + statutory', 'warning'), kpi('Member discount share', '₱18,420', '56.1%', '5% for members', 'positive'), kpi('Promotions ending', '1', 'Dec 31', 'Holiday bundle', 'warning')],
    table: table(
      [col.id('Scheme code'), col.text('name', 'Discount name'), col.percent('rate', 'Rate'), col.text('appliesTo', 'Applies to'), col.text('requirement', 'Requirement'), col.date('validity', 'Valid until'), col.status('status', 'Status')],
      [
        { id: 'DS-MEM', name: 'Member Discount', rate: 5, appliesTo: 'All store items', requirement: 'Active cooperative member', validity: '2026-12-31', status: 'Active' },
        { id: 'DS-SEN', name: 'Senior Citizen', rate: 20, appliesTo: 'Basic necessities', requirement: 'Senior ID (statutory)', validity: '2026-12-31', status: 'Active' },
        { id: 'DS-PWD', name: 'PWD Discount', rate: 20, appliesTo: 'Basic necessities', requirement: 'PWD ID (statutory)', validity: '2026-12-31', status: 'Active' },
        { id: 'DS-HOL', name: 'Holiday Bundle Promo', rate: 10, appliesTo: 'Grocery bundles', requirement: 'Minimum ₱1,000 purchase', validity: '2025-12-31', status: 'Active' },
        { id: 'DS-GA', name: 'General Assembly Rebate', rate: 3, appliesTo: 'Store purchase', requirement: 'GA attendance certificate', validity: '2026-02-28', status: 'Scheduled' },
      ],
      { addLabel: 'New Discount Scheme' },
    ),
  }),

  page('Consumer Store / POS', '/pos/member-pricing', 'Member Pricing', 'Member-specific price lists and privileges applied automatically at the POS.', {
    table: table(
      [col.id('Price list'), col.text('name', 'Price list name'), col.percent('discount', 'Discount'), col.text('segment', 'Member segment'), col.text('items', 'Items covered'), col.date('updated', 'Last updated'), col.status('status', 'Status')],
      [
        { id: 'PL-01', name: 'Regular Member Price', discount: 5, segment: 'Regular members', items: 'All store items', updated: '2025-11-01', status: 'Active' },
        { id: 'PL-02', name: 'Associate Member Price', discount: 3, segment: 'Associate members', items: 'All store items', updated: '2025-11-01', status: 'Active' },
        { id: 'PL-03', name: 'Board & Officers', discount: 5, segment: 'Board / committee', items: 'All store items', updated: '2025-09-15', status: 'Active' },
        { id: 'PL-04', name: 'Employee Price', discount: 8, segment: 'Employees', items: 'Selected items', updated: '2025-10-20', status: 'Active' },
        { id: 'PL-05', name: 'Bulk Purchase (institutional)', discount: 10, segment: 'Institutional members', items: 'Min. ₱5,000', updated: '2025-08-02', status: 'Inactive' },
      ],
      { addLabel: 'New Price List' },
    ),
  }),

  page('Consumer Store / POS', '/pos/shifts', 'Cashier Shifts', 'Terminal shift opening, cash counts, and end-of-day turnover per cashier.', {
    kpis: [kpi('Open shifts', '2', 'T-01 Main · T-02 Bauang', 'Since 8:00 AM', 'positive'), kpi('Cash on hand', '₱68,420', 'Across terminals', 'Expected ₱68,112', 'warning'), kpi('Variance', '₱308', 'Over/short', 'Within tolerance ₱500', 'warning'), kpi('Sales per shift', '₱28,450', 'Today', '86 transactions', 'default')],
    table: table(
      [col.id('Shift no.'), col.text('cashier', 'Cashier'), col.text('terminal', 'Terminal'), col.date('date', 'Date'), col.text('opened', 'Opened'), col.text('closed', 'Closed'), col.money('beginning', 'Beginning cash'), col.money('sales', 'Sales'), col.money('variance', 'Over / short'), col.status('status', 'Status')],
      [
        { id: 'SH-2025-0388', cashier: 'Marlon T. Cabrera', terminal: 'T-01 Main', date: '2025-12-05', opened: '08:00 AM', closed: 'Open', beginning: 250000, sales: 18420, variance: 120, status: 'Open' },
        { id: 'SH-2025-0387', cashier: 'Liza M. Ocampo', terminal: 'T-02 Bauang', date: '2025-12-05', opened: '08:00 AM', closed: 'Open', beginning: 100000, sales: 10030, variance: 188, status: 'Open' },
        { id: 'SH-2025-0386', cashier: 'Marlon T. Cabrera', terminal: 'T-01 Main', date: '2025-12-04', opened: '08:00 AM', closed: '05:02 PM', beginning: 250000, sales: 21460, variance: 0, status: 'Closed' },
        { id: 'SH-2025-0385', cashier: 'Liza M. Ocampo', terminal: 'T-02 Bauang', date: '2025-12-04', opened: '08:05 AM', closed: '05:05 PM', beginning: 100000, sales: 9860, variance: -40, status: 'Closed' },
        { id: 'SH-2025-0384', cashier: 'Rico J. Dizon', terminal: 'T-03 Agoo', date: '2025-12-04', opened: '08:00 AM', closed: '05:00 PM', beginning: 80000, sales: 7640, variance: 0, status: 'Closed' },
      ],
      { addLabel: 'Open Shift', filters: [statusFilter('Open', 'Closed')] },
    ),
  }),

  page('Consumer Store / POS', '/pos/daily', 'Daily Sales', 'Daily sales summary by terminal and payment type with cash reconciliation.', {
    kpis: [kpi('Today gross sales', '₱28,450', '86 transactions', '3 terminals', 'positive', 'up'), kpi('Cash sales', '₱19,860', '69.8%', 'Including member charge settled', 'default'), kpi('Member charges', '₱8,590', '30.2%', 'Billed to accounts', 'info'), kpi('Gross margin', '₱5,220', '18.4%', 'Estimated', 'positive')],
    charts: [
      { type: 'bar', title: 'Sales by hour', subtitle: 'Today · all terminals', currency: true, data: [{ hour: '8AM', sales: 1240 }, { hour: '9AM', sales: 2380 }, { hour: '10AM', sales: 3120 }, { hour: '11AM', sales: 2860 }, { hour: '12PM', sales: 4210 }, { hour: '1PM', sales: 3560 }, { hour: '2PM', sales: 2680 }, { hour: '3PM', sales: 3120 }, { hour: '4PM', sales: 5280 }], series: [{ key: 'sales', label: 'Sales', color: '#2557d8' }] },
    ],
    table: table(
      [col.date('date', 'Date'), col.money('gross', 'Gross sales'), col.money('cash', 'Cash'), col.money('charge', 'Member charge'), col.money('gcash', 'GCash (demo)'), col.money('refunds', 'Refunds'), col.money('net', 'Net sales'), col.status('status', 'Status')],
      [
        { id: 'DAY-1205', date: '2025-12-05', gross: 28450, cash: 19860, charge: 8590, gcash: 0, refunds: 301, net: 28149, status: 'Open' },
        { id: 'DAY-1204', date: '2025-12-04', gross: 38960, cash: 24620, charge: 13860, gcash: 480, refunds: 420, net: 38540, status: 'Reconciled' },
        { id: 'DAY-1203', date: '2025-12-03', gross: 31280, cash: 21400, charge: 9880, refunds: 0, gcash: 0, net: 31280, status: 'Reconciled' },
        { id: 'DAY-1202', date: '2025-12-02', gross: 29640, cash: 18940, charge: 10700, gcash: 0, refunds: 135, net: 29505, status: 'Reconciled' },
        { id: 'DAY-1201', date: '2025-12-01', gross: 41200, cash: 26800, charge: 14400, gcash: 0, refunds: 90, net: 41110, status: 'Reconciled' },
      ],
      { readOnly: true },
    ),
  }),

  page('Consumer Store / POS', '/pos/reports', 'Sales Reports', 'Printable store sales and margin reports by period, terminal and product category.', {
    kpis: [kpi('Sales this month', '₱642,800', '+8.2% MoM', 'Target ₱680,000', 'positive', 'up'), kpi('Gross margin', '₱118,200', '18.4%', 'Estimated', 'positive'), kpi('Transactions', '1,942', 'Avg. ₱331', 'Basket size', 'default'), kpi('Top category', 'Grocery', '₱382,400', '59.5% of sales', 'info')],
    report: report(
      'Consumer Store Sales Report',
      [textCol('Category'), numCol('Transactions'), moneyCol('Gross sales'), moneyCol('Cost of goods'), moneyCol('Gross margin'), numCol('Margin %')],
      [
        ['Grocery', 842, 382400, 316800, 65600, 17.2],
        ['Beverages', 386, 118600, 94200, 24400, 20.6],
        ['Household', 274, 68400, 54100, 14300, 20.9],
        ['School supplies', 198, 34200, 27800, 6400, 18.7],
        ['Health', 132, 24100, 19800, 4300, 17.8],
        ['Hardware', 110, 15100, 12600, 2500, 16.6],
      ],
      {
        subtitle: 'By product category · All terminals',
        period: 'For the month ended December 31, 2025',
        meta: [{ label: 'Currency', value: 'PHP' }, { label: 'Prepared', value: 'Dec 31, 2025' }],
        totals: ['TOTAL', 1942, 642800, 525300, 117500, 18.3],
        notes: ['Figures are demo values from the POS sample dataset.', 'Member charges are included in gross sales and billed monthly.'],
        signatures: ['Cashier: Marlon T. Cabrera', 'Store Supervisor: Sheila M. Ramos', 'Accounting Head: Arnel P. Bautista'],
      },
    ),
    actions: ['report', 'print'],
  }),
]
