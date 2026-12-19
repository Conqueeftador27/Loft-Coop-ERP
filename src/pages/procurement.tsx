import type { PageConfig } from '../components/ModulePage'
import { PRODUCTS, PURCHASE_ORDERS, SUPPLIERS } from '../data/demo'
import { branchFilter, col, kpi, page, report, statusFilter, table } from './helpers'

/* ------------------------------ Shared demo data ----------------------------- */

const poRows = PURCHASE_ORDERS.map((po) => ({ ...po, status: po.approval }))

const productName = (code: string) => PRODUCTS.find((p) => p.code === code)?.name ?? code

const supplierOptions = SUPPLIERS.map((s) => s.name)
const branchOptions = ['Main Office', 'Branch 2 – Bauang', 'Branch 3 – Agoo']

export const PROCUREMENT_PAGES: PageConfig[] = [
  page('Procurement', '/procurement', 'Procurement Dashboard', 'Overview of purchasing activity, supplier performance, deliveries and pending approvals across all branches.', {
    kpis: [
      kpi('Purchase orders this month', '42', '+6 vs Nov', 'Across 3 branches', 'default', 'up'),
      kpi('PO value this month', '₱2.84M', '+12.4% vs Nov', 'Approved and posted', 'positive', 'up'),
      kpi('Pending approvals', '7', '3 urgent', 'Requisitions, POs, payments', 'warning', 'flat'),
      kpi('Accredited suppliers', '4 of 6', '1 on probation', 'Supplier directory', 'default', 'flat'),
      kpi('Payables due in 30 days', '₱1.26M', '4 invoices', 'Supplier payments', 'danger', 'down'),
    ],
    charts: [
      {
        type: 'bar',
        title: 'Procurement spend by month',
        subtitle: 'Purchase order value vs payments released, 2025',
        data: [
          { month: 'Jul', spend: 1_820_000, paid: 1_540_000 },
          { month: 'Aug', spend: 2_140_000, paid: 1_960_000 },
          { month: 'Sep', spend: 1_960_000, paid: 1_780_000 },
          { month: 'Oct', spend: 2_480_000, paid: 2_120_000 },
          { month: 'Nov', spend: 2_620_000, paid: 2_380_000 },
          { month: 'Dec', spend: 2_840_000, paid: 2_310_000 },
        ],
        series: [
          { key: 'spend', label: 'PO value' },
          { key: 'paid', label: 'Payments released' },
        ],
        currency: true,
        legend: true,
      },
      {
        type: 'donut',
        title: 'Spend by supplier category',
        subtitle: 'Year-to-date purchase order value',
        data: [
          { name: 'Agricultural supplies', value: 2_460_000 },
          { name: 'Consumer goods', value: 1_980_000 },
          { name: 'Office & IT equipment', value: 1_240_000 },
          { name: 'Hardware & construction', value: 860_000 },
          { name: 'Printing services', value: 420_000 },
          { name: 'Merchandise', value: 310_000 },
        ],
        xKey: 'name',
        series: [{ key: 'value', label: 'Spend' }],
        currency: true,
        height: 240,
      },
    ],
    table: table(
      [col.id('PO no.'), col.text('supplier', 'Supplier'), col.date('date', 'Order date'), col.text('delivery', 'Delivery'), col.money('amount', 'Amount'), col.status('status', 'Approval')],
      poRows,
      {
        addLabel: 'New Purchase Order',
        filters: [branchFilter(), statusFilter('Approved', 'For Approval', 'Pending', 'Rejected'), { key: 'delivery', label: 'Delivery', options: ['Delivered', 'Partially Delivered', 'Pending', 'Cancelled'] }],
        exportName: 'procurement-dashboard-orders',
        formFields: [
          { name: 'supplier', label: 'Supplier', type: 'select', options: supplierOptions, required: true },
          { name: 'date', label: 'Order date', type: 'date', required: true },
          { name: 'amount', label: 'Order amount (₱)', type: 'number', required: true },
          { name: 'branch', label: 'Branch', type: 'select', options: branchOptions, required: true },
          { name: 'delivery', label: 'Delivery status', type: 'select', options: ['Pending', 'Partially Delivered', 'Delivered', 'Cancelled'] },
          { name: 'status', label: 'Approval status', type: 'select', options: ['For Approval', 'Approved', 'Rejected'] },
        ],
      },
    ),
    panels: [
      {
        title: 'Awaiting approval',
        subtitle: 'Documents in the procurement queue',
        icon: 'clock',
        items: [
          { title: 'PO-2025-0189 · North Luzon Office Solutions', meta: '₱74,800 · submitted Nov 25', badge: 'For Approval', tone: 'warning' },
          { title: 'PR-2025-0342 · Office supplies replenishment', meta: '₱18,240 · submitted Dec 1', badge: 'For Approval', tone: 'warning' },
          { title: 'PV-2025-0118 · Prime Print & Packaging', meta: '₱16,400 · submitted Dec 2', badge: 'Pending', tone: 'info' },
        ],
        footer: 'Open Procurement Approvals to act on these documents',
      },
      {
        title: 'Top suppliers by spend',
        subtitle: 'Year to date, 2025',
        icon: 'stock',
        items: [
          { title: 'Bauang Grocers Wholesale', meta: '₱1,980,000 · 26.4% of spend', badge: 'Accredited', tone: 'positive' },
          { title: 'Ilocos Agri Supply Corporation', meta: '₱1,640,000 · 21.9%', badge: 'Accredited', tone: 'positive' },
          { title: 'North Luzon Office Solutions', meta: '₱1,240,000 · 16.5%', badge: 'Accredited', tone: 'positive' },
          { title: 'La Union Hardware Depot', meta: '₱860,000 · 11.5%', badge: 'On probation', tone: 'warning' },
        ],
      },
      {
        title: 'Delivery watch',
        subtitle: 'Open deliveries this week',
        icon: 'alert',
        items: [
          { title: 'PO-2025-0190 · Ilocos Agri Supply', meta: 'Due Dec 22 · 3 of 5 items received', badge: 'Partially Delivered', tone: 'warning' },
          { title: 'PO-2025-0194 · North Luzon Office Solutions', meta: 'Due Dec 23 · 12 items', badge: 'Pending', tone: 'info' },
          { title: 'PO-2025-0195 · Bauang Grocers Wholesale', meta: 'Due Dec 24 · 8 items', badge: 'Pending', tone: 'info' },
          { title: 'PO-2025-0196 · Prime Print & Packaging', meta: 'Overdue since Dec 18', badge: 'Pending', tone: 'danger' },
        ],
      },
    ],
  }),

  page('Procurement', '/procurement/requisitions', 'Purchase Requisitions', 'Departmental purchase requests with estimated amounts, sourcing status and approval trail.', {
    kpis: [
      kpi('Open requisitions', '12', '4 filed this week', 'Awaiting sourcing', 'default', 'up'),
      kpi('For approval', '5', '2 urgent', 'Department heads', 'warning', 'flat'),
      kpi('Approved this month', '28', '+7 vs Nov', 'Converted to purchase orders', 'positive', 'up'),
      kpi('Total requested', '₱785,400', 'December 2025', 'All departments', 'default', 'up'),
    ],
    table: table(
      [col.id('Requisition no.'), col.text('requester', 'Requested by'), col.text('department', 'Department'), col.date('date', 'Requested'), col.text('purpose', 'Purpose'), col.money('amount', 'Estimated amount'), col.text('branch', 'Branch'), col.status('status', 'Status')],
      [
        { id: 'PR-2025-0342', requester: 'Sheila M. Ramos', department: 'Warehouse', date: '2025-12-01', purpose: 'Office supplies replenishment', amount: 18240, branch: 'Main Office', status: 'For Approval' },
        { id: 'PR-2025-0341', requester: 'Grace L. Aquino', department: 'Human Resources', date: '2025-11-29', purpose: 'Training materials – branch managers', amount: 32500, branch: 'Main Office', status: 'Approved' },
        { id: 'PR-2025-0340', requester: 'Dennis M. Olario', department: 'Operations', date: '2025-11-28', purpose: 'Warehouse shelving units (Bauang)', amount: 68900, branch: 'Branch 2 – Bauang', status: 'For Approval' },
        { id: 'PR-2025-0339', requester: 'Marilou S. Fontanilla', department: 'Operations', date: '2025-11-26', purpose: 'Store fixtures – Agoo outlet', amount: 45750, branch: 'Branch 3 – Agoo', status: 'Approved' },
        { id: 'PR-2025-0338', requester: 'Marlon T. Cabrera', department: 'Treasury', date: '2025-11-25', purpose: 'Check writer and security paper', amount: 15800, branch: 'Main Office', status: 'Pending' },
        { id: 'PR-2025-0337', requester: 'Paolo J. Reyes', department: 'Collections', date: '2025-11-22', purpose: 'Field collection supplies', amount: 9400, branch: 'Branch 2 – Bauang', status: 'Rejected' },
        { id: 'PR-2025-0336', requester: 'Jocelyn R. Fernandez', department: 'Loans', date: '2025-11-20', purpose: 'Loan forms printing (Q4)', amount: 12750, branch: 'Main Office', status: 'Approved' },
      ],
      {
        addLabel: 'New Requisition',
        filters: [branchFilter(), statusFilter('For Approval', 'Approved', 'Pending', 'Rejected'), { key: 'department', label: 'Department', options: ['Warehouse', 'Human Resources', 'Operations', 'Treasury', 'Collections', 'Loans'] }],
        exportName: 'purchase-requisitions',
        formFields: [
          { name: 'requester', label: 'Requested by', required: true },
          { name: 'department', label: 'Department', type: 'select', options: ['Warehouse', 'Human Resources', 'Operations', 'Treasury', 'Collections', 'Loans'], required: true },
          { name: 'date', label: 'Date requested', type: 'date', required: true },
          { name: 'purpose', label: 'Purpose / justification', type: 'textarea', required: true },
          { name: 'amount', label: 'Estimated amount (₱)', type: 'number' },
          { name: 'branch', label: 'Branch', type: 'select', options: branchOptions },
          { name: 'status', label: 'Status', type: 'select', options: ['For Approval', 'Approved', 'Pending', 'Rejected'] },
        ],
      },
    ),
  }),

  page('Procurement', '/procurement/suppliers', 'Supplier Directory', 'Master list of accredited suppliers, contacts and category coverage for cooperative purchases.', {
    kpis: [
      kpi('Registered suppliers', '6', '1 added this quarter', 'Master supplier file', 'default', 'up'),
      kpi('Accredited', '4', '66.7% of total', 'Valid accreditation', 'positive', 'flat'),
      kpi('On probation', '1', 'La Union Hardware Depot', 'Improvement plan active', 'warning', 'flat'),
      kpi('Suspended', '1', 'Highland Coffee Traders', 'Re-accreditation required', 'danger', 'flat'),
      kpi('Purchases YTD', '₱7.27M', '+9.8% vs 2024', 'From accredited suppliers', 'positive', 'up'),
    ],
    table: table(
      [col.id('Supplier code'), col.text('supplier', 'Supplier name'), col.text('contact', 'Contact person'), col.text('phone', 'Contact number'), col.text('category', 'Category'), col.text('address', 'Address'), col.status()],
      SUPPLIERS.map((s) => ({ id: s.code, supplier: s.name, contact: s.contact, phone: s.phone, category: s.category, address: s.address, status: s.status })),
      {
        addLabel: 'Add Supplier',
        filters: [statusFilter('Accredited', 'On probation', 'Suspended'), { key: 'category', label: 'Category', options: ['Agricultural supplies', 'Office & IT equipment', 'Consumer goods', 'Hardware & construction', 'Printing services', 'Merchandise'] }],
        exportName: 'supplier-directory',
        formFields: [
          { name: 'supplier', label: 'Supplier name', required: true },
          { name: 'category', label: 'Category', type: 'select', options: ['Agricultural supplies', 'Office & IT equipment', 'Consumer goods', 'Hardware & construction', 'Printing services', 'Merchandise'], required: true },
          { name: 'contact', label: 'Contact person', required: true },
          { name: 'phone', label: 'Contact number', placeholder: '09XX-XXX-XXXX' },
          { name: 'address', label: 'Business address', type: 'textarea' },
          { name: 'status', label: 'Accreditation status', type: 'select', options: ['Accredited', 'On probation', 'Suspended'] },
        ],
      },
    ),
  }),

  page('Procurement', '/procurement/accreditation', 'Supplier Accreditation', 'Accreditation applications, document completeness and validity of supplier clearances.', {
    kpis: [
      kpi('Applications in review', '2', '1 renewal', 'Accreditation committee', 'warning', 'flat'),
      kpi('Accredited suppliers', '4', 'of 6 registered', 'Valid for 2026', 'positive', 'flat'),
      kpi('Expiring this quarter', '1', 'Prime Print & Packaging', 'Renewal required', 'danger', 'flat'),
      kpi('Average review time', '4.2 days', '-1.1 days', 'Target ≤ 5 days', 'positive', 'up'),
    ],
    table: table(
      [col.id('Application no.'), col.text('supplier', 'Supplier'), col.text('type', 'Type'), col.date('submitted', 'Submitted'), col.text('documents', 'Documents'), col.date('validUntil', 'Valid until'), col.text('evaluator', 'Evaluated by'), col.status('status', 'Accreditation status')],
      [
        { id: 'AC-2025-0088', supplier: 'Prime Print & Packaging', type: 'Renewal', submitted: '2025-11-18', documents: 'Complete (6/6)', validUntil: '2026-11-30', evaluator: 'Grace L. Aquino', status: 'Accredited' },
        { id: 'AC-2025-0087', supplier: 'North Luzon Office Solutions', type: 'Renewal', submitted: '2025-11-20', documents: 'Complete (6/6)', validUntil: '2026-12-15', evaluator: 'Grace L. Aquino', status: 'Accredited' },
        { id: 'AC-2025-0086', supplier: 'La Union Hardware Depot', type: 'Initial', submitted: '2025-11-12', documents: 'Missing tax clearance (5/6)', validUntil: '2026-05-31', evaluator: 'Sheila M. Ramos', status: 'On probation' },
        { id: 'AC-2025-0085', supplier: 'Bauang Grocers Wholesale', type: 'Renewal', submitted: '2025-11-05', documents: 'Complete (6/6)', validUntil: '2026-10-31', evaluator: 'Grace L. Aquino', status: 'Accredited' },
        { id: 'AC-2025-0084', supplier: 'Ilocos Agri Supply Corporation', type: 'Renewal', submitted: '2025-10-28', documents: 'Complete (6/6)', validUntil: '2026-10-15', evaluator: 'Sheila M. Ramos', status: 'Accredited' },
        { id: 'AC-2025-0083', supplier: 'Highland Coffee Traders', type: 'Renewal', submitted: '2025-10-15', documents: "Expired mayor's permit", validUntil: '2025-10-31', evaluator: 'Sheila M. Ramos', status: 'Suspended' },
        { id: 'AC-2025-0082', supplier: 'San Fernando Electrical Supply', type: 'Initial', submitted: '2025-09-30', documents: 'Complete (6/6)', validUntil: '2026-09-30', evaluator: 'Grace L. Aquino', status: 'For Approval' },
      ],
      {
        addLabel: 'New Accreditation',
        filters: [statusFilter('Accredited', 'On probation', 'Suspended', 'For Approval'), { key: 'type', label: 'Type', options: ['Initial', 'Renewal'] }],
        exportName: 'supplier-accreditation',
        formFields: [
          { name: 'supplier', label: 'Supplier', type: 'select', options: supplierOptions, required: true },
          { name: 'type', label: 'Application type', type: 'select', options: ['Initial', 'Renewal'], required: true },
          { name: 'submitted', label: 'Date submitted', type: 'date' },
          { name: 'validUntil', label: 'Valid until', type: 'date' },
          { name: 'evaluator', label: 'Evaluated by', type: 'select', options: ['Grace L. Aquino', 'Sheila M. Ramos', 'Arnel P. Bautista'] },
          { name: 'documents', label: 'Document status', placeholder: 'e.g. Complete (6/6)' },
          { name: 'status', label: 'Status', type: 'select', options: ['For Approval', 'Accredited', 'On probation', 'Suspended'] },
        ],
      },
    ),
  }),

  page('Procurement', '/procurement/orders', 'Purchase Orders', 'Issued purchase orders with supplier, delivery and approval tracking per branch.', {
    kpis: [
      kpi('Open purchase orders', '9', '2 for approval', 'Not yet fully delivered', 'default', 'flat'),
      kpi('PO value this month', '₱2.84M', '+12.4% vs Nov', '42 purchase orders', 'positive', 'up'),
      kpi('Awaiting approval', '2', '₱133,700', 'North Luzon, La Union Hardware', 'warning', 'flat'),
      kpi('On-time delivery', '88%', '-2.1 pts', 'Target ≥ 90%', 'danger', 'down'),
    ],
    charts: [
      {
        type: 'bar',
        title: 'PO value by month',
        subtitle: 'Approved purchase orders, 2025',
        data: [
          { month: 'Jul', value: 1_820_000 },
          { month: 'Aug', value: 2_140_000 },
          { month: 'Sep', value: 1_960_000 },
          { month: 'Oct', value: 2_480_000 },
          { month: 'Nov', value: 2_620_000 },
          { month: 'Dec', value: 2_840_000 },
        ],
        series: [{ key: 'value', label: 'PO value' }],
        currency: true,
      },
    ],
    table: table(
      [col.id('PO no.'), col.text('supplier', 'Supplier'), col.text('branch', 'Branch'), col.date('date', 'Order date'), col.money('amount', 'Amount'), col.text('delivery', 'Delivery'), col.status('status', 'Approval')],
      poRows,
      {
        addLabel: 'New Purchase Order',
        filters: [branchFilter(), statusFilter('Approved', 'For Approval', 'Pending', 'Rejected'), { key: 'delivery', label: 'Delivery', options: ['Delivered', 'Partially Delivered', 'Pending', 'Cancelled'] }],
        exportName: 'purchase-orders',
        formFields: [
          { name: 'supplier', label: 'Supplier', type: 'select', options: supplierOptions, required: true },
          { name: 'date', label: 'Order date', type: 'date', required: true },
          { name: 'amount', label: 'Order amount (₱)', type: 'number', required: true },
          { name: 'branch', label: 'Branch', type: 'select', options: branchOptions, required: true },
          { name: 'delivery', label: 'Delivery status', type: 'select', options: ['Pending', 'Partially Delivered', 'Delivered', 'Cancelled'] },
          { name: 'status', label: 'Approval status', type: 'select', options: ['For Approval', 'Approved', 'Rejected'] },
          { name: 'remarks', label: 'Remarks / terms', type: 'textarea', placeholder: 'e.g. 30 days, delivered to Main Warehouse' },
        ],
      },
    ),
  }),

  page('Procurement', '/procurement/receiving', 'Receiving Reports', 'Goods received against purchase orders, with warehouse, quantity and discrepancy notes.', {
    kpis: [
      kpi('Receipts this month', '18', '+3 vs Nov', 'All warehouses', 'default', 'up'),
      kpi('Received value', '₱1.92M', 'December 2025', 'Against approved POs', 'positive', 'up'),
      kpi('Partial deliveries', '3', 'Awaiting balance', 'Follow-up with suppliers', 'warning', 'flat'),
      kpi('Discrepancies', '2', '1 short, 1 damaged', 'For supplier claims', 'danger', 'down'),
    ],
    table: table(
      [col.id('RR no.'), col.text('po', 'PO reference'), col.text('supplier', 'Supplier'), col.date('date', 'Received'), col.text('warehouse', 'Warehouse'), col.number('items', 'Items'), col.money('amount', 'Received value'), col.status('status', 'Delivery status')],
      [
        { id: 'RR-2025-0241', po: 'PO-2025-0188', supplier: 'Bauang Grocers Wholesale', date: '2025-11-28', warehouse: 'Main Warehouse', items: 8, amount: 186500, status: 'Delivered' },
        { id: 'RR-2025-0240', po: 'PO-2025-0190', supplier: 'Ilocos Agri Supply Corporation', date: '2025-11-27', warehouse: 'Agoo Warehouse', items: 3, amount: 48900, status: 'Partially Delivered' },
        { id: 'RR-2025-0239', po: 'PO-2025-0192', supplier: 'Prime Print & Packaging', date: '2025-11-27', warehouse: 'Main Warehouse', items: 2, amount: 16400, status: 'Delivered' },
        { id: 'RR-2025-0238', po: 'PO-2025-0185', supplier: 'Bauang Grocers Wholesale', date: '2025-11-24', warehouse: 'Bauang Warehouse', items: 6, amount: 94200, status: 'Delivered' },
        { id: 'RR-2025-0237', po: 'PO-2025-0184', supplier: 'North Luzon Office Solutions', date: '2025-11-21', warehouse: 'Main Warehouse', items: 4, amount: 38600, status: 'Delivered' },
        { id: 'RR-2025-0236', po: 'PO-2025-0183', supplier: 'La Union Hardware Depot', date: '2025-11-18', warehouse: 'Bauang Warehouse', items: 5, amount: 58900, status: 'Partially Delivered' },
        { id: 'RR-2025-0235', po: 'PO-2025-0182', supplier: 'Highland Coffee Traders', date: '2025-11-15', warehouse: 'Main Warehouse', items: 2, amount: 12750, status: 'Pending' },
      ],
      {
        addLabel: 'New Receiving Report',
        filters: [statusFilter('Delivered', 'Partially Delivered', 'Pending'), { key: 'warehouse', label: 'Warehouse', options: ['Main Warehouse', 'Bauang Warehouse', 'Agoo Warehouse'] }],
        exportName: 'receiving-reports',
        formFields: [
          { name: 'po', label: 'PO reference', required: true, placeholder: 'PO-2025-0XXX' },
          { name: 'supplier', label: 'Supplier', type: 'select', options: supplierOptions, required: true },
          { name: 'date', label: 'Date received', type: 'date', required: true },
          { name: 'warehouse', label: 'Warehouse', type: 'select', options: ['Main Warehouse', 'Bauang Warehouse', 'Agoo Warehouse'], required: true },
          { name: 'items', label: 'Items received', type: 'number' },
          { name: 'amount', label: 'Received value (₱)', type: 'number' },
          { name: 'status', label: 'Delivery status', type: 'select', options: ['Delivered', 'Partially Delivered', 'Pending'] },
          { name: 'remarks', label: 'Discrepancy / remarks', type: 'textarea', placeholder: 'Short delivery, damaged items, etc.' },
        ],
      },
    ),
  }),

  page('Procurement', '/procurement/returns', 'Purchase Returns', 'Returned goods to suppliers with reasons, quantities and credit note status.', {
    kpis: [
      kpi('Returns this month', '5', '+2 vs Nov', 'All suppliers', 'warning', 'up'),
      kpi('Return value', '₱48,600', 'December 2025', 'Credit notes pending', 'danger', 'up'),
      kpi('Pending credit', '₱12,400', '2 suppliers', 'Awaiting credit notes', 'warning', 'flat'),
      kpi('Return rate', '1.8%', '-0.3 pts', 'Of received value', 'positive', 'down'),
    ],
    table: table(
      [col.id('Return no.'), col.text('po', 'PO reference'), col.text('supplier', 'Supplier'), col.text('product', 'Item returned'), col.number('qty', 'Qty'), col.text('reason', 'Reason'), col.money('amount', 'Amount'), col.status('status', 'Status')],
      [
        { id: 'PRT-2025-0031', po: 'PO-2025-0183', supplier: 'La Union Hardware Depot', product: productName('PRD-1011'), qty: 12, reason: 'Damaged on delivery', amount: 1020, status: 'Pending' },
        { id: 'PRT-2025-0030', po: 'PO-2025-0190', supplier: 'Ilocos Agri Supply Corporation', product: productName('PRD-1001'), qty: 4, reason: 'Short delivery', amount: 5000, status: 'Posted' },
        { id: 'PRT-2025-0029', po: 'PO-2025-0188', supplier: 'Bauang Grocers Wholesale', product: productName('PRD-1005'), qty: 10, reason: 'Expired stocks', amount: 780, status: 'Posted' },
        { id: 'PRT-2025-0028', po: 'PO-2025-0185', supplier: 'Bauang Grocers Wholesale', product: productName('PRD-1002'), qty: 24, reason: 'Dented cans', amount: 528, status: 'Approved' },
        { id: 'PRT-2025-0027', po: 'PO-2025-0182', supplier: 'Highland Coffee Traders', product: productName('PRD-1003'), qty: 6, reason: 'Wrong item delivered', amount: 492, status: 'Rejected' },
        { id: 'PRT-2025-0026', po: 'PO-2025-0181', supplier: 'North Luzon Office Solutions', product: productName('PRD-1007'), qty: 5, reason: 'Quality defect', amount: 300, status: 'Posted' },
      ],
      {
        addLabel: 'New Return',
        filters: [statusFilter('Pending', 'Posted', 'Approved', 'Rejected'), { key: 'supplier', label: 'Supplier', options: supplierOptions }],
        exportName: 'purchase-returns',
        formFields: [
          { name: 'po', label: 'PO reference', required: true },
          { name: 'supplier', label: 'Supplier', type: 'select', options: supplierOptions, required: true },
          { name: 'product', label: 'Item returned', type: 'select', options: PRODUCTS.map((p) => p.name) },
          { name: 'qty', label: 'Quantity', type: 'number' },
          { name: 'reason', label: 'Reason for return', placeholder: 'Damaged, expired, short delivery…' },
          { name: 'amount', label: 'Amount (₱)', type: 'number' },
          { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Posted', 'Approved', 'Rejected'] },
        ],
      },
    ),
  }),

  page('Procurement', '/procurement/approvals', 'Procurement Approvals', 'Approval queue for requisitions, purchase orders and payment vouchers with assigned approvers.', {
    kpis: [
      kpi('Awaiting approval', '5', '3 urgent', 'Requisitions, POs and payments', 'warning', 'flat'),
      kpi('Value in queue', '₱405,500', 'Across 5 documents', 'Pending decisions', 'default', 'flat'),
      kpi('Approved today', '4', '₱186,400', 'By procurement approvers', 'positive', 'up'),
      kpi('Average turnaround', '1.6 days', '-0.4 days', 'Target ≤ 2 days', 'positive', 'up'),
      kpi('Rejected this month', '2', 'Incomplete documents', 'Returned to requester', 'danger', 'down'),
    ],
    table: table(
      [col.id('Document no.'), col.text('type', 'Document type'), col.text('requester', 'Requested by'), col.text('supplier', 'Supplier / payee'), col.money('amount', 'Amount'), col.date('submitted', 'Submitted'), col.text('approver', 'Current approver'), col.status('status', 'Status')],
      [
        { id: 'AP-1048', type: 'Purchase Order', requester: 'Sheila M. Ramos', supplier: 'North Luzon Office Solutions', amount: 74800, submitted: '2025-12-02', approver: 'Rebecca V. Tolentino', status: 'For Approval' },
        { id: 'AP-1047', type: 'Payment Voucher', requester: 'Marlon T. Cabrera', supplier: 'Prime Print & Packaging', amount: 16400, submitted: '2025-12-02', approver: 'Arnel P. Bautista', status: 'For Approval' },
        { id: 'AP-1046', type: 'Requisition', requester: 'Dennis M. Olario', supplier: 'Various – hardware', amount: 68900, submitted: '2025-12-01', approver: 'Rebecca V. Tolentino', status: 'Pending' },
        { id: 'AP-1045', type: 'Purchase Order', requester: 'Marilou S. Fontanilla', supplier: 'La Union Hardware Depot', amount: 58900, submitted: '2025-11-30', approver: 'Rebecca V. Tolentino', status: 'For Approval' },
        { id: 'AP-1044', type: 'Payment Voucher', requester: 'Marlon T. Cabrera', supplier: 'Bauang Grocers Wholesale', amount: 186500, submitted: '2025-11-29', approver: 'Arnel P. Bautista', status: 'Pending' },
        { id: 'AP-1043', type: 'Requisition', requester: 'Paolo J. Reyes', supplier: 'Field collection supplies', amount: 9400, submitted: '2025-11-28', approver: 'Dennis M. Olario', status: 'Rejected' },
        { id: 'AP-1042', type: 'Purchase Order', requester: 'Jocelyn R. Fernandez', supplier: 'North Luzon Office Solutions', amount: 12750, submitted: '2025-11-27', approver: 'Rebecca V. Tolentino', status: 'Approved' },
      ],
      {
        addLabel: 'Route for Approval',
        filters: [statusFilter('For Approval', 'Pending', 'Approved', 'Rejected'), { key: 'type', label: 'Document type', options: ['Purchase Order', 'Payment Voucher', 'Requisition'] }],
        exportName: 'procurement-approvals',
        formFields: [
          { name: 'type', label: 'Document type', type: 'select', options: ['Purchase Order', 'Payment Voucher', 'Requisition'], required: true },
          { name: 'requester', label: 'Requested by', required: true },
          { name: 'supplier', label: 'Supplier / payee' },
          { name: 'amount', label: 'Amount (₱)', type: 'number' },
          { name: 'approver', label: 'Current approver', type: 'select', options: ['Rebecca V. Tolentino', 'Arnel P. Bautista', 'Dennis M. Olario'] },
          { name: 'status', label: 'Status', type: 'select', options: ['For Approval', 'Pending', 'Approved', 'Rejected'] },
        ],
      },
    ),
    panels: [
      {
        title: 'Approval workload',
        subtitle: 'Open documents by type',
        icon: 'clock',
        items: [
          { title: 'Purchase orders', meta: '3 documents · ₱133,700 pending', badge: 'For Approval', tone: 'warning' },
          { title: 'Payment vouchers', meta: '2 documents · ₱202,900 pending', badge: 'For Approval', tone: 'warning' },
          { title: 'Requisitions', meta: '2 documents · ₱68,900 pending', badge: 'Pending', tone: 'info' },
        ],
        footer: 'SLA: decisions within 2 working days',
      },
    ],
  }),

  page('Procurement', '/procurement/payments', 'Supplier Payments', 'Payment vouchers against purchase orders, due dates and the formal procurement summary report.', {
    actions: ['report', 'print'],
    kpis: [
      kpi('Due this month', '₱1.26M', '4 invoices', 'December 2025', 'warning', 'flat'),
      kpi('Paid this month', '₱980,500', '77.8% of due', 'Released by Treasury', 'positive', 'up'),
      kpi('On hold', '2', '₱48,200', 'Pending documents', 'danger', 'flat'),
      kpi('Early payment discounts', '₱12,300', 'Earned YTD', '2% terms', 'positive', 'up'),
    ],
    report: report(
      'Procurement Summary Report',
      [
        { label: 'Supplier' },
        { label: 'PO reference' },
        { label: 'Invoices', align: 'center' },
        { label: 'PO amount', align: 'right', type: 'money' },
        { label: 'Paid to date', align: 'right', type: 'money' },
        { label: 'Balance', align: 'right', type: 'money' },
      ],
      [
        ['Bauang Grocers Wholesale', 'PO-2025-0188 / 0185', 3, 374900, 374900, 0],
        ['Ilocos Agri Supply Corporation', 'PO-2025-0190', 1, 122300, 48900, 73400],
        ['North Luzon Office Solutions', 'PO-2025-0189', 1, 74800, 0, 74800],
        ['La Union Hardware Depot', 'PO-2025-0191', 2, 58900, 30000, 28900],
        ['Prime Print & Packaging', 'PO-2025-0192', 2, 16400, 16400, 0],
        ['Highland Coffee Traders', 'PO-2025-0182', 1, 12750, 0, 12750],
      ],
      {
        subtitle: 'Purchase orders, deliveries and supplier payment balances',
        period: 'For the period December 1–31, 2025 · All branches',
        meta: [
          { label: 'Branch', value: 'All branches' },
          { label: 'Currency', value: 'PHP (₱)' },
          { label: 'Funding source', value: 'Operating fund' },
        ],
        totals: ['Total', '', 10, 660050, 470200, 189850],
        notes: [
          'PO amounts include VAT where applicable; balances reflect unpaid invoices as of December 31, 2025.',
          'Payment terms are 30 days from receipt of invoice and complete delivery documents.',
          'Highland Coffee Traders is suspended; its balance is held pending re-accreditation.',
          'Demo document generated from sample data — not an official financial statement.',
        ],
        signatures: ['Sheila M. Ramos · Inventory Officer', 'Arnel P. Bautista · Finance & Accounting Head', 'Rebecca V. Tolentino · General Manager'],
      },
    ),
    table: table(
      [col.id('Voucher no.'), col.text('supplier', 'Supplier'), col.text('po', 'PO reference'), col.text('invoice', 'Invoice no.', { type: 'mono' }), col.money('amount', 'Amount due'), col.date('due', 'Due date'), col.text('method', 'Payment method'), col.status('status', 'Status')],
      [
        { id: 'PV-2025-0121', supplier: 'Bauang Grocers Wholesale', po: 'PO-2025-0188', invoice: 'INV-88214', amount: 186500, due: '2025-12-20', method: 'Bank transfer', status: 'Posted' },
        { id: 'PV-2025-0120', supplier: 'Prime Print & Packaging', po: 'PO-2025-0192', invoice: 'INV-44120', amount: 16400, due: '2025-12-18', method: 'Check', status: 'Posted' },
        { id: 'PV-2025-0119', supplier: 'North Luzon Office Solutions', po: 'PO-2025-0189', invoice: 'INV-90331', amount: 74800, due: '2025-12-22', method: 'Check', status: 'Approved' },
        { id: 'PV-2025-0118', supplier: 'Ilocos Agri Supply Corporation', po: 'PO-2025-0190', invoice: 'INV-55802', amount: 122300, due: '2025-12-23', method: 'Bank transfer', status: 'Pending' },
        { id: 'PV-2025-0117', supplier: 'La Union Hardware Depot', po: 'PO-2025-0191', invoice: 'INV-31188', amount: 58900, due: '2025-12-15', method: 'Check', status: 'Pending' },
        { id: 'PV-2025-0116', supplier: 'Bauang Grocers Wholesale', po: 'PO-2025-0185', invoice: 'INV-88190', amount: 94200, due: '2025-12-10', method: 'Bank transfer', status: 'Posted' },
        { id: 'PV-2025-0115', supplier: 'Highland Coffee Traders', po: 'PO-2025-0182', invoice: 'INV-20451', amount: 12750, due: '2025-12-08', method: 'Cash', status: 'Cancelled' },
      ],
      {
        addLabel: 'New Payment Voucher',
        filters: [statusFilter('Posted', 'Approved', 'Pending', 'Cancelled'), { key: 'method', label: 'Method', options: ['Bank transfer', 'Check', 'Cash'] }],
        exportName: 'supplier-payments',
        formFields: [
          { name: 'supplier', label: 'Supplier', type: 'select', options: supplierOptions, required: true },
          { name: 'po', label: 'PO reference', required: true },
          { name: 'invoice', label: 'Invoice no.', required: true },
          { name: 'amount', label: 'Amount due (₱)', type: 'number', required: true },
          { name: 'due', label: 'Due date', type: 'date' },
          { name: 'method', label: 'Payment method', type: 'select', options: ['Bank transfer', 'Check', 'Cash'] },
          { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Approved', 'Posted', 'Cancelled'] },
        ],
      },
    ),
  }),
]
