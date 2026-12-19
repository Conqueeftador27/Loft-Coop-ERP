import type { PageConfig } from '../components/ModulePage'
import { ASSETS } from '../data/demo'
import { col, kpi, moneyCol, page, report, statusFilter, table, textCol } from './helpers'

/* ------------------------------ Shared setup ------------------------------ */

const ASSET_CATEGORIES = ['Land & Building', 'Transportation', 'IT Equipment', 'Furniture & Fixtures', 'Machinery', 'Office Equipment']
const DEPARTMENTS = ['Administration', 'Operations', 'IT', 'Consumer Store', 'Warehouse', 'Facilities']
const LOCATIONS = ['Main Office', 'Branch 2 – Bauang', 'Branch 3 – Agoo', 'All Branches']

const TOTAL_COST = ASSETS.reduce((s, a) => s + a.cost, 0)
const TOTAL_BOOK = ASSETS.reduce((s, a) => s + a.bookValue, 0)
const TOTAL_DEP = TOTAL_COST - TOTAL_BOOK

const CUSTODIANS: Record<string, string> = {
  Administration: 'Grace L. Aquino',
  Operations: 'Rebecca V. Tolentino',
  IT: 'Arnel P. Bautista',
  'Consumer Store': 'Marlon T. Cabrera',
  Warehouse: 'Sheila M. Ramos',
  Facilities: 'Dennis M. Olario',
}

const CONDITIONS: Record<string, string> = {
  'FA-0001': 'Good',
  'FA-0002': 'Good',
  'FA-0003': 'Good',
  'FA-0004': 'Good',
  'FA-0005': 'Fair',
  'FA-0006': 'Needs repair',
  'FA-0007': 'Good',
  'FA-0008': 'Poor',
}

const registryRows = ASSETS.map((a) => ({
  id: a.id,
  name: a.name,
  category: a.category,
  assignedTo: a.assignedTo,
  location: a.location,
  acquired: a.acquired,
  cost: a.cost,
  bookValue: a.bookValue,
  status: a.status,
}))

const CATEGORY_DEFS = [
  { code: 'CAT-LB', category: 'Land & Building', life: '50 yrs', rate: '2.0%', status: 'Active' },
  { code: 'CAT-TR', category: 'Transportation', life: '5–10 yrs', rate: '10–20%', status: 'Active' },
  { code: 'CAT-IT', category: 'IT Equipment', life: '3–5 yrs', rate: '20–33%', status: 'Active' },
  { code: 'CAT-FF', category: 'Furniture & Fixtures', life: '10 yrs', rate: '10%', status: 'Active' },
  { code: 'CAT-MC', category: 'Machinery', life: '5 yrs', rate: '20%', status: 'Active' },
  { code: 'CAT-OE', category: 'Office Equipment', life: '5 yrs', rate: '20%', status: 'Active' },
  { code: 'CAT-TE', category: 'Tools & Equipment', life: '3 yrs', rate: '33.3%', status: 'Inactive' },
]

const categoryRows = CATEGORY_DEFS.map((d) => {
  const items = ASSETS.filter((a) => a.category === d.category)
  const cost = items.reduce((s, a) => s + a.cost, 0)
  const bookValue = items.reduce((s, a) => s + a.bookValue, 0)
  return {
    id: d.code,
    category: d.category,
    assets: items.length,
    cost,
    bookValue,
    depreciated: cost ? Math.round(((cost - bookValue) / cost) * 1000) / 10 : 0,
    life: d.life,
    rate: d.rate,
    status: d.status,
  }
})

const assignmentRows = ASSETS.map((a) => ({
  id: a.id,
  asset: a.name,
  department: a.assignedTo,
  custodian: CUSTODIANS[a.assignedTo] ?? 'Unassigned',
  location: a.location,
  assigned: a.acquired,
  condition: CONDITIONS[a.id] ?? 'Good',
  status: a.status,
}))

const DEPRECIATION: Record<string, { life: string; annual: number }> = {
  'FA-0001': { life: '10 yrs', annual: 145_000 },
  'FA-0002': { life: '50 yrs', annual: 196_000 },
  'FA-0003': { life: '5 yrs', annual: 96_000 },
  'FA-0004': { life: '5 yrs', annual: 72_000 },
  'FA-0005': { life: '10 yrs', annual: 22_000 },
  'FA-0006': { life: '5 yrs', annual: 27_000 },
  'FA-0007': { life: '5 yrs', annual: 84_000 },
  'FA-0008': { life: '5 yrs', annual: 0 },
}

const depreciationRows = ASSETS.map((a) => {
  const d = DEPRECIATION[a.id] ?? { life: '5 yrs', annual: 0 }
  return {
    id: a.id,
    asset: a.name,
    method: 'Straight-line',
    life: d.life,
    annual: d.annual,
    monthly: Math.round(d.annual / 12),
    accumulated: a.cost - a.bookValue,
    bookValue: a.bookValue,
    status: a.status === 'Disposed' ? 'Disposed' : 'Active',
  }
})

const maintenanceRows = [
  { id: 'WO-2025-0088', asset: 'Delivery Motorcycle', type: 'Corrective', description: 'Brake overhaul and tire replacement', scheduled: '2025-12-18', technician: 'Bauang Motor Works', cost: 8_500, status: 'Under Maintenance' },
  { id: 'WO-2025-0087', asset: 'Generator Set 20kVA', type: 'Preventive', description: 'Quarterly oil and filter change', scheduled: '2025-12-15', technician: 'North Luzon Power Services', cost: 6_200, status: 'Completed' },
  { id: 'WO-2025-0086', asset: 'Toyota Hilux (Service Vehicle)', type: 'Preventive', description: '10,000 km PMS and wheel alignment', scheduled: '2025-12-12', technician: 'Toyota San Fernando', cost: 12_800, status: 'Completed' },
  { id: 'WO-2025-0085', asset: 'Server Rack & UPS', type: 'Preventive', description: 'UPS battery test and firmware update', scheduled: '2025-12-20', technician: 'North Luzon Office Solutions', cost: 4_500, status: 'Approved' },
  { id: 'WO-2025-0084', asset: 'POS Terminal Set (x6)', type: 'Corrective', description: 'Thermal printer replacement (2 units)', scheduled: '2025-12-22', technician: 'North Luzon Office Solutions', cost: 3_800, status: 'Pending' },
  { id: 'WO-2025-0083', asset: 'Office Furniture Set', type: 'Preventive', description: 'Refinishing and drawer repair', scheduled: '2025-11-28', technician: 'La Union Hardware Depot', cost: 2_400, status: 'Completed' },
  { id: 'WO-2025-0082', asset: 'Head Office Building', type: 'Preventive', description: 'Electrical inspection and pest control', scheduled: '2025-11-20', technician: 'Facilities crew', cost: 15_000, status: 'Completed' },
  { id: 'WO-2025-0081', asset: 'Photocopier Machine', type: 'Corrective', description: 'Fuser unit replacement', scheduled: '2025-10-15', technician: 'Prime Print & Packaging', cost: 9_600, status: 'Completed' },
]

const disposalRows = [
  { id: 'DR-2025-014', assetId: 'FA-0008', asset: 'Photocopier Machine', category: 'Office Equipment', cost: 180_000, bookValue: 0, proceeds: 5_000, method: 'Public auction', date: '2025-11-20', status: 'Completed' },
  { id: 'DR-2025-013', assetId: 'FA-0001', asset: 'Toyota Hilux (Service Vehicle)', category: 'Transportation', cost: 1_450_000, bookValue: 986_000, proceeds: 750_000, method: 'Trade-in', date: '2025-12-10', status: 'Pending' },
  { id: 'DR-2025-012', assetId: 'FA-0005', asset: 'Office Furniture Set', category: 'Furniture & Fixtures', cost: 220_000, bookValue: 88_000, proceeds: 15_000, method: 'Public auction', date: '2025-12-05', status: 'Approved' },
  { id: 'DR-2025-011', assetId: 'FA-0006', asset: 'Delivery Motorcycle', category: 'Transportation', cost: 135_000, bookValue: 62_000, proceeds: 25_000, method: 'Trade-in', date: '2025-11-28', status: 'Pending' },
  { id: 'DR-2025-010', assetId: 'FA-0003', asset: 'Server Rack & UPS', category: 'IT Equipment', cost: 480_000, bookValue: 262_000, proceeds: 40_000, method: 'Public auction', date: '2025-11-15', status: 'Rejected' },
  { id: 'DR-2025-009', assetId: 'FA-0004', asset: 'POS Terminal Set (x6)', category: 'IT Equipment', cost: 360_000, bookValue: 245_000, proceeds: 60_000, method: 'Trade-in', date: '2025-10-30', status: 'Pending' },
]

/* ---------------------------------- Pages ---------------------------------- */

export const ASSETS_PAGES: PageConfig[] = [
  page('Fixed Asset Management', '/assets', 'Asset Registry', 'Complete fixed asset register with acquisition cost, book value, custodian and condition for every asset tag.', {
    kpis: [
      kpi('Total asset cost', '₱13.05M', '8 registered assets', 'Capitalized acquisition cost', 'default', 'flat'),
      kpi('Net book value', '₱10.26M', '78.6% of cost', 'Net of accumulated depreciation', 'positive', 'down'),
      kpi('Accumulated depreciation', '₱2.79M', '21.4% of cost', 'Charged to date', 'warning', 'up'),
      kpi('Assets in use', '6', '75% of register', 'Main Office & branches', 'positive', 'flat'),
      kpi('Under maintenance / disposed', '2', '1 each', 'See maintenance & disposal', 'danger', 'flat'),
    ],
    charts: [
      {
        type: 'bar',
        title: 'Book value by category',
        subtitle: 'Net carrying amount, Dec 2025',
        data: [
          { category: 'Land & Bldg', bookValue: 8_240_000 },
          { category: 'Transport', bookValue: 1_048_000 },
          { category: 'IT Equip', bookValue: 507_000 },
          { category: 'Machinery', bookValue: 372_000 },
          { category: 'Furniture', bookValue: 88_000 },
          { category: 'Office Equip', bookValue: 0 },
        ],
        xKey: 'category',
        series: [{ key: 'bookValue', label: 'Net book value' }],
        currency: true,
      },
      {
        type: 'donut',
        title: 'Acquisition cost mix',
        subtitle: 'Share of ₱13.05M total cost',
        data: [
          { name: 'Land & Building', cost: 9_800_000 },
          { name: 'Transportation', cost: 1_585_000 },
          { name: 'IT Equipment', cost: 840_000 },
          { name: 'Machinery', cost: 420_000 },
          { name: 'Furniture & Fixtures', cost: 220_000 },
          { name: 'Office Equipment', cost: 180_000 },
        ],
        series: [{ key: 'cost', label: 'Acquisition cost' }],
        currency: true,
      },
    ],
    table: table(
      [
        col.id('Asset ID'),
        col.text('name', 'Asset'),
        col.text('category', 'Category'),
        col.text('assignedTo', 'Department'),
        col.text('location', 'Location'),
        col.date('acquired', 'Acquired'),
        col.money('cost', 'Acquisition cost'),
        col.money('bookValue', 'Book value'),
        col.status(),
      ],
      registryRows,
      {
        addLabel: 'Add Asset',
        filters: [
          statusFilter('In Use', 'Under Maintenance', 'Disposed'),
          { key: 'category', label: 'Category', options: ASSET_CATEGORIES },
          { key: 'location', label: 'Location', options: LOCATIONS },
        ],
        searchKeys: ['id', 'name', 'category', 'assignedTo', 'location'],
        exportName: 'fixed-asset-register',
        formFields: [
          { name: 'name', label: 'Asset name', required: true, placeholder: 'e.g. Toyota Hilux (Service Vehicle)' },
          { name: 'category', label: 'Category', type: 'select', options: ASSET_CATEGORIES, required: true },
          { name: 'assignedTo', label: 'Assigned department', type: 'select', options: DEPARTMENTS },
          { name: 'location', label: 'Location', type: 'select', options: LOCATIONS },
          { name: 'acquired', label: 'Acquisition date', type: 'date', required: true },
          { name: 'cost', label: 'Acquisition cost (₱)', type: 'number', required: true },
          { name: 'bookValue', label: 'Book value (₱)', type: 'number' },
          { name: 'status', label: 'Status', type: 'select', options: ['In Use', 'Under Maintenance', 'Disposed'] },
        ],
      },
    ),
  }),

  page('Fixed Asset Management', '/assets/categories', 'Asset Categories', 'Asset classifications with useful life, annual depreciation rate and capitalization policy used by the cooperative.', {
    kpis: [
      kpi('Asset categories', '7', '6 active · 1 inactive', 'Depreciation policies', 'default', 'flat'),
      kpi('Total asset cost', '₱13.05M', 'Across 6 categories', 'Capitalized cost', 'default', 'flat'),
      kpi('Net book value', '₱10.26M', '78.6% of cost', 'Carrying amount', 'positive', 'down'),
      kpi('Accumulated depreciation', '₱2.79M', '21.4% of cost', 'Charged to date', 'warning', 'up'),
      kpi('Largest category', '₱9.80M', '75.1% of cost', 'Land & Building', 'default', 'flat'),
    ],
    table: table(
      [
        col.id('Category code'),
        col.text('category', 'Category'),
        col.number('assets', 'Assets'),
        col.money('cost', 'Acquisition cost'),
        col.money('bookValue', 'Net book value'),
        col.percent('depreciated', 'Depreciated'),
        col.text('life', 'Useful life'),
        col.text('rate', 'Annual rate'),
        col.status(),
      ],
      categoryRows,
      {
        addLabel: 'Add Category',
        filters: [statusFilter('Active', 'Inactive')],
        searchKeys: ['id', 'category', 'life', 'rate'],
        formFields: [
          { name: 'category', label: 'Category name', required: true, placeholder: 'e.g. Tools & Equipment' },
          { name: 'life', label: 'Useful life', required: true, placeholder: 'e.g. 5 yrs' },
          { name: 'rate', label: 'Annual depreciation rate', placeholder: 'e.g. 20%' },
          { name: 'method', label: 'Depreciation method', type: 'select', options: ['Straight-line', 'Declining balance', 'Units of production'] },
          { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
        ],
      },
    ),
  }),

  page('Fixed Asset Management', '/assets/assignment', 'Asset Assignment', 'Accountable custodianship of every fixed asset by department, custodian and branch location.', {
    kpis: [
      kpi('Active assignments', '7', '87.5% of register', 'Assets with custodians', 'positive', 'flat'),
      kpi('Custodian departments', '6', 'Across all branches', 'Accountability units', 'default', 'flat'),
      kpi('In use', '6', '75% of assets', 'Assigned and operating', 'positive', 'flat'),
      kpi('Under maintenance', '1', 'FA-0006', 'Delivery Motorcycle · Bauang', 'warning', 'flat'),
      kpi('Disposed', '1', 'FA-0008', 'Photocopier Machine', 'danger', 'flat'),
    ],
    table: table(
      [
        col.id('Asset ID'),
        col.text('asset', 'Asset'),
        col.text('department', 'Department'),
        col.text('custodian', 'Custodian'),
        col.text('location', 'Location'),
        col.date('assigned', 'Assigned'),
        col.text('condition', 'Condition'),
        col.status(),
      ],
      assignmentRows,
      {
        addLabel: 'Assign Asset',
        filters: [
          statusFilter('In Use', 'Under Maintenance', 'Disposed'),
          { key: 'department', label: 'Department', options: DEPARTMENTS },
          { key: 'condition', label: 'Condition', options: ['Good', 'Fair', 'Needs repair', 'Poor'] },
        ],
        searchKeys: ['id', 'asset', 'department', 'custodian', 'location'],
        exportName: 'asset-assignment-register',
        formFields: [
          { name: 'asset', label: 'Asset', type: 'select', options: ASSETS.map((a) => a.name), required: true },
          { name: 'department', label: 'Department', type: 'select', options: DEPARTMENTS, required: true },
          { name: 'custodian', label: 'Accountable custodian', required: true, placeholder: 'Full name' },
          { name: 'location', label: 'Location', type: 'select', options: LOCATIONS },
          { name: 'assigned', label: 'Assignment date', type: 'date', required: true },
          { name: 'condition', label: 'Condition', type: 'select', options: ['Good', 'Fair', 'Needs repair', 'Poor'] },
          { name: 'status', label: 'Status', type: 'select', options: ['In Use', 'Under Maintenance', 'Disposed'] },
          { name: 'remarks', label: 'Remarks', type: 'textarea', placeholder: 'Turnover notes, accessories received…' },
        ],
      },
    ),
  }),

  page('Fixed Asset Management', '/assets/depreciation', 'Depreciation', 'Straight-line depreciation schedule, accumulated charges and net book value per asset for the current period.', {
    actions: ['report', 'print'],
    kpis: [
      kpi('Total depreciable cost', '₱13.05M', '8 assets', 'Acquisition cost', 'default', 'flat'),
      kpi('Accumulated depreciation', '₱2.79M', '21.4% of cost', 'Life to date', 'warning', 'up'),
      kpi('Net book value', '₱10.26M', '78.6% of cost', 'Carrying amount', 'positive', 'down'),
      kpi('2025 depreciation', '₱642,000', '+5.6% vs 2024', 'Straight-line expense', 'default', 'up'),
      kpi('Fully depreciated', '1', 'FA-0008', 'For disposal review', 'danger', 'flat'),
    ],
    charts: [
      {
        type: 'line',
        title: 'Book value trend',
        subtitle: 'Net book value, Jan–Dec 2025',
        data: [
          { month: 'Jan', bookValue: 10_843_500 },
          { month: 'Feb', bookValue: 10_790_000 },
          { month: 'Mar', bookValue: 10_736_500 },
          { month: 'Apr', bookValue: 10_683_000 },
          { month: 'May', bookValue: 10_629_500 },
          { month: 'Jun', bookValue: 10_576_000 },
          { month: 'Jul', bookValue: 10_522_500 },
          { month: 'Aug', bookValue: 10_469_000 },
          { month: 'Sep', bookValue: 10_415_500 },
          { month: 'Oct', bookValue: 10_362_000 },
          { month: 'Nov', bookValue: 10_308_500 },
          { month: 'Dec', bookValue: 10_255_000 },
        ],
        xKey: 'month',
        series: [{ key: 'bookValue', label: 'Net book value' }],
        currency: true,
      },
      {
        type: 'bar',
        title: '2025 depreciation by category',
        subtitle: 'Straight-line annual expense',
        data: [
          { category: 'Land & Bldg', expense: 196_000 },
          { category: 'Transport', expense: 172_000 },
          { category: 'IT Equip', expense: 168_000 },
          { category: 'Machinery', expense: 84_000 },
          { category: 'Furniture', expense: 22_000 },
          { category: 'Office Equip', expense: 0 },
        ],
        xKey: 'category',
        series: [{ key: 'expense', label: 'Annual depreciation' }],
        currency: true,
      },
    ],
    report: report(
      'Schedule of Depreciation',
      [
        textCol('Asset ID'),
        textCol('Asset description'),
        { label: 'Acquired', align: 'center' },
        { label: 'Life', align: 'center' },
        moneyCol('Acquisition cost'),
        moneyCol('Accum. depreciation'),
        moneyCol('Net book value'),
        moneyCol('2025 expense'),
      ],
      [
        ['FA-0001', 'Toyota Hilux (Service Vehicle)', '2021-05-18', '10 yrs', 1_450_000, 464_000, 986_000, 145_000],
        ['FA-0002', 'Head Office Building', '2019-01-01', '50 yrs', 9_800_000, 1_560_000, 8_240_000, 196_000],
        ['FA-0003', 'Server Rack & UPS', '2022-03-11', '5 yrs', 480_000, 218_000, 262_000, 96_000],
        ['FA-0004', 'POS Terminal Set (x6)', '2023-08-02', '5 yrs', 360_000, 115_000, 245_000, 72_000],
        ['FA-0005', 'Office Furniture Set', '2020-11-20', '10 yrs', 220_000, 132_000, 88_000, 22_000],
        ['FA-0006', 'Delivery Motorcycle', '2022-09-14', '5 yrs', 135_000, 73_000, 62_000, 27_000],
        ['FA-0007', 'Generator Set 20kVA', '2024-02-06', '5 yrs', 420_000, 48_000, 372_000, 84_000],
        ['FA-0008', 'Photocopier Machine', '2018-07-30', '5 yrs', 180_000, 180_000, 0, 0],
      ],
      {
        subtitle: 'Straight-line method · All branches',
        period: 'For the year ended December 31, 2025',
        meta: [
          { label: 'Schedule no.', value: 'FA-DEP-2025-12' },
          { label: 'Fund', value: 'General Fund' },
          { label: 'Branch', value: 'All branches' },
          { label: 'Currency', value: 'PHP (₱)' },
        ],
        totals: ['', 'TOTAL', '', '', TOTAL_COST, TOTAL_DEP, TOTAL_BOOK, 642_000],
        notes: [
          'Straight-line depreciation is computed over each asset’s estimated useful life; land is not depreciated.',
          'The Head Office Building is depreciated over 50 years; vehicles and equipment over 5 to 10 years.',
          'FA-0008 (Photocopier Machine) is fully depreciated and carried at nil book value pending disposal completion.',
          'Amounts are in Philippine pesos and are generated from the shared demo dataset; this schedule is not an audited statement.',
        ],
        signatures: ['Arnel P. Bautista · Finance & Accounting Head', 'Rebecca V. Tolentino · General Manager', 'Lourdes T. Bacani · Treasurer'],
      },
    ),
    table: table(
      [
        col.id('Asset ID'),
        col.text('asset', 'Asset'),
        col.text('method', 'Method'),
        col.text('life', 'Useful life'),
        col.money('annual', 'Annual expense'),
        col.money('monthly', 'Monthly'),
        col.money('accumulated', 'Accumulated'),
        col.money('bookValue', 'Book value'),
        col.status(),
      ],
      depreciationRows,
      {
        addLabel: 'Post Depreciation',
        filters: [statusFilter('Active', 'Disposed'), { key: 'life', label: 'Useful life', options: ['5 yrs', '10 yrs', '50 yrs'] }],
        searchKeys: ['id', 'asset', 'method', 'life'],
        exportName: 'depreciation-schedule-2025',
        formFields: [
          { name: 'asset', label: 'Asset', type: 'select', options: ASSETS.map((a) => a.name), required: true },
          { name: 'period', label: 'Period', type: 'date', required: true },
          { name: 'annual', label: 'Depreciation expense (₱)', type: 'number', required: true },
          { name: 'method', label: 'Method', type: 'select', options: ['Straight-line', 'Declining balance'] },
          { name: 'status', label: 'Posting status', type: 'select', options: ['Active', 'Completed', 'Disposed'] },
          { name: 'remarks', label: 'Remarks', type: 'textarea' },
        ],
      },
    ),
    panels: [
      {
        title: 'Depreciation watchlist',
        subtitle: 'Fully or nearly depreciated assets',
        icon: 'alert',
        items: [
          { title: 'Photocopier Machine · FA-0008', meta: 'Cost ₱180,000 · NBV ₱0 · disposed', badge: 'Fully depreciated', tone: 'danger' },
          { title: 'Office Furniture Set · FA-0005', meta: 'Cost ₱220,000 · NBV ₱88,000', badge: '60% depreciated', tone: 'warning' },
          { title: 'Delivery Motorcycle · FA-0006', meta: 'Cost ₱135,000 · NBV ₱62,000', badge: '54% depreciated', tone: 'warning' },
          { title: 'Server Rack & UPS · FA-0003', meta: 'Cost ₱480,000 · NBV ₱262,000', badge: '45% depreciated', tone: 'info' },
        ],
        footer: 'End-of-life assets are reviewed in the disposal register',
      },
    ],
  }),

  page('Fixed Asset Management', '/assets/maintenance', 'Asset Maintenance', 'Preventive and corrective work orders, service history and maintenance cost per fixed asset.', {
    kpis: [
      kpi('Open work orders', '3', '1 in progress', 'Pending & approved', 'warning', 'flat'),
      kpi('Assets under maintenance', '1', 'FA-0006', 'Delivery Motorcycle · Bauang', 'danger', 'flat'),
      kpi('Maintenance cost YTD', '₱62,800', '8 work orders', 'All branches', 'default', 'up'),
      kpi('Completed this period', '5', '62.5% of orders', 'Service history', 'positive', 'up'),
      kpi('Preventive share', '62.5%', 'Target ≥ 60%', '5 preventive of 8', 'positive', 'flat'),
    ],
    table: table(
      [
        col.id('Work order'),
        col.text('asset', 'Asset'),
        col.text('type', 'Type'),
        col.text('description', 'Job description'),
        col.date('scheduled', 'Scheduled'),
        col.text('technician', 'Technician / provider'),
        col.money('cost', 'Cost'),
        col.status(),
      ],
      maintenanceRows,
      {
        addLabel: 'New Work Order',
        filters: [statusFilter('Pending', 'Approved', 'Completed', 'Under Maintenance'), { key: 'type', label: 'Type', options: ['Preventive', 'Corrective'] }],
        searchKeys: ['id', 'asset', 'type', 'description', 'technician'],
        exportName: 'maintenance-work-orders',
        formFields: [
          { name: 'asset', label: 'Asset', type: 'select', options: ASSETS.map((a) => a.name), required: true },
          { name: 'type', label: 'Maintenance type', type: 'select', options: ['Preventive', 'Corrective'], required: true },
          { name: 'description', label: 'Job description', type: 'textarea', required: true },
          { name: 'scheduled', label: 'Scheduled date', type: 'date', required: true },
          { name: 'technician', label: 'Technician / provider', placeholder: 'e.g. Toyota San Fernando' },
          { name: 'cost', label: 'Estimated cost (₱)', type: 'number' },
          { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Approved', 'Completed', 'Under Maintenance'] },
        ],
      },
    ),
    panels: [
      {
        title: 'Due maintenance',
        subtitle: 'Open work orders · Dec 2025',
        icon: 'calendar',
        items: [
          { title: 'Delivery Motorcycle · FA-0006', meta: 'Brake overhaul · in progress · Bauang', badge: 'Overdue', tone: 'danger' },
          { title: 'Server Rack & UPS · FA-0003', meta: 'Battery test · due Dec 20', badge: 'Due', tone: 'warning' },
          { title: 'POS Terminal Set · FA-0004', meta: 'Printer replacement · due Dec 22', badge: 'Scheduled', tone: 'info' },
          { title: 'Generator Set · FA-0007', meta: 'Next quarterly PMS · Mar 2026', badge: 'Upcoming', tone: 'neutral' },
        ],
        footer: 'Reschedule or reassign work orders in the maintenance calendar',
      },
      {
        title: 'Service providers',
        subtitle: 'Accredited technicians & shops',
        icon: 'shield',
        items: [
          { title: 'North Luzon Office Solutions', meta: 'IT equipment · San Juan, La Union', badge: 'Accredited', tone: 'positive' },
          { title: 'Toyota San Fernando', meta: 'Vehicles · San Fernando City', badge: 'Accredited', tone: 'positive' },
          { title: 'Bauang Motor Works', meta: 'Motorcycles · Bauang', badge: 'Accredited', tone: 'positive' },
          { title: 'North Luzon Power Services', meta: 'Generator & electrical works', badge: 'For review', tone: 'warning' },
        ],
      },
    ],
  }),

  page('Fixed Asset Management', '/assets/disposal', 'Asset Disposal', 'Requests to retire, auction or trade in fixed assets with appraisal, proceeds and approval trail.', {
    kpis: [
      kpi('Pending requests', '3', '₱835,000 proceeds', 'Awaiting board action', 'warning', 'flat'),
      kpi('Approved for execution', '1', '₱15,000 proceeds', 'Office furniture set', 'positive', 'flat'),
      kpi('Completed disposals', '1', '₱5,000 proceeds', 'Photocopier FA-0008', 'default', 'flat'),
      kpi('NBV awaiting disposal', '₱1.38M', 'Cost ₱2.17M', 'Pending & approved', 'danger', 'flat'),
      kpi('Proposed proceeds', '₱850,000', 'Pending & approved', 'Subject to appraisal', 'default', 'flat'),
    ],
    table: table(
      [
        col.id('Disposal no.'),
        col.text('assetId', 'Asset ID', { type: 'mono' }),
        col.text('asset', 'Asset'),
        col.money('cost', 'Acquisition cost'),
        col.money('bookValue', 'Book value'),
        col.money('proceeds', 'Proceeds'),
        col.date('date', 'Request date'),
        col.status(),
      ],
      disposalRows,
      {
        addLabel: 'New Disposal Request',
        filters: [
          statusFilter('Pending', 'Approved', 'Completed', 'Rejected'),
          { key: 'method', label: 'Method', options: ['Public auction', 'Trade-in', 'Sold to employee', 'Scrap'] },
          { key: 'category', label: 'Category', options: ASSET_CATEGORIES },
        ],
        searchKeys: ['id', 'assetId', 'asset', 'method', 'category'],
        exportName: 'asset-disposal-register',
        formFields: [
          { name: 'asset', label: 'Asset', type: 'select', options: ASSETS.map((a) => a.name), required: true },
          { name: 'category', label: 'Category', type: 'select', options: ASSET_CATEGORIES },
          { name: 'cost', label: 'Acquisition cost (₱)', type: 'number' },
          { name: 'bookValue', label: 'Book value (₱)', type: 'number' },
          { name: 'proceeds', label: 'Proposed proceeds (₱)', type: 'number' },
          { name: 'method', label: 'Disposal method', type: 'select', options: ['Public auction', 'Trade-in', 'Sold to employee', 'Scrap'] },
          { name: 'date', label: 'Target date', type: 'date' },
          { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Approved', 'Completed', 'Rejected'] },
        ],
      },
    ),
  }),
]
