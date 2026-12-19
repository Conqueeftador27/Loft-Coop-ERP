import type { PageConfig } from '../components/ModulePage'
import { EMPLOYEES, PAYROLL } from '../data/demo'
import { branchFilter, col, kpi, page, statusFilter, table } from './helpers'

/* ------------------------------- Shared data ------------------------------- */

const BRANCH_OPTIONS = ['Main Office', 'Branch 2 – Bauang', 'Branch 3 – Agoo']
const EMPLOYEE_NAMES = EMPLOYEES.map((e) => e.name)
const DEPT_NAMES = [...new Set(EMPLOYEES.map((e) => e.department))]

const DEPT_GROUPS: Record<string, string> = {
  Executive: 'Governance',
  Accounting: 'Support',
  Loans: 'Operations',
  Treasury: 'Operations',
  Operations: 'Operations',
  Membership: 'Operations',
  Warehouse: 'Support',
  Collections: 'Operations',
  'Human Resources': 'Support',
}

const DEPT_VACANCIES: Record<string, number> = {
  Executive: 0,
  Accounting: 1,
  Loans: 1,
  Treasury: 0,
  Operations: 2,
  Membership: 0,
  Warehouse: 0,
  Collections: 0,
  'Human Resources': 0,
}

const DEPARTMENTS = DEPT_NAMES.map((name, i) => {
  const staff = EMPLOYEES.filter((e) => e.department === name)
  return {
    id: `DEP-${String(i + 1).padStart(2, '0')}`,
    department: name,
    lead: staff[0]?.name ?? 'Unassigned',
    headcount: staff.length,
    payroll: staff.reduce((sum, e) => sum + e.salary, 0),
    vacancies: DEPT_VACANCIES[name] ?? 0,
    group: DEPT_GROUPS[name] ?? 'Support',
    status: 'Active',
  }
})

const PAYROLL_TOTALS = PAYROLL.reduce(
  (t, p) => ({
    gross: t.gross + p.gross,
    deductions: t.deductions + p.sss + p.philhealth + p.pagibig + p.tax + p.loan,
    net: t.net + p.net,
  }),
  { gross: 0, deductions: 0, net: 0 },
)

const PAYROLL_ROWS = PAYROLL.map((p, i) => {
  const emp = EMPLOYEES.find((e) => e.id === p.id)
  return {
    ...p,
    branch: emp?.branch ?? 'Main Office',
    department: emp?.department ?? 'Operations',
    cutoff: 'December 2026',
    status: i < 6 ? 'Paid' : i < 8 ? 'Approved' : 'Pending',
  }
})

const PAYSLIP_ROWS = PAYROLL.map((p, i) => {
  const emp = EMPLOYEES.find((e) => e.id === p.id)
  return {
    id: `PS-2026-12-${101 + i}`,
    name: p.name,
    department: emp?.department ?? 'Operations',
    period: 'December 2026',
    gross: p.gross,
    deductions: p.sss + p.philhealth + p.pagibig + p.tax + p.loan,
    net: p.net,
    released: i < 6 ? '2026-12-19' : '',
    status: i < 6 ? 'Paid' : i < 8 ? 'Approved' : 'Pending',
  }
})

const ATTENDANCE_ROWS = [
  { id: 'ATT-1219-001', name: 'Rebecca V. Tolentino', position: 'General Manager', branch: 'Main Office', timeIn: '7:58 AM', timeOut: '5:05 PM', hours: 8.1, overtime: 0, status: 'Present' },
  { id: 'ATT-1219-002', name: 'Arnel P. Bautista', position: 'Finance & Accounting Head', branch: 'Main Office', timeIn: '8:12 AM', timeOut: '5:30 PM', hours: 8.3, overtime: 0.5, status: 'Late' },
  { id: 'ATT-1219-003', name: 'Jocelyn R. Fernandez', position: 'Loan Officer', branch: 'Main Office', timeIn: '8:02 AM', timeOut: '7:10 PM', hours: 10.1, overtime: 2, status: 'Present' },
  { id: 'ATT-1219-004', name: 'Marlon T. Cabrera', position: 'Cashier', branch: 'Main Office', timeIn: '8:00 AM', timeOut: '5:00 PM', hours: 8, overtime: 0, status: 'Present' },
  { id: 'ATT-1219-005', name: 'Dennis M. Olario', position: 'Branch Manager', branch: 'Branch 2 – Bauang', timeIn: '7:45 AM', timeOut: '5:20 PM', hours: 8.6, overtime: 0.6, status: 'Present' },
  { id: 'ATT-1219-006', name: 'Marilou S. Fontanilla', position: 'Branch Manager', branch: 'Branch 3 – Agoo', timeIn: '8:05 AM', timeOut: '5:10 PM', hours: 8.1, overtime: 0, status: 'Present' },
  { id: 'ATT-1219-007', name: 'Kevin A. Mercado', position: 'Membership Officer', branch: 'Main Office', timeIn: '8:45 AM', timeOut: '5:05 PM', hours: 7.3, overtime: 0, status: 'Late' },
  { id: 'ATT-1219-008', name: 'Sheila M. Ramos', position: 'Inventory Officer', branch: 'Main Office', timeIn: '8:01 AM', timeOut: '5:02 PM', hours: 8, overtime: 0, status: 'Present' },
  { id: 'ATT-1219-009', name: 'Paolo J. Reyes', position: 'Field Collector', branch: 'Branch 2 – Bauang', timeIn: '7:30 AM', timeOut: '5:45 PM', hours: 9.3, overtime: 1.25, status: 'Present' },
  { id: 'ATT-1219-010', name: 'Grace L. Aquino', position: 'HR Officer', branch: 'Main Office', timeIn: '—', timeOut: '—', hours: 0, overtime: 0, status: 'On Leave' },
]

const LEAVE_ROWS = [
  { id: 'LR-2026-0142', name: 'Grace L. Aquino', department: 'Human Resources', type: 'Vacation Leave', from: '2026-12-15', to: '2026-12-19', days: 5, reason: 'Family vacation', approver: 'Rebecca V. Tolentino', status: 'Approved' },
  { id: 'LR-2026-0141', name: 'Sheila M. Ramos', department: 'Warehouse', type: 'Sick Leave', from: '2026-12-08', to: '2026-12-09', days: 2, reason: 'Flu with medical certificate', approver: 'Grace L. Aquino', status: 'Approved' },
  { id: 'LR-2026-0140', name: 'Kevin A. Mercado', department: 'Membership', type: 'Vacation Leave', from: '2026-12-22', to: '2026-12-23', days: 2, reason: 'Holiday trip to Baguio', approver: 'Grace L. Aquino', status: 'Pending' },
  { id: 'LR-2026-0139', name: 'Jocelyn R. Fernandez', department: 'Loans', type: 'Sick Leave', from: '2026-12-12', to: '2026-12-12', days: 1, reason: 'Dental procedure', approver: 'Grace L. Aquino', status: 'Approved' },
  { id: 'LR-2026-0138', name: 'Paolo J. Reyes', department: 'Collections', type: 'Emergency Leave', from: '2026-12-26', to: '2026-12-26', days: 1, reason: 'Family emergency', approver: 'Dennis M. Olario', status: 'For Approval' },
  { id: 'LR-2026-0137', name: 'Marlon T. Cabrera', department: 'Treasury', type: 'Vacation Leave', from: '2026-12-29', to: '2026-12-31', days: 3, reason: 'Year-end family reunion', approver: 'Grace L. Aquino', status: 'Pending' },
  { id: 'LR-2026-0136', name: 'Marilou S. Fontanilla', department: 'Operations', type: 'Vacation Leave', from: '2027-01-05', to: '2027-01-06', days: 2, reason: 'Personal errands', approver: 'Rebecca V. Tolentino', status: 'Pending' },
  { id: 'LR-2026-0135', name: 'Dennis M. Olario', department: 'Operations', type: 'Sick Leave', from: '2026-11-24', to: '2026-11-25', days: 2, reason: 'Medical check-up', approver: 'Rebecca V. Tolentino', status: 'Approved' },
]

const EMP_LOANS = [
  { id: 'EL-2026-0031', name: 'Rebecca V. Tolentino', loanType: 'Salary Loan', principal: 120_000, balance: 86_500, amortization: 5_120, term: 24, released: '2025-06-15', status: 'Active' },
  { id: 'EL-2026-0030', name: 'Arnel P. Bautista', loanType: 'Emergency Loan', principal: 50_000, balance: 18_200, amortization: 2_180, term: 12, released: '2025-10-01', status: 'Active' },
  { id: 'EL-2026-0029', name: 'Marlon T. Cabrera', loanType: 'Salary Loan', principal: 60_000, balance: 24_400, amortization: 2_550, term: 24, released: '2025-08-20', status: 'Active' },
  { id: 'EL-2026-0028', name: 'Jocelyn R. Fernandez', loanType: 'Appliance Loan', principal: 35_000, balance: 0, amortization: 1_480, term: 24, released: '2024-03-10', status: 'Paid' },
  { id: 'EL-2026-0027', name: 'Dennis M. Olario', loanType: 'Emergency Loan', principal: 40_000, balance: 31_500, amortization: 1_720, term: 12, released: '2025-11-05', status: 'Active' },
  { id: 'EL-2026-0026', name: 'Kevin A. Mercado', loanType: 'Salary Loan', principal: 25_000, balance: 0, amortization: 1_090, term: 24, released: '', status: 'Pending' },
  { id: 'EL-2026-0025', name: 'Sheila M. Ramos', loanType: 'Emergency Loan', principal: 20_000, balance: 0, amortization: 850, term: 12, released: '2023-09-18', status: 'Paid' },
  { id: 'EL-2026-0024', name: 'Grace L. Aquino', loanType: 'Educational Loan', principal: 80_000, balance: 62_000, amortization: 3_400, term: 36, released: '2024-06-02', status: 'Active' },
  { id: 'EL-2026-0023', name: 'Paolo J. Reyes', loanType: 'Salary Loan', principal: 30_000, balance: 0, amortization: 1_260, term: 24, released: '', status: 'For Approval' },
].map((l) => ({ ...l, branch: EMPLOYEES.find((e) => e.name === l.name)?.branch ?? 'Main Office' }))

const HR_REPORT_ROWS = [
  { id: 'SUB-2026-014', agency: 'BIR', report: '1601-C · Withholding tax', period: 'November 2026', amount: 32_900, due: '2026-12-10', filed: '2026-12-09', status: 'Approved' },
  { id: 'SUB-2026-013', agency: 'SSS', report: 'R-3 · Contribution report', period: 'November 2026', amount: 10_980, due: '2026-12-10', filed: '2026-12-08', status: 'Approved' },
  { id: 'SUB-2026-012', agency: 'PhilHealth', report: 'RF-1 · Premium remittance', period: 'November 2026', amount: 8_120, due: '2026-12-10', filed: '2026-12-09', status: 'Approved' },
  { id: 'SUB-2026-011', agency: 'Pag-IBIG', report: 'MCRF · Contribution remittance', period: 'November 2026', amount: 1_960, due: '2026-12-15', filed: '2026-12-12', status: 'Approved' },
  { id: 'SUB-2026-015', agency: 'BIR', report: '1601-C · Withholding tax', period: 'December 2026', amount: 34_400, due: '2027-01-10', filed: '', status: 'Pending' },
  { id: 'SUB-2026-016', agency: 'SSS', report: 'R-3 · Contribution report', period: 'December 2026', amount: 11_205, due: '2027-01-10', filed: '', status: 'Pending' },
  { id: 'SUB-2026-017', agency: 'PhilHealth', report: 'RF-1 · Premium remittance', period: 'December 2026', amount: 8_480, due: '2027-01-10', filed: '', status: 'For Approval' },
  { id: 'SUB-2026-018', agency: 'Pag-IBIG', report: 'MCRF · Contribution remittance', period: 'December 2026', amount: 2_000, due: '2027-01-15', filed: '', status: 'For Approval' },
]

/* ---------------------------------- Pages ---------------------------------- */

export const HR_PAGES: PageConfig[] = [
  page('Human Resources', '/hr/employees', 'Employee Directory', 'Master list of cooperative staff with position, department, branch assignment, employment status and compensation.', {
    kpis: [
      kpi('Total employees', '10', '3 branches', 'Sample staff roster', 'default'),
      kpi('Regular', '8', '80% of headcount', 'Permanent appointments', 'positive', 'flat'),
      kpi('Probationary', '1', 'Hired May 2025', 'For regularization review', 'warning', 'flat'),
      kpi('On leave', '1', 'Approved vacation leave', 'Returns Dec 22, 2026', 'warning', 'flat'),
      kpi('Monthly basic pay', '₱424,000', '+3.4% vs 2025', 'Excludes allowances', 'default', 'up'),
    ],
    table: table(
      [col.id('Employee ID'), col.member('name', 'Employee'), col.text('position', 'Position'), col.text('department', 'Department'), col.text('branch', 'Branch'), col.date('hired', 'Date hired'), col.money('salary', 'Monthly salary'), col.status('status', 'Employment status')],
      EMPLOYEES,
      {
        addLabel: 'Add Employee',
        filters: [branchFilter(), statusFilter('Regular', 'Probationary', 'On Leave'), { key: 'department', label: 'Department', options: DEPT_NAMES }],
        searchKeys: ['id', 'name', 'position', 'department', 'branch'],
        exportName: 'employee-directory',
        formFields: [
          { name: 'name', label: 'Full name', required: true, placeholder: 'Last name, First name M.' },
          { name: 'position', label: 'Position', required: true, placeholder: 'e.g. Loan Officer' },
          { name: 'department', label: 'Department', type: 'select', options: DEPT_NAMES, required: true },
          { name: 'branch', label: 'Branch', type: 'select', options: BRANCH_OPTIONS, required: true },
          { name: 'hired', label: 'Date hired', type: 'date' },
          { name: 'salary', label: 'Monthly salary (₱)', type: 'number' },
          { name: 'status', label: 'Employment status', type: 'select', options: ['Regular', 'Probationary', 'On Leave'] },
        ],
      },
    ),
    panels: [
      {
        title: 'Upcoming birthdays',
        subtitle: 'Next 30 days',
        icon: 'calendar',
        items: [
          { title: 'Marlon T. Cabrera', meta: 'Treasury · Dec 22', badge: '7 days', tone: 'info' },
          { title: 'Sheila M. Ramos', meta: 'Warehouse · Dec 27', badge: '12 days', tone: 'neutral' },
          { title: 'Arnel P. Bautista', meta: 'Accounting · Jan 4', badge: '16 days', tone: 'neutral' },
          { title: 'Kevin A. Mercado', meta: 'Membership · Jan 9', badge: '21 days', tone: 'neutral' },
        ],
        footer: 'Greetings are posted on the HR bulletin board.',
      },
    ],
  }),

  page('Human Resources', '/hr/departments', 'Departments', 'Organizational structure with department leads, headcount, monthly payroll cost and open positions.', {
    kpis: [
      kpi('Departments', '9', 'Across 3 branches', 'Organizational units', 'default'),
      kpi('Total headcount', '10', 'Sample staff roster', 'Regular and probationary', 'default'),
      kpi('Largest department', 'Operations · 2', '20% of headcount', 'Two branch managers', 'default'),
      kpi('Monthly department payroll', '₱424,000', 'Average ₱47,111', 'Basic salaries', 'positive'),
      kpi('Open positions', '4', 'Awaiting recruitment', 'Accounting, Loans, Operations', 'warning', 'flat'),
    ],
    charts: [
      {
        type: 'donut',
        title: 'Headcount by department',
        subtitle: 'Share of staff per organizational unit',
        data: DEPARTMENTS.map((d) => ({ name: d.department, headcount: d.headcount })),
        xKey: 'name',
        series: [{ key: 'headcount', label: 'Headcount' }],
        height: 240,
      },
    ],
    table: table(
      [col.id('Code'), col.text('department', 'Department'), col.text('lead', 'Department lead'), col.text('group', 'Group'), col.number('headcount', 'Headcount'), col.money('payroll', 'Monthly payroll'), col.number('vacancies', 'Vacancies'), col.status()],
      DEPARTMENTS,
      {
        addLabel: 'Add Department',
        filters: [{ key: 'group', label: 'Group', options: ['Operations', 'Support', 'Governance'] }],
        formFields: [
          { name: 'department', label: 'Department name', required: true, placeholder: 'e.g. Internal Audit' },
          { name: 'lead', label: 'Department lead', required: true, placeholder: 'Full name' },
          { name: 'group', label: 'Group', type: 'select', options: ['Operations', 'Support', 'Governance'] },
          { name: 'headcount', label: 'Headcount', type: 'number' },
          { name: 'payroll', label: 'Monthly payroll (₱)', type: 'number' },
          { name: 'vacancies', label: 'Open positions', type: 'number' },
          { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
        ],
      },
    ),
  }),

  page('Human Resources', '/hr/attendance', 'Attendance', 'Daily time records, tardiness and overtime monitoring for all staff across branches.', {
    kpis: [
      kpi('Present today', '7 of 10', 'Dec 19, 2026', 'Time records posted', 'positive'),
      kpi('Late arrivals', '2', 'Tolerance 15 min', 'Arnel P. Bautista, Kevin A. Mercado', 'warning', 'flat'),
      kpi('On leave', '1', 'Approved vacation', 'Grace L. Aquino', 'warning', 'flat'),
      kpi('Overtime hours', '4.35', 'For payroll add-on', 'Four employees with OT', 'default'),
    ],
    table: table(
      [col.id('Log ID'), col.member('name', 'Employee'), col.text('position', 'Position'), col.text('branch', 'Branch'), col.text('timeIn', 'Time in'), col.text('timeOut', 'Time out'), col.number('hours', 'Hours'), col.number('overtime', 'Overtime'), col.status()],
      ATTENDANCE_ROWS,
      {
        addLabel: 'Log Attendance',
        filters: [branchFilter(), statusFilter('Present', 'Late', 'On Leave')],
        searchKeys: ['id', 'name', 'position', 'branch'],
        formFields: [
          { name: 'name', label: 'Employee', type: 'select', options: EMPLOYEE_NAMES, required: true },
          { name: 'date', label: 'Date', type: 'date', required: true },
          { name: 'timeIn', label: 'Time in', placeholder: 'e.g. 8:00 AM' },
          { name: 'timeOut', label: 'Time out', placeholder: 'e.g. 5:00 PM' },
          { name: 'hours', label: 'Hours rendered', type: 'number' },
          { name: 'overtime', label: 'Overtime hours', type: 'number' },
          { name: 'status', label: 'Status', type: 'select', options: ['Present', 'Late', 'On Leave'] },
          { name: 'remarks', label: 'Remarks', type: 'textarea' },
        ],
      },
    ),
  }),

  page('Human Resources', '/hr/leave', 'Leave Management', 'File, review and track vacation, sick, emergency and special leave requests with credit balances.', {
    kpis: [
      kpi('Pending requests', '4', '3 pending · 1 for approval', 'Awaiting decision', 'warning'),
      kpi('Approved this month', '4', 'December 2026', 'Recorded leaves', 'positive', 'up'),
      kpi('On leave today', '1', 'Grace L. Aquino', 'Vacation until Dec 19', 'warning'),
      kpi('Leave credits used', '86 days', 'Year to date 2026', 'All leave types', 'default'),
      kpi('Average days per request', '2.1', '8 sample requests', 'December 2026', 'default'),
    ],
    table: table(
      [col.id('Request no.'), col.member('name', 'Employee'), col.text('department', 'Department'), col.text('type', 'Leave type'), col.date('from', 'From'), col.date('to', 'To'), col.number('days', 'Days'), col.text('reason', 'Reason'), col.text('approver', 'Approver'), col.status()],
      LEAVE_ROWS,
      {
        addLabel: 'File Leave Request',
        filters: [statusFilter('Approved', 'Pending', 'For Approval'), { key: 'type', label: 'Leave type', options: ['Vacation Leave', 'Sick Leave', 'Emergency Leave'] }],
        searchKeys: ['id', 'name', 'department', 'type', 'reason'],
        formFields: [
          { name: 'name', label: 'Employee', type: 'select', options: EMPLOYEE_NAMES, required: true },
          { name: 'type', label: 'Leave type', type: 'select', options: ['Vacation Leave', 'Sick Leave', 'Emergency Leave'], required: true },
          { name: 'from', label: 'Start date', type: 'date', required: true },
          { name: 'to', label: 'End date', type: 'date', required: true },
          { name: 'days', label: 'Number of days', type: 'number' },
          { name: 'reason', label: 'Reason', type: 'textarea' },
          { name: 'approver', label: 'Approver', placeholder: 'Full name' },
          { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'For Approval', 'Approved'] },
        ],
      },
    ),
    panels: [
      {
        title: 'Leave requests',
        subtitle: 'Awaiting action',
        icon: 'clock',
        items: [
          { title: 'Kevin A. Mercado', meta: 'Vacation · Dec 22–23 · 2 days', badge: 'Pending', tone: 'warning' },
          { title: 'Paolo J. Reyes', meta: 'Emergency · Dec 26 · 1 day', badge: 'For approval', tone: 'warning' },
          { title: 'Marlon T. Cabrera', meta: 'Vacation · Dec 29–31 · 3 days', badge: 'Pending', tone: 'warning' },
          { title: 'Marilou S. Fontanilla', meta: 'Vacation · Jan 5–6 · 2 days', badge: 'Pending', tone: 'warning' },
        ],
        footer: 'Requests over 3 days also require the branch manager approval.',
      },
      {
        title: 'Leave credit balances',
        subtitle: 'As of December 2026',
        icon: 'calendar',
        items: [
          { title: 'Vacation leave', meta: '8 of 15 days used', badge: '7 left', tone: 'info' },
          { title: 'Sick leave', meta: '4 of 15 days used', badge: '11 left', tone: 'positive' },
          { title: 'Emergency leave', meta: '2 of 5 days used', badge: '3 left', tone: 'warning' },
          { title: 'Incentive leave', meta: '1 of 5 days used', badge: '4 left', tone: 'neutral' },
        ],
      },
    ],
  }),

  page('Human Resources', '/hr/payroll', 'Payroll', 'Monthly payroll register with statutory deductions, loan amortizations and net pay release.', {
    kpis: [
      kpi('Gross payroll', '₱457,920', '+2.8% vs November', 'Monthly register', 'default', 'up'),
      kpi('Total deductions', '₱76,085', '16.6% of gross', 'Tax, statutory, loans', 'warning'),
      kpi('Net pay', '₱381,835', '83.4% of gross', 'Released December 19', 'positive', 'up'),
      kpi('Employees on payroll', '10', 'Across 3 branches', 'Including 1 on leave', 'default'),
      kpi('Loan amortizations', '₱20,000', 'Deducted this run', 'Four employees', 'default'),
    ],
    charts: [
      {
        type: 'area',
        title: 'Payroll cost trend',
        subtitle: 'Gross payroll and net pay, June to December 2026',
        data: [
          { month: 'Jun', gross: 412_800, net: 344_200 },
          { month: 'Jul', gross: 418_600, net: 349_100 },
          { month: 'Aug', gross: 424_200, net: 353_400 },
          { month: 'Sep', gross: 431_500, net: 359_800 },
          { month: 'Oct', gross: 440_300, net: 366_900 },
          { month: 'Nov', gross: 445_500, net: 371_400 },
          { month: 'Dec', gross: 457_920, net: 381_835 },
        ],
        xKey: 'month',
        series: [{ key: 'gross', label: 'Gross payroll' }, { key: 'net', label: 'Net pay' }],
        currency: true,
        legend: true,
        height: 230,
      },
    ],
    report: {
      title: 'Payroll Register',
      subtitle: 'All employees · Monthly payroll',
      period: 'Period: December 1–31, 2026 · Pay date: December 19, 2026',
      meta: [
        { label: 'Branch', value: 'All branches' },
        { label: 'Employees', value: '10' },
        { label: 'Prepared by', value: 'Grace L. Aquino' },
        { label: 'Approved by', value: 'Rebecca V. Tolentino' },
      ],
      columns: [
        { label: 'Employee' },
        { label: 'Position' },
        { label: 'Gross pay', align: 'right', type: 'money' },
        { label: 'Deductions', align: 'right', type: 'money' },
        { label: 'Net pay', align: 'right', type: 'money' },
      ],
      rows: PAYROLL.map((p) => [p.name, p.position, p.gross, p.sss + p.philhealth + p.pagibig + p.tax + p.loan, p.net]),
      totals: ['TOTAL', '10 employees', PAYROLL_TOTALS.gross, PAYROLL_TOTALS.deductions, PAYROLL_TOTALS.net],
      notes: [
        'Deductions include SSS, PhilHealth, Pag-IBIG, withholding tax and salary loan amortizations.',
        'Net pay is released through the cooperative payroll account on the pay date.',
      ],
      signatures: ['Grace L. Aquino · HR Officer', 'Arnel P. Bautista · Accounting Head', 'Rebecca V. Tolentino · General Manager'],
    },
    table: table(
      [col.id('Employee ID'), col.member('name', 'Employee'), col.text('position', 'Position'), col.money('gross', 'Gross pay'), col.money('sss', 'SSS'), col.money('philhealth', 'PhilHealth'), col.money('pagibig', 'Pag-IBIG'), col.money('tax', 'Withholding tax'), col.money('loan', 'Loan amortization'), col.money('net', 'Net pay'), col.status()],
      PAYROLL_ROWS,
      {
        addLabel: 'Run Payroll',
        filters: [branchFilter(), statusFilter('Paid', 'Approved', 'Pending')],
        searchKeys: ['id', 'name', 'position', 'branch', 'department'],
        exportName: 'payroll-register-december-2026',
        formFields: [
          { name: 'cutoff', label: 'Payroll period', type: 'select', options: ['December 2026', 'November 2026'], required: true },
          { name: 'payDate', label: 'Pay date', type: 'date', required: true },
          { name: 'branch', label: 'Branch', type: 'select', options: BRANCH_OPTIONS },
          { name: 'status', label: 'Status', type: 'select', options: ['Paid', 'Approved', 'Pending'] },
          { name: 'remarks', label: 'Remarks', type: 'textarea' },
        ],
      },
    ),
    panels: [
      {
        title: 'Payroll deadlines',
        subtitle: 'December 2026 run',
        icon: 'calendar',
        items: [
          { title: 'Net pay release', meta: '10 employees · payroll account', badge: 'Today', tone: 'warning' },
          { title: 'SSS contribution remittance', meta: '₱11,205 · R-3 report', badge: 'Dec 20', tone: 'info' },
          { title: 'PhilHealth remittance', meta: '₱8,480 · RF-1 report', badge: 'Dec 22', tone: 'neutral' },
          { title: 'Pag-IBIG remittance', meta: '₱2,000 · MCRF', badge: 'Dec 24', tone: 'neutral' },
          { title: 'BIR 1601-C filing', meta: '₱34,400 withholding tax', badge: 'Jan 10', tone: 'neutral' },
        ],
        footer: 'Deadlines follow the statutory remittance calendar.',
      },
    ],
    actions: ['report', 'print'],
  }),

  page('Human Resources', '/hr/employee-loans', 'Employee Loans', 'Salary, emergency, appliance and educational loans granted to staff with balances and amortizations.', {
    kpis: [
      kpi('Active loans', '5', '₱222,600 outstanding', 'Current portfolio', 'default'),
      kpi('Outstanding balance', '₱222,600', '-8.2% vs November', 'Active accounts only', 'positive', 'down'),
      kpi('Monthly amortization', '₱14,970', 'Deducted via payroll', 'Five active accounts', 'default'),
      kpi('Pending applications', '2', '1 pending · 1 for approval', 'HR committee review', 'warning', 'flat'),
      kpi('Repaid this year', '₱86,400', 'Two fully paid loans', 'Principal and interest', 'positive', 'up'),
    ],
    table: table(
      [col.id('Loan no.'), col.member('name', 'Employee'), col.text('loanType', 'Loan type'), col.text('branch', 'Branch'), col.money('principal', 'Principal'), col.money('balance', 'Balance'), col.money('amortization', 'Amortization'), col.number('term', 'Term (mos.)'), col.date('released', 'Released'), col.status()],
      EMP_LOANS,
      {
        addLabel: 'New Loan Application',
        filters: [branchFilter(), statusFilter('Active', 'Paid', 'Pending', 'For Approval'), { key: 'loanType', label: 'Loan type', options: ['Salary Loan', 'Emergency Loan', 'Appliance Loan', 'Educational Loan'] }],
        searchKeys: ['id', 'name', 'loanType', 'branch'],
        formFields: [
          { name: 'name', label: 'Employee', type: 'select', options: EMPLOYEE_NAMES, required: true },
          { name: 'loanType', label: 'Loan type', type: 'select', options: ['Salary Loan', 'Emergency Loan', 'Appliance Loan', 'Educational Loan'], required: true },
          { name: 'principal', label: 'Principal (₱)', type: 'number', required: true },
          { name: 'term', label: 'Term (months)', type: 'number' },
          { name: 'amortization', label: 'Monthly amortization (₱)', type: 'number' },
          { name: 'released', label: 'Release date', type: 'date' },
          { name: 'purpose', label: 'Purpose', type: 'textarea' },
          { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'For Approval', 'Active'] },
        ],
      },
    ),
  }),

  page('Human Resources', '/hr/payslips', 'Payslips', 'Official payslip documents per employee with earnings, deductions, net pay and signatories.', {
    kpis: [
      kpi('Payslips this run', '10', 'December 2026', 'All employees', 'default'),
      kpi('Total net pay', '₱381,835', 'Credited December 19', 'Payroll account batch', 'positive', 'up'),
      kpi('Withholding tax', '₱34,400', 'Remitted via 1601-C', 'BIR', 'default'),
      kpi('Statutory contributions', '₱21,685', 'SSS · PhilHealth · Pag-IBIG', 'Employee share', 'default'),
      kpi('For release', '4', '2 approved · 2 pending', 'Awaiting signature', 'warning', 'flat'),
    ],
    report: {
      title: 'Employee Payslip',
      subtitle: 'Rebecca V. Tolentino · General Manager · EMP-001',
      period: 'Pay period: December 1–31, 2026 · Pay date: December 19, 2026',
      meta: [
        { label: 'Department', value: 'Executive' },
        { label: 'Branch', value: 'Main Office' },
        { label: 'Employment status', value: 'Regular' },
        { label: 'Payslip no.', value: 'PS-2026-12-101' },
      ],
      columns: [{ label: 'Description' }, { label: 'Amount', align: 'right', type: 'money' }],
      rows: [
        ['Basic salary', 78_000],
        ['Allowances', 6_240],
      ],
      totals: ['Gross pay', 84_240],
      sections: [
        {
          heading: 'Deductions',
          rows: [
            ['SSS contribution', 1_125],
            ['PhilHealth contribution', 1_560],
            ['Pag-IBIG contribution', 200],
            ['Withholding tax', 8_400],
            ['Salary loan amortization', 3_500],
          ],
          total: ['Total deductions', 14_785],
        },
        {
          heading: 'Net pay',
          rows: [['Net pay for the period (gross pay less total deductions)', 69_455]],
        },
      ],
      notes: [
        'Net pay is credited to the employee payroll account on the pay date.',
        'Statutory contributions are remitted to SSS, PhilHealth and Pag-IBIG on the next banking day.',
        'Salary loan amortization is applied to employee loan EL-2026-0031.',
      ],
      signatures: ['Arnel P. Bautista · Accounting Head', 'Grace L. Aquino · HR Officer', 'Rebecca V. Tolentino · General Manager'],
    },
    table: table(
      [col.id('Payslip no.'), col.member('name', 'Employee'), col.text('department', 'Department'), col.text('period', 'Period'), col.money('gross', 'Gross pay'), col.money('deductions', 'Deductions'), col.money('net', 'Net pay'), col.date('released', 'Released'), col.status()],
      PAYSLIP_ROWS,
      {
        addLabel: 'Generate Payslips',
        filters: [statusFilter('Paid', 'Approved', 'Pending'), { key: 'period', label: 'Period', options: ['December 2026', 'November 2026'] }],
        searchKeys: ['id', 'name', 'department', 'period'],
        exportName: 'payslips-december-2026',
        formFields: [
          { name: 'name', label: 'Employee', type: 'select', options: EMPLOYEE_NAMES, required: true },
          { name: 'period', label: 'Period', type: 'select', options: ['December 2026', 'November 2026'], required: true },
          { name: 'payDate', label: 'Pay date', type: 'date', required: true },
          { name: 'status', label: 'Status', type: 'select', options: ['Paid', 'Approved', 'Pending'] },
          { name: 'remarks', label: 'Remarks', type: 'textarea' },
        ],
      },
    ),
    actions: ['report', 'print'],
  }),

  page('Human Resources', '/hr/reports', 'HR Reports', 'Statutory remittances and management reports for BIR, SSS, PhilHealth, Pag-IBIG and DOLE.', {
    kpis: [
      kpi('Statutory reports', '8', 'November and December cycles', 'Four agencies', 'default'),
      kpi('Filed on time', '4', '100% on-time', 'November cycle', 'positive', 'up'),
      kpi('Open submissions', '4', 'Due January 10–15, 2027', 'December cycle', 'warning', 'flat'),
      kpi('November remittances', '₱53,960', 'BIR, SSS, PhilHealth, Pag-IBIG', 'Employer and employee share', 'default'),
      kpi('Compliance rate', '96.5%', 'Target 100%', 'Trailing 12 months', 'positive', 'up'),
    ],
    charts: [
      {
        type: 'line',
        title: 'Headcount trend',
        subtitle: 'Sample staff roster, January to December 2026',
        data: [
          { month: 'Jan', headcount: 7 },
          { month: 'Feb', headcount: 7 },
          { month: 'Mar', headcount: 8 },
          { month: 'Apr', headcount: 8 },
          { month: 'May', headcount: 8 },
          { month: 'Jun', headcount: 9 },
          { month: 'Jul', headcount: 9 },
          { month: 'Aug', headcount: 9 },
          { month: 'Sep', headcount: 10 },
          { month: 'Oct', headcount: 10 },
          { month: 'Nov', headcount: 10 },
          { month: 'Dec', headcount: 10 },
        ],
        xKey: 'month',
        series: [{ key: 'headcount', label: 'Headcount' }],
        height: 230,
      },
    ],
    table: table(
      [col.id('Submission ID'), col.text('agency', 'Agency'), col.text('report', 'Report'), col.text('period', 'Period'), col.money('amount', 'Amount'), col.date('due', 'Due date'), col.date('filed', 'Filed date'), col.status()],
      HR_REPORT_ROWS,
      {
        addLabel: 'New Submission',
        filters: [statusFilter('Approved', 'Pending', 'For Approval'), { key: 'agency', label: 'Agency', options: ['BIR', 'SSS', 'PhilHealth', 'Pag-IBIG'] }],
        searchKeys: ['id', 'agency', 'report', 'period'],
        exportName: 'hr-statutory-reports',
        formFields: [
          { name: 'agency', label: 'Agency', type: 'select', options: ['BIR', 'SSS', 'PhilHealth', 'Pag-IBIG'], required: true },
          { name: 'report', label: 'Report name', required: true, placeholder: 'e.g. 1601-C · Withholding tax' },
          { name: 'period', label: 'Period covered', required: true, placeholder: 'e.g. December 2026' },
          { name: 'amount', label: 'Amount (₱)', type: 'number' },
          { name: 'due', label: 'Due date', type: 'date' },
          { name: 'filed', label: 'Filed date', type: 'date' },
          { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'For Approval', 'Approved'] },
          { name: 'remarks', label: 'Remarks', type: 'textarea' },
        ],
      },
    ),
  }),
]
