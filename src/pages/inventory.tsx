import type { PageConfig } from '../components/ModulePage'
import { PRODUCTS } from '../data/demo'
import { col, kpi, moneyCol, numCol, page, report, statusFilter, table, textCol } from './helpers'

/* --------------------------------- Shared ---------------------------------- */

const WAREHOUSES = ['Main Warehouse', 'Bauang Warehouse', 'Agoo Warehouse']
const CATEGORIES = ['Grocery', 'Beverages', 'Household', 'School supplies', 'Hardware', 'Health', 'Agricultural supplies']

const warehouseFilter = { key: 'warehouse', label: 'Warehouse', options: WAREHOUSES }
const categoryFilter = { key: 'category', label: 'Category', options: CATEGORIES }

const productRows = PRODUCTS.map((p) => ({
  id: p.code,
  name: p.name,
  category: p.category,
  warehouse: p.warehouse,
  stock: p.stock,
  reorder: p.reorder,
  unit: p.unit,
  cost: p.cost,
  price: p.price,
  status: p.status,
}))

const movementRows = [
  { id: 'MV-2026-1184', date: '2026-12-18', product: 'Premium Rice 25kg', type: 'Receiving', reference: 'SI-2026-0118', qty: 40, warehouse: 'Main Warehouse', user: 'Sheila M. Ramos', status: 'Posted' },
  { id: 'MV-2026-1183', date: '2026-12-18', product: 'Cooking Oil 1L', type: 'Issuance', reference: 'SO-2026-0207', qty: -10, warehouse: 'Main Warehouse', user: 'Marlon T. Cabrera', status: 'Posted' },
  { id: 'MV-2026-1182', date: '2026-12-18', product: 'Notebook 200 leaves', type: 'Transfer', reference: 'TR-2026-0086', qty: -40, warehouse: 'Bauang Warehouse', user: 'Dennis M. Olario', status: 'Posted' },
  { id: 'MV-2026-1181', date: '2026-12-17', product: 'Face Mask (box of 50)', type: 'Adjustment', reference: 'ADJ-2026-0041', qty: -3, warehouse: 'Bauang Warehouse', user: 'Sheila M. Ramos', status: 'Approved' },
  { id: 'MV-2026-1180', date: '2026-12-17', product: 'Bottled Water 500ml', type: 'Receiving', reference: 'SI-2026-0116', qty: 120, warehouse: 'Main Warehouse', user: 'Sheila M. Ramos', status: 'Posted' },
  { id: 'MV-2026-1179', date: '2026-12-16', product: 'Brown Sugar 1kg', type: 'Issuance', reference: 'SO-2026-0202', qty: -6, warehouse: 'Agoo Warehouse', user: 'Marilou S. Fontanilla', status: 'Posted' },
  { id: 'MV-2026-1178', date: '2026-12-16', product: 'LED Bulb 9W', type: 'Return', reference: 'RT-2026-0031', qty: 5, warehouse: 'Main Warehouse', user: 'Kevin A. Mercado', status: 'Pending' },
  { id: 'MV-2026-1177', date: '2026-12-15', product: 'Dishwashing Liquid 500ml', type: 'Transfer', reference: 'TR-2026-0081', qty: -12, warehouse: 'Agoo Warehouse', user: 'Marilou S. Fontanilla', status: 'Completed' },
]

export const INVENTORY_PAGES: PageConfig[] = [
  /* --------------------------- Inventory Dashboard --------------------------- */
  page('Inventory & Warehouse', '/inventory', 'Inventory Dashboard', 'Consolidated stock position, warehouse distribution and movement volume for the consumer store and supplies inventory.', {
    kpis: [
      kpi('Inventory value', '₱1.85M', '+2.4% vs Nov', 'Across 3 warehouses', 'positive', 'up'),
      kpi('Active SKUs', '1,284', '+18 this month', 'Products tracked', 'default', 'up'),
      kpi('Below reorder point', '37', '6 critical', 'For replenishment', 'warning', 'up'),
      kpi('Out of stock', '6', '2 since Monday', 'Lost-sales risk', 'danger', 'flat'),
      kpi('Stock accuracy', '99.2%', '+0.3 pts', 'Last cycle count', 'positive', 'up'),
    ],
    charts: [
      {
        type: 'bar',
        title: 'Stock value by category',
        subtitle: 'Cost value · December 2026',
        xKey: 'name',
        data: [
          { name: 'Grocery', value: 642_000 },
          { name: 'Beverages', value: 318_000 },
          { name: 'Household', value: 286_000 },
          { name: 'School supplies', value: 214_000 },
          { name: 'Hardware', value: 168_000 },
          { name: 'Health', value: 142_000 },
          { name: 'Agri supplies', value: 80_000 },
        ],
        series: [{ key: 'value', label: 'Stock value' }],
        currency: true,
      },
      {
        type: 'donut',
        title: 'Warehouse distribution',
        subtitle: 'Share of ₱1.85M inventory value',
        xKey: 'name',
        data: [
          { name: 'Main Warehouse', value: 1_120_000 },
          { name: 'Bauang Warehouse', value: 460_000 },
          { name: 'Agoo Warehouse', value: 270_000 },
        ],
        series: [{ key: 'value', label: 'Stock value' }],
        currency: true,
      },
      {
        type: 'line',
        title: 'Inventory value trend',
        subtitle: 'Cost value, Jul – Dec 2026',
        xKey: 'month',
        data: [
          { month: 'Jul', value: 1_620_000 },
          { month: 'Aug', value: 1_668_000 },
          { month: 'Sep', value: 1_702_000 },
          { month: 'Oct', value: 1_748_000 },
          { month: 'Nov', value: 1_806_000 },
          { month: 'Dec', value: 1_850_000 },
        ],
        series: [{ key: 'value', label: 'Inventory value', color: '#10b981' }],
        currency: true,
      },
    ],
    table: table(
      [col.id('Movement no.'), col.date('date', 'Date'), col.text('product', 'Product'), col.text('type', 'Type'), col.text('reference', 'Source document', { type: 'mono' }), col.number('qty', 'Qty'), col.text('warehouse', 'Warehouse'), col.status()],
      movementRows,
      {
        addLabel: 'Record Movement',
        filters: [warehouseFilter, statusFilter('Posted', 'Pending', 'Approved', 'Completed'), { key: 'type', label: 'Type', options: ['Receiving', 'Issuance', 'Transfer', 'Adjustment', 'Return'] }],
        searchKeys: ['id', 'product', 'reference', 'warehouse', 'user'],
        exportName: 'recent-stock-movements',
        formFields: [
          { name: 'product', label: 'Product', required: true, placeholder: 'e.g. Premium Rice 25kg' },
          { name: 'type', label: 'Movement type', type: 'select', options: ['Receiving', 'Issuance', 'Transfer', 'Adjustment', 'Return'], required: true },
          { name: 'qty', label: 'Quantity (use negative for releases)', type: 'number', required: true },
          { name: 'warehouse', label: 'Warehouse', type: 'select', options: WAREHOUSES, required: true },
          { name: 'reference', label: 'Source document', placeholder: 'e.g. SI-2026-0119' },
          { name: 'date', label: 'Movement date', type: 'date' },
        ],
      },
    ),
    panels: [
      {
        title: 'Low stock alerts',
        subtitle: 'Below reorder point',
        icon: 'alert',
        items: [
          { title: 'Cooking Oil 1L', meta: 'Main Warehouse · 12 on hand · reorder at 45', badge: 'Low Stock', tone: 'warning' },
          { title: 'Instant Coffee 100g', meta: 'Main Warehouse · 24 on hand · reorder at 60', badge: 'Low Stock', tone: 'warning' },
          { title: 'Face Mask (box of 50)', meta: 'Bauang Warehouse · 18 on hand · reorder at 25', badge: 'Low Stock', tone: 'warning' },
          { title: 'Ballpen (black) box of 12', meta: 'Main Warehouse · 0 on hand · reorder at 30', badge: 'Out of Stock', tone: 'danger' },
        ],
        footer: 'Open Reorder Alerts to prepare purchase requests',
      },
      {
        title: 'Expiring batches',
        subtitle: 'Within the next 30 days',
        icon: 'calendar',
        items: [
          { title: 'BT-2026-0448 · Face Mask (box of 50)', meta: 'Bauang Warehouse · 18 boxes · expires Dec 21, 2026', badge: '2 days', tone: 'danger' },
          { title: 'BT-2026-0449 · Instant Coffee 100g', meta: 'Main Warehouse · 24 jars · expires Dec 26, 2026', badge: '7 days', tone: 'warning' },
          { title: 'BT-2026-0446 · Brown Sugar 1kg', meta: 'Agoo Warehouse · 20 kg · expires Jan 5, 2027', badge: '17 days', tone: 'warning' },
        ],
      },
      {
        title: 'Pending transfers',
        subtitle: 'Awaiting approval or dispatch',
        icon: 'clock',
        items: [
          { title: 'TR-2026-0088 · Main → Bauang', meta: 'Cooking Oil 1L · 10 bottles · requested by Sheila M. Ramos', badge: 'Pending', tone: 'warning' },
          { title: 'TR-2026-0085 · Main → Bauang', meta: 'Bottled Water 500ml · 60 bottles · dispatched Dec 17', badge: 'In Transit', tone: 'info' },
          { title: 'TR-2026-0083 · Bauang → Agoo', meta: 'Face Mask (box of 50) · 6 boxes · approved by Dennis M. Olario', badge: 'Approved', tone: 'positive' },
        ],
        footer: 'View all transfers in Stock Transfers',
      },
    ],
  }),

  /* ------------------------------ Product Catalog ---------------------------- */
  page('Inventory & Warehouse', '/inventory/products', 'Product Catalog', 'Master list of goods and supplies carried by the consumer store, with cost, selling price and stock levels.', {
    kpis: [
      kpi('Active SKUs', '1,284', '+18 this month', 'Across 7 categories', 'default', 'up'),
      kpi('In stock', '1,241', '96.7% of SKUs', 'Ready to sell', 'positive', 'flat'),
      kpi('Low stock', '37', '4 critical', 'Below reorder point', 'warning', 'up'),
      kpi('Out of stock', '6', '2 since Monday', 'Reorder now', 'danger', 'flat'),
      kpi('Catalog value', '₱1.85M', 'At cost', 'Weighted average', 'default', 'up'),
    ],
    table: table(
      [col.id('Product code'), col.text('name', 'Product'), col.text('category', 'Category'), col.text('warehouse', 'Warehouse'), col.number('stock', 'On hand'), col.number('reorder', 'Reorder at'), col.text('unit', 'Unit'), col.money('cost', 'Unit cost'), col.money('price', 'Selling price'), col.status()],
      productRows,
      {
        addLabel: 'Add Product',
        filters: [categoryFilter, warehouseFilter, statusFilter('In Stock', 'Low Stock', 'Out of Stock')],
        searchKeys: ['id', 'name', 'category', 'warehouse'],
        exportName: 'product-catalog',
        formFields: [
          { name: 'name', label: 'Product name', required: true, placeholder: 'e.g. Premium Rice 25kg' },
          { name: 'category', label: 'Category', type: 'select', options: CATEGORIES, required: true },
          { name: 'warehouse', label: 'Default warehouse', type: 'select', options: WAREHOUSES, required: true },
          { name: 'unit', label: 'Unit of measure', placeholder: 'e.g. sack, box, pc' },
          { name: 'cost', label: 'Unit cost (₱)', type: 'number' },
          { name: 'price', label: 'Selling price (₱)', type: 'number' },
          { name: 'reorder', label: 'Reorder point', type: 'number' },
        ],
      },
    ),
  }),

  /* ------------------------------ Product Categories ------------------------- */
  page('Inventory & Warehouse', '/inventory/categories', 'Product Categories', 'Category tree used for stock classification, valuation grouping and reorder policies.', {
    kpis: [
      kpi('Product categories', '7', '1 unclassified bucket', 'Grocery leads value', 'default', 'flat'),
      kpi('Largest category', 'Grocery', '₱642K · 34.7%', '428 SKUs', 'positive', 'up'),
      kpi('Categories below safety stock', '2', 'Household, Health', 'Review reorder policy', 'warning', 'up'),
      kpi('Unclassified SKUs', '12', '0.9% of catalog', 'Tagging required', 'danger', 'flat'),
    ],
    table: table(
      [col.id('Category code'), col.text('category', 'Category'), col.number('skus', 'SKUs'), col.money('value', 'Stock value'), col.percent('share', 'Share'), col.number('lowStock', 'Low stock SKUs'), col.text('warehouse', 'Primary warehouse'), col.status()],
      [
        { id: 'CAT-GRO', category: 'Grocery', skus: 428, value: 642_000, share: 34.7, lowStock: 9, warehouse: 'Main Warehouse', status: 'In Stock' },
        { id: 'CAT-BEV', category: 'Beverages', skus: 186, value: 318_000, share: 17.2, lowStock: 4, warehouse: 'Main Warehouse', status: 'In Stock' },
        { id: 'CAT-HOU', category: 'Household', skus: 142, value: 286_000, share: 15.4, lowStock: 6, warehouse: 'Bauang Warehouse', status: 'Low Stock' },
        { id: 'CAT-SCH', category: 'School supplies', skus: 168, value: 214_000, share: 11.6, lowStock: 5, warehouse: 'Bauang Warehouse', status: 'In Stock' },
        { id: 'CAT-HAR', category: 'Hardware', skus: 96, value: 168_000, share: 9.1, lowStock: 5, warehouse: 'Main Warehouse', status: 'In Stock' },
        { id: 'CAT-HEA', category: 'Health', skus: 74, value: 142_000, share: 7.7, lowStock: 6, warehouse: 'Bauang Warehouse', status: 'Low Stock' },
        { id: 'CAT-AGR', category: 'Agricultural supplies', skus: 190, value: 80_000, share: 4.3, lowStock: 2, warehouse: 'Agoo Warehouse', status: 'In Stock' },
      ],
      {
        addLabel: 'Add Category',
        filters: [warehouseFilter, statusFilter('In Stock', 'Low Stock')],
        searchKeys: ['id', 'category', 'warehouse'],
        exportName: 'product-categories',
        formFields: [
          { name: 'code', label: 'Category code', required: true, placeholder: 'e.g. CAT-PET' },
          { name: 'category', label: 'Category name', required: true },
          { name: 'warehouse', label: 'Primary warehouse', type: 'select', options: WAREHOUSES },
          { name: 'description', label: 'Description / policy notes', type: 'textarea' },
        ],
      },
    ),
  }),

  /* ----------------------------- Warehouse Management ------------------------ */
  page('Inventory & Warehouse', '/inventory/warehouses', 'Warehouse Management', 'Storage locations, custodians, capacity utilization and stock value per warehouse zone.', {
    kpis: [
      kpi('Warehouses', '3', 'Main, Bauang, Agoo', 'Operational', 'default', 'flat'),
      kpi('Stock value', '₱1.85M', 'Main holds 60.5%', 'Across all locations', 'positive', 'up'),
      kpi('Capacity used', '72%', 'Main at 81%', 'Space utilization', 'warning', 'up'),
      kpi('Storage locations', '7', '2 at 80%+', 'Aisles and bays', 'default', 'flat'),
    ],
    table: table(
      [col.id('Location code'), col.text('warehouse', 'Warehouse'), col.text('zone', 'Zone / area'), col.text('custodian', 'Custodian'), col.number('skus', 'SKUs'), col.money('value', 'Stock value'), col.percent('capacity', 'Capacity used'), col.date('lastCount', 'Last count'), col.status()],
      [
        { id: 'WH-MAIN-A', warehouse: 'Main Warehouse', zone: 'Dry goods aisle A', custodian: 'Sheila M. Ramos', skus: 486, value: 612_000, capacity: 84, lastCount: '2026-11-30', status: 'In Stock' },
        { id: 'WH-MAIN-B', warehouse: 'Main Warehouse', zone: 'Beverages & household', custodian: 'Sheila M. Ramos', skus: 384, value: 438_000, capacity: 78, lastCount: '2026-11-30', status: 'In Stock' },
        { id: 'WH-MAIN-C', warehouse: 'Main Warehouse', zone: 'Returns & high-value cage', custodian: 'Kevin A. Mercado', skus: 96, value: 70_000, capacity: 52, lastCount: '2026-12-12', status: 'Pending' },
        { id: 'WH-BR2-A', warehouse: 'Bauang Warehouse', zone: 'Consumer goods', custodian: 'Dennis M. Olario', skus: 268, value: 300_000, capacity: 68, lastCount: '2026-11-28', status: 'In Stock' },
        { id: 'WH-BR2-B', warehouse: 'Bauang Warehouse', zone: 'School supplies & health', custodian: 'Dennis M. Olario', skus: 148, value: 160_000, capacity: 61, lastCount: '2026-11-28', status: 'In Stock' },
        { id: 'WH-BR3-A', warehouse: 'Agoo Warehouse', zone: 'Grocery & agri inputs', custodian: 'Marilou S. Fontanilla', skus: 204, value: 200_000, capacity: 58, lastCount: '2026-11-26', status: 'In Stock' },
        { id: 'WH-BR3-B', warehouse: 'Agoo Warehouse', zone: 'Household & hardware', custodian: 'Marilou S. Fontanilla', skus: 88, value: 70_000, capacity: 46, lastCount: '2026-11-26', status: 'In Stock' },
      ],
      {
        addLabel: 'Add Warehouse',
        filters: [warehouseFilter, statusFilter('In Stock', 'Pending')],
        searchKeys: ['id', 'warehouse', 'zone', 'custodian'],
        exportName: 'warehouse-locations',
        formFields: [
          { name: 'warehouse', label: 'Warehouse name', required: true, placeholder: 'e.g. Main Warehouse' },
          { name: 'city', label: 'City / municipality', placeholder: 'e.g. San Fernando City' },
          { name: 'custodian', label: 'Custodian', placeholder: 'Full name' },
          { name: 'capacity', label: 'Capacity (pallets)', type: 'number' },
          { name: 'zoneType', label: 'Zone type', type: 'select', options: ['Dry goods', 'Beverages', 'High-value', 'Returns', 'Agri inputs'] },
          { name: 'notes', label: 'Notes', type: 'textarea' },
        ],
      },
    ),
  }),

  /* --------------------------------- Stock In -------------------------------- */
  page('Inventory & Warehouse', '/inventory/stock-in', 'Stock In', 'Receiving documents from suppliers and internal returns that increase stock on hand.', {
    kpis: [
      kpi('Received this month', '₱214,800', '+12.6% vs Nov', '42 receiving documents', 'positive', 'up'),
      kpi('Pending receiving', '3', '2 deliveries today', 'Awaiting posting', 'warning', 'flat'),
      kpi('Purchase orders open', '5', '2 partly delivered', 'Procurement', 'default', 'up'),
      kpi('Inventory value', '₱1.85M', 'At cost', 'After December receipts', 'positive', 'up'),
    ],
    table: table(
      [col.id('Receiving no.'), col.date('date', 'Date'), col.text('product', 'Product'), col.text('warehouse', 'Warehouse'), col.number('qty', 'Qty'), col.money('unitCost', 'Unit cost'), col.money('total', 'Total cost'), col.text('supplier', 'Supplier'), col.status()],
      [
        { id: 'SI-2026-0118', date: '2026-12-18', product: 'Premium Rice 25kg', warehouse: 'Main Warehouse', qty: 40, unitCost: 1_250, total: 50_000, supplier: 'Bauang Grocers Wholesale', status: 'Posted' },
        { id: 'SI-2026-0117', date: '2026-12-18', product: 'Canned Sardines 155g', warehouse: 'Main Warehouse', qty: 120, unitCost: 22, total: 2_640, supplier: 'Bauang Grocers Wholesale', status: 'Posted' },
        { id: 'SI-2026-0116', date: '2026-12-17', product: 'Instant Coffee 100g', warehouse: 'Main Warehouse', qty: 36, unitCost: 82, total: 2_952, supplier: 'Bauang Grocers Wholesale', status: 'Approved' },
        { id: 'SI-2026-0115', date: '2026-12-17', product: 'Notebook 200 leaves', warehouse: 'Bauang Warehouse', qty: 100, unitCost: 32, total: 3_200, supplier: 'North Luzon Office Solutions', status: 'Posted' },
        { id: 'SI-2026-0114', date: '2026-12-16', product: 'Cooking Oil 1L', warehouse: 'Main Warehouse', qty: 60, unitCost: 78, total: 4_680, supplier: 'Bauang Grocers Wholesale', status: 'Pending' },
        { id: 'SI-2026-0113', date: '2026-12-16', product: 'Brown Sugar 1kg', warehouse: 'Agoo Warehouse', qty: 50, unitCost: 62, total: 3_100, supplier: 'Ilocos Agri Supply Corporation', status: 'Posted' },
        { id: 'SI-2026-0112', date: '2026-12-15', product: 'LED Bulb 9W', warehouse: 'Main Warehouse', qty: 80, unitCost: 85, total: 6_800, supplier: 'La Union Hardware Depot', status: 'Approved' },
        { id: 'SI-2026-0111', date: '2026-12-15', product: 'Face Mask (box of 50)', warehouse: 'Bauang Warehouse', qty: 40, unitCost: 90, total: 3_600, supplier: 'North Luzon Office Solutions', status: 'Pending' },
      ],
      {
        addLabel: 'Receive Stock',
        filters: [warehouseFilter, statusFilter('Pending', 'Approved', 'Posted', 'Completed'), { key: 'supplier', label: 'Supplier', options: ['Bauang Grocers Wholesale', 'North Luzon Office Solutions', 'Ilocos Agri Supply Corporation', 'La Union Hardware Depot', 'Prime Print & Packaging'] }],
        searchKeys: ['id', 'product', 'supplier', 'warehouse'],
        exportName: 'stock-in-receipts',
        formFields: [
          { name: 'product', label: 'Product', required: true, placeholder: 'e.g. Premium Rice 25kg' },
          { name: 'warehouse', label: 'Warehouse', type: 'select', options: WAREHOUSES, required: true },
          { name: 'qty', label: 'Quantity received', type: 'number', required: true },
          { name: 'unitCost', label: 'Unit cost (₱)', type: 'number' },
          { name: 'supplier', label: 'Supplier', type: 'select', options: ['Bauang Grocers Wholesale', 'North Luzon Office Solutions', 'Ilocos Agri Supply Corporation', 'La Union Hardware Depot', 'Prime Print & Packaging'] },
          { name: 'date', label: 'Receiving date', type: 'date' },
          { name: 'remarks', label: 'Remarks', type: 'textarea' },
        ],
      },
    ),
  }),

  /* -------------------------------- Stock Out -------------------------------- */
  page('Inventory & Warehouse', '/inventory/stock-out', 'Stock Out', 'Issuances to the consumer store, canteen, clinic and member services that reduce stock on hand.', {
    kpis: [
      kpi('Released today', '₱18,740', '12 issuances', 'All warehouses', 'default', 'up'),
      kpi('Pending issuance', '5', '2 for approval', 'Awaiting release', 'warning', 'flat'),
      kpi('Outbound value (Dec)', '₱486,200', '+4.8% vs Nov', 'Consumer store sales', 'positive', 'up'),
      kpi('Shrinkage rate', '0.4%', 'Within 1% target', 'After adjustments', 'positive', 'flat'),
    ],
    table: table(
      [col.id('Issuance no.'), col.date('date', 'Date'), col.text('product', 'Product'), col.text('warehouse', 'Warehouse'), col.number('qty', 'Qty'), col.money('unitPrice', 'Unit price'), col.money('total', 'Total value'), col.text('issuedTo', 'Issued to'), col.status()],
      [
        { id: 'SO-2026-0207', date: '2026-12-18', product: 'Premium Rice 25kg', warehouse: 'Main Warehouse', qty: 12, unitPrice: 1_420, total: 17_040, issuedTo: 'Consumer Store – Main', status: 'Posted' },
        { id: 'SO-2026-0206', date: '2026-12-18', product: 'Cooking Oil 1L', warehouse: 'Main Warehouse', qty: 10, unitPrice: 98, total: 980, issuedTo: 'Consumer Store – Main', status: 'Posted' },
        { id: 'SO-2026-0205', date: '2026-12-18', product: 'Bottled Water 500ml', warehouse: 'Main Warehouse', qty: 48, unitPrice: 15, total: 720, issuedTo: 'Canteen', status: 'Posted' },
        { id: 'SO-2026-0204', date: '2026-12-17', product: 'Laundry Powder 1kg', warehouse: 'Bauang Warehouse', qty: 8, unitPrice: 89, total: 712, issuedTo: 'Consumer Store – Bauang', status: 'Posted' },
        { id: 'SO-2026-0203', date: '2026-12-17', product: 'Notebook 200 leaves', warehouse: 'Bauang Warehouse', qty: 25, unitPrice: 45, total: 1_125, issuedTo: 'Member services', status: 'Approved' },
        { id: 'SO-2026-0202', date: '2026-12-16', product: 'Brown Sugar 1kg', warehouse: 'Agoo Warehouse', qty: 6, unitPrice: 78, total: 468, issuedTo: 'Consumer Store – Agoo', status: 'Posted' },
        { id: 'SO-2026-0201', date: '2026-12-16', product: 'Face Mask (box of 50)', warehouse: 'Bauang Warehouse', qty: 4, unitPrice: 120, total: 480, issuedTo: 'Clinic', status: 'Pending' },
        { id: 'SO-2026-0200', date: '2026-12-15', product: 'LED Bulb 9W', warehouse: 'Main Warehouse', qty: 6, unitPrice: 120, total: 720, issuedTo: 'Maintenance', status: 'Posted' },
      ],
      {
        addLabel: 'Issue Stock',
        filters: [warehouseFilter, statusFilter('Pending', 'Approved', 'Posted', 'Completed'), { key: 'issuedTo', label: 'Issued to', options: ['Consumer Store – Main', 'Consumer Store – Bauang', 'Consumer Store – Agoo', 'Canteen', 'Clinic', 'Maintenance', 'Member services'] }],
        searchKeys: ['id', 'product', 'issuedTo', 'warehouse'],
        exportName: 'stock-out-issuances',
        formFields: [
          { name: 'product', label: 'Product', required: true, placeholder: 'e.g. Cooking Oil 1L' },
          { name: 'warehouse', label: 'Warehouse', type: 'select', options: WAREHOUSES, required: true },
          { name: 'qty', label: 'Quantity', type: 'number', required: true },
          { name: 'issuedTo', label: 'Issued to', type: 'select', options: ['Consumer Store – Main', 'Consumer Store – Bauang', 'Consumer Store – Agoo', 'Canteen', 'Clinic', 'Maintenance', 'Member services'] },
          { name: 'date', label: 'Issuance date', type: 'date' },
          { name: 'purpose', label: 'Purpose', type: 'textarea' },
        ],
      },
    ),
  }),

  /* ------------------------------ Stock Transfers ---------------------------- */
  page('Inventory & Warehouse', '/inventory/transfers', 'Stock Transfers', 'Inter-warehouse transfer requests with approval and dispatch tracking between Main, Bauang and Agoo.', {
    kpis: [
      kpi('Open transfers', '5', '2 awaiting approval', 'Between warehouses', 'warning', 'flat'),
      kpi('In transit', '1', '60 bottles', 'Main → Bauang', 'default', 'flat'),
      kpi('Completed this month', '18', '₱96,400 moved', 'On-time 94%', 'positive', 'up'),
      kpi('Transfer value (Dec)', '₱124,800', '+8.2% vs Nov', 'All warehouses', 'positive', 'up'),
    ],
    table: table(
      [col.id('Transfer no.'), col.date('date', 'Date'), col.text('product', 'Product'), col.text('from', 'From'), col.text('to', 'To'), col.number('qty', 'Qty'), col.text('requestedBy', 'Requested by'), col.status()],
      [
        { id: 'TR-2026-0088', date: '2026-12-18', product: 'Cooking Oil 1L', from: 'Main Warehouse', to: 'Bauang Warehouse', qty: 10, requestedBy: 'Sheila M. Ramos', status: 'Pending' },
        { id: 'TR-2026-0087', date: '2026-12-18', product: 'Premium Rice 25kg', from: 'Main Warehouse', to: 'Agoo Warehouse', qty: 8, requestedBy: 'Marilou S. Fontanilla', status: 'Pending' },
        { id: 'TR-2026-0086', date: '2026-12-17', product: 'Notebook 200 leaves', from: 'Bauang Warehouse', to: 'Main Warehouse', qty: 40, requestedBy: 'Dennis M. Olario', status: 'Completed' },
        { id: 'TR-2026-0085', date: '2026-12-17', product: 'Bottled Water 500ml', from: 'Main Warehouse', to: 'Bauang Warehouse', qty: 60, requestedBy: 'Sheila M. Ramos', status: 'In Transit' },
        { id: 'TR-2026-0084', date: '2026-12-16', product: 'Brown Sugar 1kg', from: 'Agoo Warehouse', to: 'Main Warehouse', qty: 15, requestedBy: 'Marilou S. Fontanilla', status: 'Completed' },
        { id: 'TR-2026-0083', date: '2026-12-16', product: 'Face Mask (box of 50)', from: 'Bauang Warehouse', to: 'Agoo Warehouse', qty: 6, requestedBy: 'Dennis M. Olario', status: 'Approved' },
        { id: 'TR-2026-0082', date: '2026-12-15', product: 'LED Bulb 9W', from: 'Main Warehouse', to: 'Agoo Warehouse', qty: 20, requestedBy: 'Sheila M. Ramos', status: 'Completed' },
        { id: 'TR-2026-0081', date: '2026-12-15', product: 'Dishwashing Liquid 500ml', from: 'Agoo Warehouse', to: 'Bauang Warehouse', qty: 12, requestedBy: 'Marilou S. Fontanilla', status: 'Pending' },
      ],
      {
        addLabel: 'New Transfer',
        filters: [{ key: 'from', label: 'From', options: WAREHOUSES }, { key: 'to', label: 'To', options: WAREHOUSES }, statusFilter('Pending', 'Approved', 'In Transit', 'Completed')],
        searchKeys: ['id', 'product', 'from', 'to', 'requestedBy'],
        exportName: 'stock-transfers',
        formFields: [
          { name: 'product', label: 'Product', required: true, placeholder: 'e.g. Bottled Water 500ml' },
          { name: 'from', label: 'From warehouse', type: 'select', options: WAREHOUSES, required: true },
          { name: 'to', label: 'To warehouse', type: 'select', options: WAREHOUSES, required: true },
          { name: 'qty', label: 'Quantity', type: 'number', required: true },
          { name: 'date', label: 'Requested date', type: 'date' },
          { name: 'reason', label: 'Reason', type: 'textarea' },
        ],
      },
    ),
  }),

  /* ----------------------------- Stock Adjustments --------------------------- */
  page('Inventory & Warehouse', '/inventory/adjustments', 'Stock Adjustments', 'Corrections for damages, expiry, shrinkage and count variances, with value impact and approval trail.', {
    kpis: [
      kpi('Adjustments this month', '18', '+3 vs Nov', 'All warehouses', 'default', 'up'),
      kpi('Net value impact', '-₱2,267', 'Mostly damages', 'Charged to shrinkage', 'danger', 'down'),
      kpi('Pending approval', '3', '1 over ₱1,000', 'Requires manager', 'warning', 'flat'),
      kpi('Largest variance', '-₱1,250', 'Premium Rice 25kg', 'Cycle count', 'danger', 'down'),
    ],
    table: table(
      [col.id('Adjustment no.'), col.date('date', 'Date'), col.text('product', 'Product'), col.text('warehouse', 'Warehouse'), col.text('type', 'Type'), col.text('qty', 'Qty'), col.money('impact', 'Value impact'), col.text('reason', 'Reason'), col.text('approvedBy', 'Approved by'), col.status()],
      [
        { id: 'ADJ-2026-0042', date: '2026-12-18', product: 'Instant Coffee 100g', warehouse: 'Main Warehouse', type: 'Shrinkage', qty: '-4 jars', impact: -328, reason: 'Damaged packaging', approvedBy: 'Sheila M. Ramos', status: 'Pending' },
        { id: 'ADJ-2026-0041', date: '2026-12-18', product: 'Face Mask (box of 50)', warehouse: 'Bauang Warehouse', type: 'Expired', qty: '-3 boxes', impact: -270, reason: 'Past expiry date', approvedBy: 'Sheila M. Ramos', status: 'Approved' },
        { id: 'ADJ-2026-0040', date: '2026-12-17', product: 'Bottled Water 500ml', warehouse: 'Main Warehouse', type: 'Count variance', qty: '+6 bottles', impact: 48, reason: 'Physical count', approvedBy: 'Kevin A. Mercado', status: 'Posted' },
        { id: 'ADJ-2026-0039', date: '2026-12-17', product: 'Cooking Oil 1L', warehouse: 'Main Warehouse', type: 'Damaged', qty: '-2 bottles', impact: -156, reason: 'Leaking seal', approvedBy: 'Sheila M. Ramos', status: 'Posted' },
        { id: 'ADJ-2026-0038', date: '2026-12-16', product: 'Notebook 200 leaves', warehouse: 'Bauang Warehouse', type: 'Count variance', qty: '-8 pcs', impact: -256, reason: 'Physical count', approvedBy: 'Marilou S. Fontanilla', status: 'Approved' },
        { id: 'ADJ-2026-0037', date: '2026-12-16', product: 'Premium Rice 25kg', warehouse: 'Main Warehouse', type: 'Damaged', qty: '-1 sack', impact: -1_250, reason: 'Wet damage', approvedBy: 'Sheila M. Ramos', status: 'Posted' },
        { id: 'ADJ-2026-0036', date: '2026-12-15', product: 'Brown Sugar 1kg', warehouse: 'Agoo Warehouse', type: 'Damaged', qty: '-5 kg', impact: -310, reason: 'Infested stock', approvedBy: 'Dennis M. Olario', status: 'Pending' },
        { id: 'ADJ-2026-0035', date: '2026-12-15', product: 'LED Bulb 9W', warehouse: 'Main Warehouse', type: 'Count variance', qty: '+3 pcs', impact: 255, reason: 'Physical count', approvedBy: 'Sheila M. Ramos', status: 'Posted' },
      ],
      {
        addLabel: 'New Adjustment',
        filters: [warehouseFilter, statusFilter('Pending', 'Approved', 'Posted'), { key: 'type', label: 'Type', options: ['Shrinkage', 'Expired', 'Count variance', 'Damaged', 'Repack'] }],
        searchKeys: ['id', 'product', 'reason', 'warehouse'],
        exportName: 'stock-adjustments',
        formFields: [
          { name: 'product', label: 'Product', required: true, placeholder: 'e.g. Instant Coffee 100g' },
          { name: 'warehouse', label: 'Warehouse', type: 'select', options: WAREHOUSES, required: true },
          { name: 'type', label: 'Adjustment type', type: 'select', options: ['Shrinkage', 'Expired', 'Count variance', 'Damaged', 'Repack'], required: true },
          { name: 'qty', label: 'Quantity (negative to deduct)', type: 'number', required: true },
          { name: 'reason', label: 'Reason', placeholder: 'e.g. Damaged packaging' },
          { name: 'date', label: 'Adjustment date', type: 'date' },
        ],
      },
    ),
  }),

  /* ----------------------------- Physical Inventory -------------------------- */
  page('Inventory & Warehouse', '/inventory/physical', 'Physical Inventory', 'Count sheets comparing system quantities against actual physical counts, with variance valuation.', {
    kpis: [
      kpi('Count sheets in progress', '3', '12 SKUs remaining', 'Main Warehouse', 'warning', 'flat'),
      kpi('Variance rate', '0.6%', 'Within 1% tolerance', 'Last 8 counts', 'positive', 'flat'),
      kpi('Value variance', '-₱2,638', 'Net shortage', 'For approval', 'danger', 'down'),
      kpi('Last full count', 'Nov 30, 2026', '2,116 SKUs counted', 'Accuracy 99.1%', 'default', 'flat'),
    ],
    table: table(
      [col.id('Count no.'), col.date('date', 'Date'), col.text('product', 'Product'), col.text('warehouse', 'Warehouse'), col.number('systemQty', 'System qty'), col.number('countedQty', 'Counted qty'), col.number('variance', 'Variance'), col.money('valueVariance', 'Value variance'), col.text('countedBy', 'Counted by'), col.status()],
      [
        { id: 'PC-2026-0031', date: '2026-12-18', product: 'Premium Rice 25kg', warehouse: 'Main Warehouse', systemQty: 142, countedQty: 140, variance: -2, valueVariance: -2_500, countedBy: 'Sheila M. Ramos', status: 'Pending' },
        { id: 'PC-2026-0030', date: '2026-12-18', product: 'Canned Sardines 155g', warehouse: 'Main Warehouse', systemQty: 380, countedQty: 380, variance: 0, valueVariance: 0, countedBy: 'Kevin A. Mercado', status: 'Completed' },
        { id: 'PC-2026-0029', date: '2026-12-17', product: 'Instant Coffee 100g', warehouse: 'Main Warehouse', systemQty: 24, countedQty: 22, variance: -2, valueVariance: -164, countedBy: 'Sheila M. Ramos', status: 'Pending' },
        { id: 'PC-2026-0028', date: '2026-12-17', product: 'Laundry Powder 1kg', warehouse: 'Bauang Warehouse', systemQty: 96, countedQty: 98, variance: 2, valueVariance: 136, countedBy: 'Dennis M. Olario', status: 'Approved' },
        { id: 'PC-2026-0027', date: '2026-12-16', product: 'Cooking Oil 1L', warehouse: 'Main Warehouse', systemQty: 12, countedQty: 11, variance: -1, valueVariance: -78, countedBy: 'Sheila M. Ramos', status: 'Completed' },
        { id: 'PC-2026-0026', date: '2026-12-16', product: 'Notebook 200 leaves', warehouse: 'Bauang Warehouse', systemQty: 210, countedQty: 210, variance: 0, valueVariance: 0, countedBy: 'Dennis M. Olario', status: 'Completed' },
        { id: 'PC-2026-0025', date: '2026-12-15', product: 'Bottled Water 500ml', warehouse: 'Main Warehouse', systemQty: 320, countedQty: 316, variance: -4, valueVariance: -32, countedBy: 'Kevin A. Mercado', status: 'Approved' },
        { id: 'PC-2026-0024', date: '2026-12-15', product: 'Brown Sugar 1kg', warehouse: 'Agoo Warehouse', systemQty: 58, countedQty: 58, variance: 0, valueVariance: 0, countedBy: 'Marilou S. Fontanilla', status: 'Completed' },
      ],
      {
        addLabel: 'Start Count',
        filters: [warehouseFilter, statusFilter('Pending', 'Approved', 'Completed')],
        searchKeys: ['id', 'product', 'countedBy', 'warehouse'],
        exportName: 'physical-inventory-counts',
        formFields: [
          { name: 'warehouse', label: 'Warehouse', type: 'select', options: WAREHOUSES, required: true },
          { name: 'countType', label: 'Count type', type: 'select', options: ['Full count', 'Cycle count', 'Spot count'] },
          { name: 'date', label: 'Count date', type: 'date' },
          { name: 'countedBy', label: 'Counted by', placeholder: 'Full name' },
          { name: 'remarks', label: 'Remarks', type: 'textarea' },
        ],
      },
    ),
  }),

  /* -------------------------------- Reorder Alerts --------------------------- */
  page('Inventory & Warehouse', '/inventory/reorder', 'Reorder Alerts', 'Items at or below their reorder point, ranked by urgency, with suggested purchase quantities.', {
    kpis: [
      kpi('Items below reorder', '37', '4 in this demo list', 'Across 3 warehouses', 'warning', 'up'),
      kpi('Critical / out of stock', '6', '2 with zero on hand', 'Same-day action', 'danger', 'up'),
      kpi('Suggested purchase value', '₱128,400', '8 SKUs listed', 'At latest unit cost', 'default', 'flat'),
      kpi('Open purchase orders', '5', '2 partly delivered', '₱312,700 committed', 'positive', 'up'),
    ],
    charts: [
      {
        type: 'bar',
        title: 'On hand vs reorder point',
        subtitle: 'Most urgent SKUs',
        xKey: 'name',
        data: [
          { name: 'Ballpen 12s', onHand: 0, reorder: 30 },
          { name: 'Cooking Oil 1L', onHand: 12, reorder: 45 },
          { name: 'Face Mask 50s', onHand: 18, reorder: 25 },
          { name: 'Instant Coffee', onHand: 24, reorder: 60 },
          { name: 'Condensed Milk', onHand: 10, reorder: 36 },
          { name: 'Bond Paper A4', onHand: 6, reorder: 25 },
        ],
        series: [
          { key: 'onHand', label: 'On hand', color: '#f43f5e' },
          { key: 'reorder', label: 'Reorder point', color: '#f59e0b' },
        ],
        legend: true,
      },
    ],
    table: table(
      [
        col.id('SKU'),
        col.text('product', 'Product'),
        col.text('warehouse', 'Warehouse'),
        col.text('category', 'Category'),
        {
          key: 'onHand',
          label: 'On hand / reorder',
          render: (row) => {
            const onHand = Number(row.onHand)
            const reorder = Number(row.reorder)
            const ratio = Math.min(100, Math.round((onHand / Math.max(1, reorder)) * 100))
            const critical = onHand === 0
            return (
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${critical ? 'bg-rose-500' : 'bg-amber-500'}`} style={{ width: `${ratio}%` }} />
                </div>
                <span className={`num whitespace-nowrap text-[11px] font-semibold ${critical ? 'text-rose-600' : 'text-amber-600'}`}>
                  {onHand} / {reorder}
                </span>
              </div>
            )
          },
        },
        col.text('unit', 'Unit'),
        col.money('cost', 'Unit cost'),
        col.number('suggested', 'Suggested PO qty'),
        col.status(),
      ],
      [
        { id: 'PRD-1007', product: 'Ballpen (black) box of 12', warehouse: 'Main Warehouse', category: 'School supplies', onHand: 0, reorder: 30, unit: 'box', cost: 60, suggested: 40, status: 'Out of Stock' },
        { id: 'PRD-1005', product: 'Cooking Oil 1L', warehouse: 'Main Warehouse', category: 'Grocery', onHand: 12, reorder: 45, unit: 'bottle', cost: 78, suggested: 40, status: 'Low Stock' },
        { id: 'PRD-1010', product: 'Face Mask (box of 50)', warehouse: 'Bauang Warehouse', category: 'Health', onHand: 18, reorder: 25, unit: 'box', cost: 90, suggested: 15, status: 'Low Stock' },
        { id: 'PRD-1003', product: 'Instant Coffee 100g', warehouse: 'Main Warehouse', category: 'Beverages', onHand: 24, reorder: 60, unit: 'jar', cost: 82, suggested: 48, status: 'Low Stock' },
        { id: 'PRD-1013', product: 'Condensed Milk 300ml', warehouse: 'Bauang Warehouse', category: 'Grocery', onHand: 10, reorder: 36, unit: 'can', cost: 38, suggested: 36, status: 'Low Stock' },
        { id: 'PRD-1014', product: 'Bond Paper A4 (ream)', warehouse: 'Main Warehouse', category: 'School supplies', onHand: 6, reorder: 25, unit: 'ream', cost: 245, suggested: 24, status: 'Low Stock' },
        { id: 'PRD-1015', product: 'Fish Sauce 385ml', warehouse: 'Agoo Warehouse', category: 'Grocery', onHand: 8, reorder: 24, unit: 'bottle', cost: 42, suggested: 24, status: 'Low Stock' },
        { id: 'PRD-1016', product: 'Extension Cord 3m', warehouse: 'Main Warehouse', category: 'Hardware', onHand: 4, reorder: 15, unit: 'pc', cost: 165, suggested: 15, status: 'Low Stock' },
      ],
      {
        addLabel: 'Create Purchase Request',
        filters: [warehouseFilter, categoryFilter, statusFilter('Low Stock', 'Out of Stock')],
        searchKeys: ['id', 'product', 'warehouse', 'category'],
        exportName: 'reorder-alerts',
        formFields: [
          { name: 'product', label: 'Product', required: true, placeholder: 'e.g. Cooking Oil 1L' },
          { name: 'warehouse', label: 'Warehouse', type: 'select', options: WAREHOUSES, required: true },
          { name: 'qty', label: 'Purchase quantity', type: 'number', required: true },
          { name: 'supplier', label: 'Preferred supplier', type: 'select', options: ['Bauang Grocers Wholesale', 'North Luzon Office Solutions', 'Ilocos Agri Supply Corporation', 'La Union Hardware Depot'] },
          { name: 'priority', label: 'Priority', type: 'select', options: ['High', 'Normal', 'Low'] },
          { name: 'neededBy', label: 'Needed by', type: 'date' },
        ],
      },
    ),
    panels: [
      {
        title: 'Reorder watchlist',
        subtitle: 'Needs action this week',
        icon: 'stock',
        items: [
          { title: 'Ballpen (black) box of 12', meta: 'Main Warehouse · 0 on hand · suggested 40 boxes', badge: 'Out of Stock', tone: 'danger' },
          { title: 'Extension Cord 3m', meta: 'Main Warehouse · 4 on hand · suggested 15 pcs', badge: 'Critical', tone: 'danger' },
          { title: 'Bond Paper A4 (ream)', meta: 'Main Warehouse · 6 on hand · suggested 24 reams', badge: 'Low Stock', tone: 'warning' },
          { title: 'Fish Sauce 385ml', meta: 'Agoo Warehouse · 8 on hand · suggested 24 bottles', badge: 'Low Stock', tone: 'warning' },
        ],
        footer: 'Draft purchase orders from Procurement → Purchase Orders',
      },
    ],
  }),

  /* --------------------------- Batch & Expiration ---------------------------- */
  page('Inventory & Warehouse', '/inventory/batches', 'Batch & Expiration Tracking', 'Lot and batch register with manufacturing and expiry dates to protect food safety and reduce write-offs.', {
    kpis: [
      kpi('Batches tracked', '486', '+32 this quarter', 'Across 3 warehouses', 'default', 'up'),
      kpi('Expiring within 30 days', '23', '5 in the next 7 days', 'For pull-out', 'warning', 'up'),
      kpi('Expired on hand', '5', '₱18,650 value', 'For disposal', 'danger', 'flat'),
      kpi('Batch value', '₱1.12M', '60.5% of inventory', 'Cost basis', 'positive', 'flat'),
    ],
    table: table(
      [
        col.id('Batch no.'),
        col.text('product', 'Product'),
        col.text('warehouse', 'Warehouse'),
        col.number('qty', 'Qty'),
        col.date('manufactured', 'Manufactured'),
        col.date('expiry', 'Expiry'),
        {
          key: 'daysLeft',
          label: 'Shelf life',
          render: (row) => {
            const days = Number(row.daysLeft)
            const tone = days < 0 ? 'bg-rose-50 text-rose-700 ring-rose-600/20' : days <= 30 ? 'bg-amber-50 text-amber-700 ring-amber-600/25' : 'bg-slate-100 text-slate-600 ring-slate-500/15'
            const label = days < 0 ? `Expired ${Math.abs(days)}d ago` : days <= 30 ? `${days}d left` : `${days} days`
            return <span className={`inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${tone}`}>{label}</span>
          },
        },
        col.status(),
      ],
      [
        { id: 'BT-2026-0451', product: 'Premium Rice 25kg', warehouse: 'Main Warehouse', qty: 60, manufactured: '2026-09-02', expiry: '2027-03-02', daysLeft: 73, shelf: 'Good', status: 'In Stock' },
        { id: 'BT-2026-0450', product: 'Canned Sardines 155g', warehouse: 'Main Warehouse', qty: 180, manufactured: '2025-06-11', expiry: '2027-06-11', daysLeft: 174, shelf: 'Good', status: 'In Stock' },
        { id: 'BT-2026-0449', product: 'Instant Coffee 100g', warehouse: 'Main Warehouse', qty: 24, manufactured: '2025-01-18', expiry: '2026-12-26', daysLeft: 7, shelf: 'Within 7 days', status: 'Low Stock' },
        { id: 'BT-2026-0448', product: 'Face Mask (box of 50)', warehouse: 'Bauang Warehouse', qty: 18, manufactured: '2024-12-01', expiry: '2026-12-21', daysLeft: 2, shelf: 'Within 7 days', status: 'Low Stock' },
        { id: 'BT-2026-0447', product: 'Cooking Oil 1L', warehouse: 'Main Warehouse', qty: 12, manufactured: '2025-03-10', expiry: '2027-03-10', daysLeft: 81, shelf: 'Good', status: 'Low Stock' },
        { id: 'BT-2026-0446', product: 'Brown Sugar 1kg', warehouse: 'Agoo Warehouse', qty: 20, manufactured: '2026-01-05', expiry: '2027-01-05', daysLeft: 17, shelf: 'Within 30 days', status: 'In Stock' },
        { id: 'BT-2026-0445', product: 'Laundry Powder 1kg', warehouse: 'Bauang Warehouse', qty: 15, manufactured: '2024-11-02', expiry: '2026-12-15', daysLeft: -4, shelf: 'Expired', status: 'Out of Stock' },
        { id: 'BT-2026-0444', product: 'Bottled Water 500ml', warehouse: 'Main Warehouse', qty: 120, manufactured: '2026-06-01', expiry: '2027-06-01', daysLeft: 164, shelf: 'Good', status: 'In Stock' },
      ],
      {
        addLabel: 'Register Batch',
        filters: [warehouseFilter, statusFilter('In Stock', 'Low Stock', 'Out of Stock'), { key: 'shelf', label: 'Shelf life', options: ['Expired', 'Within 7 days', 'Within 30 days', 'Good'] }],
        searchKeys: ['id', 'product', 'warehouse'],
        exportName: 'batch-register',
        formFields: [
          { name: 'product', label: 'Product', required: true, placeholder: 'e.g. Instant Coffee 100g' },
          { name: 'warehouse', label: 'Warehouse', type: 'select', options: WAREHOUSES, required: true },
          { name: 'batchNo', label: 'Batch / lot number', required: true, placeholder: 'e.g. BT-2026-0452' },
          { name: 'qty', label: 'Quantity', type: 'number' },
          { name: 'manufactured', label: 'Manufactured', type: 'date' },
          { name: 'expiry', label: 'Expiry date', type: 'date' },
        ],
      },
    ),
  }),

  /* ----------------------------- Inventory Valuation ------------------------- */
  page('Inventory & Warehouse', '/inventory/valuation', 'Inventory Valuation', 'Formal valuation of stock on hand at weighted-average cost, with retail value and supporting schedules.', {
    actions: ['report', 'print'],
    kpis: [
      kpi('Inventory value', '₱1.85M', 'At weighted-average cost', '3 warehouses', 'positive', 'up'),
      kpi('Retail value', '₱2.27M', 'At current selling prices', 'Consumer store', 'default', 'flat'),
      kpi('Potential margin', '₱417,050', '22.5% of retail', 'Before expenses', 'positive', 'up'),
      kpi('Slow-moving items', '₱96,400', '5.2% of inventory', 'No sale in 90 days', 'warning', 'flat'),
      kpi('Expired / damaged', '₱18,650', '1.0% of inventory', 'For disposal review', 'danger', 'flat'),
    ],
    report: report(
      'Inventory Valuation Report',
      [textCol('Category'), numCol('SKUs'), numCol('Qty on hand'), moneyCol('Cost value'), moneyCol('Retail value')],
      [
        ['Grocery', '428', '4,812', 642_000, 742_700],
        ['Beverages', '186', '3,204', 318_000, 402_800],
        ['Household', '142', '2,118', 286_000, 361_450],
        ['School supplies', '168', '2,940', 214_000, 268_900],
        ['Hardware', '96', '1,104', 168_000, 210_400],
        ['Health', '74', '986', 142_000, 184_300],
        ['Agricultural supplies', '190', '1,460', 80_000, 96_500],
      ],
      {
        subtitle: 'Weighted-average cost · All warehouses',
        period: 'As of December 19, 2026',
        meta: [
          { label: 'Branch', value: 'All branches' },
          { label: 'Warehouses', value: 'Main · Bauang · Agoo' },
          { label: 'Cost method', value: 'Weighted average' },
          { label: 'Prepared by', value: 'Sheila M. Ramos' },
        ],
        totals: ['Total inventory', '1,284', '16,624', 1_850_000, 2_267_050],
        notes: [
          'Inventory is valued at weighted-average cost; retail value uses current selling prices.',
          'Expired and damaged batches totalling ₱18,650 are carried at net realizable value.',
          'Quantities reflect the last cycle count on November 30, 2026; six SKUs remain under reconciliation.',
          'This is fictional demo data and is not an audited financial statement.',
        ],
        signatures: ['Sheila M. Ramos', 'Arnel P. Bautista', 'Rebecca V. Tolentino'],
      },
    ),
    table: table(
      [col.id('Category code'), col.text('category', 'Category'), col.number('skus', 'SKUs'), col.number('qty', 'Qty on hand'), col.money('cost', 'Cost value'), col.money('retail', 'Retail value'), col.percent('share', 'Share of cost'), col.status()],
      [
        { id: 'CAT-GRO', category: 'Grocery', skus: 428, qty: 4_812, cost: 642_000, retail: 742_700, share: 34.7, status: 'In Stock' },
        { id: 'CAT-BEV', category: 'Beverages', skus: 186, qty: 3_204, cost: 318_000, retail: 402_800, share: 17.2, status: 'In Stock' },
        { id: 'CAT-HOU', category: 'Household', skus: 142, qty: 2_118, cost: 286_000, retail: 361_450, share: 15.4, status: 'Low Stock' },
        { id: 'CAT-SCH', category: 'School supplies', skus: 168, qty: 2_940, cost: 214_000, retail: 268_900, share: 11.6, status: 'In Stock' },
        { id: 'CAT-HAR', category: 'Hardware', skus: 96, qty: 1_104, cost: 168_000, retail: 210_400, share: 9.1, status: 'In Stock' },
        { id: 'CAT-HEA', category: 'Health', skus: 74, qty: 986, cost: 142_000, retail: 184_300, share: 7.7, status: 'Low Stock' },
        { id: 'CAT-AGR', category: 'Agricultural supplies', skus: 190, qty: 1_460, cost: 80_000, retail: 96_500, share: 4.3, status: 'In Stock' },
      ],
      {
        addLabel: 'New Valuation',
        filters: [statusFilter('In Stock', 'Low Stock')],
        searchKeys: ['id', 'category'],
        exportName: 'inventory-valuation',
        formFields: [
          { name: 'category', label: 'Category', type: 'select', options: CATEGORIES, required: true },
          { name: 'method', label: 'Valuation method', type: 'select', options: ['Weighted average', 'FIFO', 'Specific identification'] },
          { name: 'asOf', label: 'As of date', type: 'date' },
          { name: 'warehouse', label: 'Warehouse scope', type: 'select', options: ['All warehouses', ...WAREHOUSES] },
          { name: 'notes', label: 'Notes', type: 'textarea' },
        ],
      },
    ),
  }),

  /* --------------------------- Stock Movement History ------------------------ */
  page('Inventory & Warehouse', '/inventory/movements', 'Stock Movement History', 'Audit trail of every stock in, stock out, transfer, adjustment and return posted to the inventory ledger.', {
    kpis: [
      kpi('Movements today', '64', '+9 vs yesterday', 'All types', 'default', 'up'),
      kpi('Inbound value', '₱86,400', 'Receipts posted', 'Today', 'positive', 'up'),
      kpi('Outbound value', '₱52,180', 'Issuances posted', 'Today', 'default', 'down'),
      kpi('Pending posting', '3', '1 return for review', 'Awaiting approval', 'warning', 'flat'),
    ],
    charts: [
      {
        type: 'area',
        title: 'Movement volume',
        subtitle: 'Stock in vs stock out, Jul – Dec 2026',
        xKey: 'month',
        data: [
          { month: 'Jul', in: 486_000, out: 402_000 },
          { month: 'Aug', in: 512_000, out: 438_000 },
          { month: 'Sep', in: 468_000, out: 421_000 },
          { month: 'Oct', in: 534_000, out: 466_000 },
          { month: 'Nov', in: 498_000, out: 452_000 },
          { month: 'Dec', in: 562_000, out: 488_000 },
        ],
        series: [
          { key: 'in', label: 'Stock in', color: '#10b981' },
          { key: 'out', label: 'Stock out', color: '#f43f5e' },
        ],
        currency: true,
      },
    ],
    table: table(
      [col.id('Movement no.'), col.date('date', 'Date'), col.text('product', 'Product'), col.text('type', 'Type'), col.text('reference', 'Source document', { type: 'mono' }), col.number('qty', 'Qty'), col.text('warehouse', 'Warehouse'), col.text('user', 'Encoded by'), col.status()],
      movementRows,
      {
        addLabel: 'Record Movement',
        filters: [warehouseFilter, statusFilter('Posted', 'Pending', 'Approved', 'Completed'), { key: 'type', label: 'Type', options: ['Receiving', 'Issuance', 'Transfer', 'Adjustment', 'Return'] }],
        searchKeys: ['id', 'product', 'reference', 'warehouse', 'user'],
        exportName: 'stock-movement-history',
        formFields: [
          { name: 'product', label: 'Product', required: true, placeholder: 'e.g. Premium Rice 25kg' },
          { name: 'type', label: 'Movement type', type: 'select', options: ['Receiving', 'Issuance', 'Transfer', 'Adjustment', 'Return'], required: true },
          { name: 'qty', label: 'Quantity', type: 'number', required: true },
          { name: 'warehouse', label: 'Warehouse', type: 'select', options: WAREHOUSES, required: true },
          { name: 'reference', label: 'Source document', placeholder: 'e.g. SI-2026-0119' },
          { name: 'date', label: 'Movement date', type: 'date' },
          { name: 'remarks', label: 'Remarks', type: 'textarea' },
        ],
      },
    ),
  }),
]
