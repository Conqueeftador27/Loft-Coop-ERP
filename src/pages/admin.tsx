import type { PageConfig } from '../components/ModulePage'
import { BRANCHES, DEMO_ROLES, EMPLOYEES } from '../data/demo'
import { branchFilter, col, kpi, page, statusFilter, table } from './helpers'

/* ------------------------------ User accounts ----------------------------- */

const USER_DETAILS: Record<string, { email: string; branch: string; lastLogin: string; status: string }> = {
  'super-admin': { email: 'rebecca.tolentino@loftcoop.demo', branch: 'Main Office', lastLogin: '2025-12-05 08:42', status: 'Active' },
  gm: { email: 'r.tolentino.gm@loftcoop.demo', branch: 'Main Office', lastLogin: '2025-12-05 07:58', status: 'Active' },
  accounting: { email: 'arnel.bautista@loftcoop.demo', branch: 'Main Office', lastLogin: '2025-12-05 08:05', status: 'Active' },
  'loan-officer': { email: 'jocelyn.fernandez@loftcoop.demo', branch: 'Main Office', lastLogin: '2025-12-04 17:21', status: 'Active' },
  cashier: { email: 'marlon.cabrera@loftcoop.demo', branch: 'Main Office', lastLogin: '2025-12-05 07:30', status: 'Active' },
  membership: { email: 'kevin.mercado@loftcoop.demo', branch: 'Main Office', lastLogin: 'Invite sent · Dec 1', status: 'Pending' },
  inventory: { email: 'sheila.ramos@loftcoop.demo', branch: 'Main Office', lastLogin: '2025-12-04 16:44', status: 'Active' },
  board: { email: 'alfonso.valdez@loftcoop.demo', branch: 'Main Office', lastLogin: '2025-12-03 10:12', status: 'Active' },
  member: { email: 'mel.delacruz@gmail.com', branch: 'Main Office', lastLogin: '2025-11-28 19:03', status: 'Suspended' },
}

const ROLE_OPTIONS = DEMO_ROLES.map((r) => r.name)

const USER_ROWS = DEMO_ROLES.map((r) => {
  const d = USER_DETAILS[r.id] ?? { email: `${r.id}@loftcoop.demo`, branch: 'Main Office', lastLogin: 'Never signed in', status: 'Pending' }
  return { id: r.id, person: r.person, email: d.email, role: r.name, branch: d.branch, lastLogin: d.lastLogin, status: d.status }
})

const USER_TABLE = table(
  [col.id('Account ID'), col.member('person', 'User'), col.text('email', 'Email'), col.text('role', 'Role'), col.text('branch', 'Branch'), col.text('lastLogin', 'Last login'), col.status()],
  USER_ROWS,
  {
    addLabel: 'Invite User',
    filters: [statusFilter('Active', 'Pending', 'Suspended'), { key: 'role', label: 'Role', options: ROLE_OPTIONS }],
    searchKeys: ['id', 'person', 'email', 'role', 'branch'],
    exportName: 'user-accounts',
    formFields: [
      { name: 'person', label: 'Full name', required: true, placeholder: 'Last name, First name M.' },
      { name: 'email', label: 'Email address', type: 'email', required: true, placeholder: 'name@loftcoop.demo' },
      { name: 'role', label: 'Role', type: 'select', options: ROLE_OPTIONS, required: true },
      { name: 'branch', label: 'Branch', type: 'select', options: ['Main Office', 'Branch 2 – Bauang', 'Branch 3 – Agoo'], required: true },
      { name: 'status', label: 'Account status', type: 'select', options: ['Active', 'Pending', 'Suspended'] },
      { name: 'mfa', label: 'Multi-factor authentication', type: 'checkbox', placeholder: 'Require MFA at first login' },
    ],
  },
)

/* ----------------------------- Branch management --------------------------- */

const BRANCH_ROWS = BRANCHES.map((b) => ({
  id: b.code,
  branch: b.code === 'MAIN' ? 'Main Office' : `${b.name} – ${b.city}`,
  city: b.city,
  manager: b.manager,
  members: b.members,
  savings: b.savings,
  loans: b.loans,
  status: 'Active',
}))

const BRANCH_ACTIVITY = [
  { id: 'BA-0096', date: '2025-12-05', branch: 'Main Office', activity: 'Cash transfer to Branch 2 – Bauang', officer: 'Marlon T. Cabrera', amount: 500_000, status: 'Posted' },
  { id: 'BA-0095', date: '2025-12-05', branch: 'Branch 2 – Bauang', activity: 'Daily cash count variance resolved', officer: 'Dennis M. Olario', amount: 120, status: 'Completed' },
  { id: 'BA-0094', date: '2025-12-04', branch: 'Branch 3 – Agoo', activity: 'Vault replenishment from Main Office', officer: 'Marilou S. Fontanilla', amount: 350_000, status: 'Posted' },
  { id: 'BA-0093', date: '2025-12-04', branch: 'Main Office', activity: 'ATM cassette reload · 2 machines', officer: 'Marlon T. Cabrera', amount: 1_200_000, status: 'Posted' },
  { id: 'BA-0092', date: '2025-12-03', branch: 'Branch 2 – Bauang', activity: 'End-of-day remittance to head office', officer: 'Dennis M. Olario', amount: 286_400, status: 'Posted' },
  { id: 'BA-0091', date: '2025-12-03', branch: 'Branch 3 – Agoo', activity: 'Cash count discrepancy investigation', officer: 'Marilou S. Fontanilla', amount: 2_500, status: 'Pending' },
  { id: 'BA-0090', date: '2025-12-02', branch: 'Branch 3 – Agoo', activity: 'Failed batch posting · retried', officer: 'Marilou S. Fontanilla', amount: 18_200, status: 'Failed' },
]

/* ---------------------------- Department management ------------------------ */

const DEPT_HEADCOUNT = EMPLOYEES.reduce<Record<string, number>>((acc, e) => {
  acc[e.department] = (acc[e.department] ?? 0) + 1
  return acc
}, {})

const DEPARTMENT_ROWS = [
  { id: 'DEP-EXEC', department: 'Executive', head: 'Rebecca V. Tolentino', branch: 'Main Office', type: 'Governance', employees: DEPT_HEADCOUNT['Executive'] ?? 0, status: 'Active' },
  { id: 'DEP-ACC', department: 'Accounting', head: 'Arnel P. Bautista', branch: 'Main Office', type: 'Finance', employees: DEPT_HEADCOUNT['Accounting'] ?? 0, status: 'Active' },
  { id: 'DEP-LOAN', department: 'Loans', head: 'Jocelyn R. Fernandez', branch: 'Main Office', type: 'Operations', employees: DEPT_HEADCOUNT['Loans'] ?? 0, status: 'Active' },
  { id: 'DEP-TRS', department: 'Treasury', head: 'Marlon T. Cabrera', branch: 'Main Office', type: 'Finance', employees: DEPT_HEADCOUNT['Treasury'] ?? 0, status: 'Active' },
  { id: 'DEP-OPS', department: 'Operations', head: 'Dennis M. Olario', branch: 'Branch 2 – Bauang', type: 'Operations', employees: DEPT_HEADCOUNT['Operations'] ?? 0, status: 'Active' },
  { id: 'DEP-MEM', department: 'Membership', head: 'Kevin A. Mercado', branch: 'Main Office', type: 'Operations', employees: DEPT_HEADCOUNT['Membership'] ?? 0, status: 'Active' },
  { id: 'DEP-WHS', department: 'Warehouse', head: 'Sheila M. Ramos', branch: 'Main Office', type: 'Support', employees: DEPT_HEADCOUNT['Warehouse'] ?? 0, status: 'Active' },
  { id: 'DEP-COL', department: 'Collections', head: 'Paolo J. Reyes', branch: 'Branch 2 – Bauang', type: 'Operations', employees: DEPT_HEADCOUNT['Collections'] ?? 0, status: 'Active' },
  { id: 'DEP-HR', department: 'Human Resources', head: 'Grace L. Aquino', branch: 'Main Office', type: 'Support', employees: DEPT_HEADCOUNT['Human Resources'] ?? 0, status: 'Pending' },
]

/* ----------------------------- Approval workflows -------------------------- */

const WORKFLOW_ROWS = [
  { id: 'WF-LOAN', workflow: 'Loan Approval', steps: '5 steps', approvers: 'Loan Officer → Credit Committee → General Manager', trigger: 'Loans above ₱50,000', pending: 2, status: 'Active' },
  { id: 'WF-WD', workflow: 'Withdrawal', steps: '2 steps', approvers: 'Cashier → Accounting Head', trigger: 'Withdrawals above ₱20,000', pending: 1, status: 'Active' },
  { id: 'WF-PO', workflow: 'Purchase Order', steps: '3 steps', approvers: 'Inventory Officer → Accounting → General Manager', trigger: 'Purchase orders above ₱25,000', pending: 1, status: 'Active' },
  { id: 'WF-SR', workflow: 'Share Redemption', steps: '4 steps', approvers: 'Membership Officer → Accounting → Board → General Manager', trigger: 'All redemption requests', pending: 1, status: 'For Approval' },
  { id: 'WF-MEM', workflow: 'Membership Application', steps: '3 steps', approvers: 'Membership Officer → Membership Committee → General Manager', trigger: 'New membership applications', pending: 0, status: 'Active' },
  { id: 'WF-LR', workflow: 'Loan Restructuring', steps: '4 steps', approvers: 'Loan Officer → Credit Committee → Legal → General Manager', trigger: 'Restructuring requests', pending: 0, status: 'Suspended' },
]

/* -------------------------------- System settings -------------------------- */

const SETTING_COLUMNS = [col.id('Key'), col.text('setting', 'Setting'), col.text('value', 'Current value'), col.text('defaultValue', 'Default'), col.date('updated', 'Last updated'), col.status()]

const SETTING_FIELDS = [
  { name: 'id', label: 'Setting key', required: true, placeholder: 'e.g. security.password.min' },
  { name: 'setting', label: 'Setting name', required: true },
  { name: 'value', label: 'Current value', required: true },
  { name: 'defaultValue', label: 'Default value' },
  { name: 'status', label: 'Status', type: 'select' as const, options: ['Active', 'Pending', 'Suspended'] },
  { name: 'notes', label: 'Notes', type: 'textarea' as const },
]

const GENERAL_SETTINGS = [
  { id: 'ORG-01', setting: 'Cooperative name', value: 'LOFT COMMUNITY MULTI-PURPOSE COOPERATIVE', defaultValue: 'LOFT COMMUNITY MULTI-PURPOSE COOPERATIVE', updated: '2025-06-12', status: 'Active' },
  { id: 'ORG-02', setting: 'Short name', value: 'Loft Community MPC', defaultValue: 'Loft MPC', updated: '2025-06-12', status: 'Active' },
  { id: 'ORG-03', setting: 'Time zone', value: 'Asia/Manila (UTC+8)', defaultValue: 'Asia/Manila (UTC+8)', updated: '2025-01-05', status: 'Active' },
  { id: 'ORG-04', setting: 'Currency', value: 'PHP (₱)', defaultValue: 'PHP (₱)', updated: '2025-01-05', status: 'Active' },
  { id: 'ORG-05', setting: 'Fiscal year', value: 'Calendar Year', defaultValue: 'Calendar Year', updated: '2025-01-05', status: 'Active' },
  { id: 'ORG-06', setting: 'Session timeout', value: '30 minutes', defaultValue: '20 minutes', updated: '2025-11-20', status: 'Pending' },
  { id: 'ORG-07', setting: 'Document retention', value: '10 years', defaultValue: '7 years', updated: '2025-09-30', status: 'Active' },
  { id: 'ORG-08', setting: 'Default branch', value: 'Main Office', defaultValue: 'Main Office', updated: '2025-10-14', status: 'Active' },
]

const SECURITY_SETTINGS = [
  { id: 'SEC-01', setting: 'Minimum password length', value: '12 characters', defaultValue: '8 characters', updated: '2025-08-19', status: 'Active' },
  { id: 'SEC-02', setting: 'Password expiry', value: '90 days', defaultValue: 'Never', updated: '2025-08-19', status: 'Active' },
  { id: 'SEC-03', setting: 'MFA for administrators', value: 'Required', defaultValue: 'Optional', updated: '2025-08-19', status: 'Active' },
  { id: 'SEC-04', setting: 'Maximum login attempts', value: '5', defaultValue: '3', updated: '2025-08-19', status: 'Active' },
  { id: 'SEC-05', setting: 'Idle session lock', value: '15 minutes', defaultValue: '30 minutes', updated: '2025-11-20', status: 'Pending' },
  { id: 'SEC-06', setting: 'IP allowlist', value: 'Main Office + VPN', defaultValue: 'Disabled', updated: '2025-10-02', status: 'Active' },
  { id: 'SEC-07', setting: 'Audit log retention', value: '7 years', defaultValue: '5 years', updated: '2025-09-30', status: 'Active' },
]

const FINANCIAL_SETTINGS = [
  { id: 'FIN-01', setting: 'Default loan interest', value: '12% per annum', defaultValue: '10% per annum', updated: '2025-07-01', status: 'Active' },
  { id: 'FIN-02', setting: 'Savings interest', value: '2.5% per annum', defaultValue: '2.0% per annum', updated: '2025-07-01', status: 'Active' },
  { id: 'FIN-03', setting: 'Time deposit interest', value: '6.5% per annum', defaultValue: '6.0% per annum', updated: '2025-07-01', status: 'Active' },
  { id: 'FIN-04', setting: 'Past-due penalty', value: '2% per month', defaultValue: '1% per month', updated: '2025-07-01', status: 'Active' },
  { id: 'FIN-05', setting: 'Minimum share subscription', value: '₱10,000', defaultValue: '₱5,000', updated: '2025-07-01', status: 'Active' },
  { id: 'FIN-06', setting: 'Dividend rate (2025)', value: '5.2%', defaultValue: '5.0%', updated: '2025-11-26', status: 'Pending' },
  { id: 'FIN-07', setting: 'Rounding mode', value: 'Half-up · 2 decimals', defaultValue: 'Half-up · 2 decimals', updated: '2025-01-05', status: 'Active' },
]

/* ----------------------------- Notification settings ----------------------- */

const NOTIFICATION_ROWS = [
  { id: 'NR-001', event: 'Loan approval notice', channel: 'Email', recipients: 'Member + co-maker', template: 'loan_approved_v3', lastSent: '2025-12-05 14:32', status: 'Active' },
  { id: 'NR-002', event: 'Payment reminder', channel: 'SMS', recipients: 'Borrowers due in 3 days', template: 'due_reminder_sms', lastSent: '2025-12-05 07:00', status: 'Active' },
  { id: 'NR-003', event: 'Withdrawal OTP', channel: 'SMS', recipients: 'Requesting member', template: 'otp_withdrawal', lastSent: '2025-12-05 13:58', status: 'Active' },
  { id: 'NR-004', event: 'Dividend posting notice', channel: 'Email', recipients: 'All members with email', template: 'dividend_2025', lastSent: '2025-11-26 09:15', status: 'Active' },
  { id: 'NR-005', event: 'Approval request', channel: 'In-app', recipients: 'Next approver', template: 'approval_pending', lastSent: '2025-12-05 15:02', status: 'Active' },
  { id: 'NR-006', event: 'Branch announcement', channel: 'Email', recipients: 'Branch staff', template: 'announcement_generic', lastSent: '2025-11-30 16:40', status: 'Suspended' },
  { id: 'NR-007', event: 'Failed login alert', channel: 'Email', recipients: 'Account owner', template: 'login_alert', lastSent: '2025-12-04 22:11', status: 'Active' },
  { id: 'NR-008', event: 'Month-end statement', channel: 'Email', recipients: 'Members with email', template: 'soa_monthly', lastSent: '2025-11-30 23:00', status: 'Pending' },
  { id: 'NR-009', event: 'Board meeting reminder', channel: 'Push', recipients: 'Board members', template: 'meeting_reminder', lastSent: '2025-11-28 08:00', status: 'Active' },
]

/* ---------------------------------- Audit logs ----------------------------- */

const AUDIT_ROWS = [
  { id: 'AL-90412', timestamp: '2025-12-05 14:32:08', actor: 'Rebecca V. Tolentino', action: 'Approved loan LN-2025-0462', module: 'Loans', ip: '192.168.10.24', result: 'Approved' },
  { id: 'AL-90411', timestamp: '2025-12-05 14:18:44', actor: 'Marlon T. Cabrera', action: 'Posted savings withdrawal WD-2025-0311', module: 'Savings', ip: '192.168.10.31', result: 'Completed' },
  { id: 'AL-90410', timestamp: '2025-12-05 13:55:02', actor: 'Arnel P. Bautista', action: 'Generated trial balance report', module: 'Accounting', ip: '192.168.10.18', result: 'Completed' },
  { id: 'AL-90409', timestamp: '2025-12-05 13:21:37', actor: 'Kevin A. Mercado', action: 'Updated member record M-2024-0912', module: 'Membership', ip: '192.168.10.27', result: 'Completed' },
  { id: 'AL-90408', timestamp: '2025-12-05 12:04:19', actor: 'Sheila M. Ramos', action: 'Adjusted inventory count PRD-1007', module: 'Inventory', ip: '192.168.10.22', result: 'Completed' },
  { id: 'AL-90407', timestamp: '2025-12-05 11:47:55', actor: 'Jocelyn R. Fernandez', action: 'Failed login · 3rd attempt', module: 'Security', ip: '203.177.42.88', result: 'Failed' },
  { id: 'AL-90406', timestamp: '2025-12-05 11:02:13', actor: 'System Scheduler', action: 'Nightly backup completed', module: 'Backup', ip: '127.0.0.1', result: 'Completed' },
  { id: 'AL-90405', timestamp: '2025-12-05 10:36:40', actor: 'Dennis M. Olario', action: 'Branch cash transfer approved', module: 'Treasury', ip: '192.168.20.14', result: 'Approved' },
  { id: 'AL-90404', timestamp: '2025-12-05 09:58:26', actor: 'Grace L. Aquino', action: 'Updated leave credits EMP-010', module: 'HR', ip: '192.168.10.35', result: 'Completed' },
  { id: 'AL-90403', timestamp: '2025-12-05 09:12:51', actor: 'Unknown account', action: 'Blocked IP 45.132.8.19 after 5 failed attempts', module: 'Security', ip: '45.132.8.19', result: 'Failed' },
]

/* --------------------------------- Backup & restore ------------------------ */

const BACKUP_ROWS = [
  { id: 'BK-2025-1205-02', label: 'Nightly full backup', date: '2025-12-05', type: 'Full', size: '1.84 GB', location: 'On-site NAS', duration: '6m 12s', status: 'Completed' },
  { id: 'BK-2025-1205-01', label: 'Incremental backup', date: '2025-12-05', type: 'Incremental', size: '220 MB', location: 'On-site NAS', duration: '1m 08s', status: 'Completed' },
  { id: 'BK-2025-1204-02', label: 'Nightly full backup', date: '2025-12-04', type: 'Full', size: '1.81 GB', location: 'Offsite S3', duration: '6m 44s', status: 'Completed' },
  { id: 'BK-2025-1204-01', label: 'Incremental backup', date: '2025-12-04', type: 'Incremental', size: '198 MB', location: 'On-site NAS', duration: '58s', status: 'Completed' },
  { id: 'BK-2025-1203-02', label: 'Nightly full backup', date: '2025-12-03', type: 'Full', size: '1.80 GB', location: 'Offsite S3', duration: '7m 02s', status: 'Completed' },
  { id: 'BK-2025-1203-01', label: 'Pre-update snapshot', date: '2025-12-03', type: 'Manual', size: '1.79 GB', location: 'On-site NAS', duration: '5m 49s', status: 'Completed' },
  { id: 'BK-2025-1202-02', label: 'Nightly full backup', date: '2025-12-02', type: 'Full', size: '1.78 GB', location: 'On-site NAS', duration: '12m 31s', status: 'Failed' },
]

/* -------------------------------- Demo configuration ----------------------- */

const DEMO_ROWS = [
  { id: 'DEMO-01', group: 'Identity', control: 'Demo role', value: 'Super Administrator', options: 'Super Administrator · General Manager · Accounting Officer · Loan Officer · Cashier · Membership Officer · Inventory Officer · Board Member · Cooperative Member', effect: 'Identity used for permissions and approvals', status: 'Active' },
  { id: 'DEMO-02', group: 'Identity', control: 'Default branch', value: 'Main Office', options: 'Main Office · Branch 2 – Bauang · Branch 3 – Agoo', effect: 'Pre-selected branch in forms and filters', status: 'Active' },
  { id: 'DEMO-03', group: 'Data', control: 'Seeded modules', value: '8 of 8', options: 'Dashboards · Membership · Shares · Savings · Loans · Accounting · Inventory · Admin', effect: 'Modules populated with sample records', status: 'Active' },
  { id: 'DEMO-04', group: 'Data', control: 'Demo dataset', value: 'Loft MPC · Dec 2025', options: 'Dec 2025 · Nov 2025', effect: 'Base figures shared across every screen', status: 'Active' },
  { id: 'DEMO-05', group: 'Environment', control: 'Payment gateway', value: 'Simulated', options: 'Simulated · Disabled', effect: 'No real money moves in the demo', status: 'Active' },
  { id: 'DEMO-06', group: 'Environment', control: 'SMS & email delivery', value: 'Simulated', options: 'Simulated · Disabled', effect: 'Messages are never actually sent', status: 'Active' },
  { id: 'DEMO-07', group: 'Data', control: 'Reset demo data', value: 'Manual action', options: 'Confirm in chat · Cancel', effect: 'Restores all seeded records to their initial values', status: 'Pending' },
  { id: 'DEMO-08', group: 'Environment', control: 'Demo access expiry', value: '2026-06-30', options: '2026-06-30 · 2026-12-31', effect: 'Sessions end after this date', status: 'Active' },
]

/* ---------------------------------- Pages ---------------------------------- */

export const ADMIN_PAGES: PageConfig[] = [
  page('System Administration', '/admin/users', 'User Accounts', 'Staff and member accounts that can sign in to the ERP, with role assignments, branch posting and access status.', {
    kpis: [
      kpi('User accounts', '9', 'Staff and member logins', 'Across 9 demo roles', 'default'),
      kpi('Active users', '7', '77.8% of accounts', 'Can sign in today', 'positive', 'up'),
      kpi('Pending activation', '1', 'Invite sent Dec 1', 'Awaiting first login', 'warning', 'flat'),
      kpi('Suspended', '1', 'Member portal account', 'Access revoked', 'danger', 'down'),
      kpi('MFA coverage', '8 of 9', '88.9%', 'Policy target 100%', 'warning', 'up'),
    ],
    table: USER_TABLE,
  }),

  page('System Administration', '/admin/branches', 'Branch Management', 'The cooperative’s operating offices with their managers, membership counts, deposit balances and loan portfolios.', {
    kpis: [
      kpi('Branches', '3', '1 main · 2 satellite', 'Operating offices', 'default'),
      kpi('Members served', '2,500', '+18 this month', 'Sum of branch membership', 'positive', 'up'),
      kpi('Savings deposits', '₱18.50M', 'Across 3 branches', 'Member deposits', 'positive', 'up'),
      kpi('Loan portfolio', '₱42.00M', '98.4% current', 'Outstanding loans', 'default', 'up'),
    ],
    tabs: [
      {
        label: 'Branches',
        table: table(
          [col.id('Code'), col.text('branch', 'Branch'), col.text('city', 'City'), col.text('manager', 'Branch manager'), col.number('members', 'Members'), col.money('savings', 'Savings'), col.money('loans', 'Loans'), col.status()],
          BRANCH_ROWS,
          {
            addLabel: 'Add Branch',
            filters: [statusFilter('Active', 'Pending', 'Suspended')],
            searchKeys: ['id', 'branch', 'city', 'manager'],
            exportName: 'branches',
            formFields: [
              { name: 'branch', label: 'Branch name', required: true, placeholder: 'e.g. Branch 4 – San Juan' },
              { name: 'city', label: 'City / municipality', required: true },
              { name: 'manager', label: 'Branch manager', required: true },
              { name: 'contact', label: 'Contact number', type: 'tel', placeholder: '(072) 000-0000' },
              { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Pending', 'Suspended'] },
              { name: 'address', label: 'Complete address', type: 'textarea' },
            ],
          },
        ),
      },
      {
        label: 'Branch Activity',
        table: table(
          [col.id('Activity ID'), col.date('date', 'Date'), col.text('branch', 'Branch'), col.text('activity', 'Activity'), col.text('officer', 'Officer'), col.money('amount', 'Amount'), col.status()],
          BRANCH_ACTIVITY,
          {
            filters: [branchFilter(), statusFilter('Posted', 'Completed', 'Pending', 'Failed')],
            exportName: 'branch-activity',
            readOnly: true,
            hideAdd: true,
          },
        ),
      },
    ],
  }),

  page('System Administration', '/admin/departments', 'Department Management', 'Organizational units, their heads and headcount, used to route approvals, payroll and access scope.', {
    kpis: [
      kpi('Departments', '9', 'Across 3 branches', 'Defined organizational units', 'default'),
      kpi('Employees assigned', '10', 'HR master list', 'Regular · probationary · on leave', 'default'),
      kpi('Vacant positions', '3', 'Posted internally', 'Open headcount', 'warning'),
      kpi('Heads on leave', '1', 'HR officer', 'Coverage required', 'warning'),
    ],
    table: table(
      [col.id('Code'), col.text('department', 'Department'), col.text('head', 'Department head'), col.text('branch', 'Branch'), col.text('type', 'Type'), col.number('employees', 'Employees'), col.status()],
      DEPARTMENT_ROWS,
      {
        addLabel: 'Add Department',
        filters: [statusFilter('Active', 'Pending'), { key: 'type', label: 'Type', options: ['Operations', 'Finance', 'Support', 'Governance'] }],
        searchKeys: ['id', 'department', 'head', 'branch', 'type'],
        exportName: 'departments',
        formFields: [
          { name: 'department', label: 'Department name', required: true },
          { name: 'head', label: 'Department head', required: true },
          { name: 'branch', label: 'Primary branch', type: 'select', options: ['Main Office', 'Branch 2 – Bauang', 'Branch 3 – Agoo'], required: true },
          { name: 'type', label: 'Function type', type: 'select', options: ['Operations', 'Finance', 'Support', 'Governance'] },
          { name: 'employees', label: 'Employee count', type: 'number' },
          { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Pending', 'Suspended'] },
          { name: 'description', label: 'Description', type: 'textarea' },
        ],
      },
    ),
  }),

  page('System Administration', '/admin/workflows', 'Approval Workflows', 'Approval chains for loans, withdrawals, purchase orders and share redemption, with their steps, approvers and status.', {
    kpis: [
      kpi('Workflow definitions', '6', '4 active', 'Approval chains', 'default'),
      kpi('Pending approvals', '5', '2 high priority', 'Across workflows', 'warning'),
      kpi('Average cycle time', '1.8 days', '-0.4 days vs Oct', 'Target ≤ 3 days', 'positive', 'up'),
      kpi('Approval rate', '92.4%', 'Last 30 days', 'Approved vs submitted', 'positive', 'up'),
    ],
    table: table(
      [col.id('Code'), col.text('workflow', 'Workflow'), col.text('steps', 'Steps'), col.text('approvers', 'Approvers'), col.text('trigger', 'Trigger condition'), col.number('pending', 'Pending'), col.status()],
      WORKFLOW_ROWS,
      {
        addLabel: 'New Workflow',
        filters: [statusFilter('Active', 'For Approval', 'Suspended')],
        searchKeys: ['id', 'workflow', 'approvers', 'trigger'],
        exportName: 'approval-workflows',
        formFields: [
          { name: 'workflow', label: 'Workflow name', required: true, placeholder: 'e.g. Time Deposit Withdrawal' },
          { name: 'trigger', label: 'Trigger condition', required: true, placeholder: 'e.g. Amount above ₱10,000' },
          { name: 'steps', label: 'Number of steps', type: 'number' },
          { name: 'approvers', label: 'Approvers (in order)', required: true, placeholder: 'Step 1 → Step 2 → …' },
          { name: 'escalationDays', label: 'Escalation after (days)', type: 'number' },
          { name: 'status', label: 'Status', type: 'select', options: ['Active', 'For Approval', 'Suspended'] },
          { name: 'description', label: 'Description', type: 'textarea' },
        ],
      },
    ),
  }),

  page('System Administration', '/admin/settings', 'System Settings', 'Core configuration for the ERP: organization defaults, security policy and financial parameters.', {
    kpis: [
      kpi('Configuration items', '86', '12 changed this quarter', 'System parameters', 'default'),
      kpi('Pending changes', '4', 'Awaiting GM approval', 'Draft settings', 'warning'),
      kpi('Last review', 'Nov 30, 2025', 'Quarterly policy check', 'Next due Feb 2026', 'positive'),
      kpi('System version', 'v2.4.1', 'Released Nov 2025', 'LOFT ERP', 'default'),
    ],
    tabs: [
      {
        label: 'General',
        table: table(SETTING_COLUMNS, GENERAL_SETTINGS, {
          addLabel: 'New Setting',
          filters: [statusFilter('Active', 'Pending')],
          exportName: 'settings-general',
          formFields: SETTING_FIELDS,
        }),
      },
      {
        label: 'Security',
        table: table(SETTING_COLUMNS, SECURITY_SETTINGS, {
          addLabel: 'Add Security Rule',
          filters: [statusFilter('Active', 'Pending')],
          exportName: 'settings-security',
          formFields: SETTING_FIELDS,
        }),
      },
      {
        label: 'Financial',
        table: table(SETTING_COLUMNS, FINANCIAL_SETTINGS, {
          addLabel: 'Add Financial Parameter',
          filters: [statusFilter('Active', 'Pending')],
          exportName: 'settings-financial',
          formFields: SETTING_FIELDS,
        }),
      },
    ],
    panels: [
      {
        title: 'System health',
        subtitle: 'Live service checks',
        icon: 'check',
        items: [
          { title: 'API services', meta: 'Response 142 ms', badge: 'Operational', tone: 'positive' },
          { title: 'Database', meta: 'Storage 42% of 200 GB', badge: 'Healthy', tone: 'positive' },
          { title: 'Backup job', meta: 'Today 02:00 · 1.84 GB', badge: 'Completed', tone: 'positive' },
          { title: 'SMS gateway', meta: 'Provider latency 2.4 s', badge: 'Degraded', tone: 'warning' },
          { title: 'Email delivery', meta: 'Queue 12 messages', badge: 'Active', tone: 'positive' },
        ],
        footer: 'Open system monitor',
      },
      {
        title: 'Security notes',
        subtitle: 'Policy posture',
        icon: 'shield',
        items: [
          { title: 'Multi-factor authentication', meta: 'Required for all admin roles', badge: 'Enforced', tone: 'positive' },
          { title: 'Last penetration test', meta: 'Sep 12, 2025 · External provider', badge: 'Passed', tone: 'positive' },
          { title: 'Password policy', meta: '12+ characters · 90-day expiry', badge: 'Active', tone: 'positive' },
          { title: 'IP allowlist', meta: 'Main Office + VPN only', badge: 'Active', tone: 'positive' },
          { title: 'Audit log retention', meta: '7 years · immutable', badge: 'Policy', tone: 'info' },
        ],
      },
    ],
  }),

  page('System Administration', '/admin/notifications', 'Notification Settings', 'Event notifications and the channels used to deliver them, with templates, recipients and delivery status.', {
    kpis: [
      kpi('Notification channels', '4', 'Email · SMS · In-app · Push', 'Delivery routes', 'default'),
      kpi('Sent this month', '12,486', '+8.2% vs Nov', 'All channels', 'positive', 'up'),
      kpi('Delivery rate', '98.7%', 'Last 30 days', 'Delivered vs queued', 'positive', 'up'),
      kpi('Failed / bounced', '162', '1.3% of sends', 'Retry queue', 'danger', 'down'),
    ],
    table: table(
      [col.id('Rule ID'), col.text('event', 'Event'), col.text('channel', 'Channel'), col.text('recipients', 'Recipients'), col.text('template', 'Template', { type: 'mono' }), col.text('lastSent', 'Last sent'), col.status()],
      NOTIFICATION_ROWS,
      {
        addLabel: 'New Notification Rule',
        filters: [statusFilter('Active', 'Pending', 'Suspended'), { key: 'channel', label: 'Channel', options: ['Email', 'SMS', 'In-app', 'Push'] }],
        searchKeys: ['id', 'event', 'channel', 'recipients', 'template'],
        exportName: 'notification-settings',
        formFields: [
          { name: 'event', label: 'Event name', required: true, placeholder: 'e.g. Loan release notice' },
          { name: 'channel', label: 'Channel', type: 'select', options: ['Email', 'SMS', 'In-app', 'Push'], required: true },
          { name: 'recipients', label: 'Recipients', required: true, placeholder: 'e.g. Member + co-maker' },
          { name: 'template', label: 'Template code', required: true, placeholder: 'e.g. loan_released_v1' },
          { name: 'schedule', label: 'Schedule', placeholder: 'e.g. Immediately / daily 07:00' },
          { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Pending', 'Suspended'] },
          { name: 'message', label: 'Message preview', type: 'textarea' },
        ],
      },
    ),
  }),

  page('System Administration', '/admin/audit', 'Audit Logs', 'Chronological record of user and system actions across every module, with actor, IP address and result.', {
    kpis: [
      kpi('Events today', '1,284', '+12% vs yesterday', 'All modules', 'default', 'up'),
      kpi('Security events', '17', '3 flagged', 'Logins and permissions', 'warning'),
      kpi('Failed actions', '5', '0.4% of events', 'Under investigation', 'danger', 'flat'),
      kpi('Retention period', '7 years', 'Per records policy', 'Last purge Oct 2025', 'default'),
    ],
    table: table(
      [col.id('Log ID'), col.text('timestamp', 'Timestamp', { type: 'mono' }), col.text('actor', 'Actor'), col.text('action', 'Action'), col.text('module', 'Module'), col.text('ip', 'IP address', { type: 'mono' }), col.status('result', 'Result')],
      AUDIT_ROWS,
      {
        addLabel: 'Record Manual Entry',
        filters: [statusFilter('Completed', 'Failed', 'Approved'), { key: 'module', label: 'Module', options: ['Security', 'Loans', 'Savings', 'Accounting', 'Membership', 'Inventory', 'Backup', 'Treasury', 'HR'] }],
        searchKeys: ['id', 'actor', 'action', 'module', 'ip', 'timestamp'],
        exportName: 'audit-logs',
        formFields: [
          { name: 'timestamp', label: 'Event date', type: 'date', required: true },
          { name: 'actor', label: 'Actor', required: true },
          { name: 'action', label: 'Action performed', required: true },
          { name: 'module', label: 'Module', type: 'select', options: ['Security', 'Loans', 'Savings', 'Accounting', 'Membership', 'Inventory', 'Backup', 'Treasury', 'HR'] },
          { name: 'ip', label: 'IP address', placeholder: '192.168.10.1' },
          { name: 'result', label: 'Result', type: 'select', options: ['Completed', 'Failed', 'Approved'] },
          { name: 'details', label: 'Details', type: 'textarea' },
        ],
      },
    ),
  }),

  page('System Administration', '/admin/backup', 'Backup & Restore', 'Scheduled database backups, their destinations and restore points, with retention and integrity checks.', {
    kpis: [
      kpi('Last backup', 'Today 02:00', 'Completed in 6m 12s', 'Nightly schedule', 'positive', 'up'),
      kpi('Backup size', '1.84 GB', '+3.2% vs last week', 'Full database dump', 'default'),
      kpi('Restore points', '30', 'Daily · 30-day retention', 'Available snapshots', 'default'),
      kpi('Offsite copies', '7', 'Encrypted · S3 (demo)', 'External storage', 'positive', 'up'),
      kpi('Failed (30 days)', '1', 'Retried successfully', 'Monitor', 'warning', 'flat'),
    ],
    table: table(
      [col.id('Backup ID'), col.text('label', 'Backup'), col.date('date', 'Date'), col.text('type', 'Type'), col.text('size', 'Size'), col.text('location', 'Location'), col.text('duration', 'Duration'), col.status()],
      BACKUP_ROWS,
      {
        addLabel: 'Create Backup',
        filters: [statusFilter('Completed', 'Failed'), { key: 'type', label: 'Type', options: ['Full', 'Incremental', 'Manual'] }, { key: 'location', label: 'Location', options: ['On-site NAS', 'Offsite S3'] }],
        searchKeys: ['id', 'label', 'type', 'location'],
        exportName: 'backup-history',
        formFields: [
          { name: 'label', label: 'Backup label', required: true, placeholder: 'e.g. Pre-audit snapshot' },
          { name: 'type', label: 'Backup type', type: 'select', options: ['Full', 'Incremental', 'Manual'], required: true },
          { name: 'location', label: 'Destination', type: 'select', options: ['On-site NAS', 'Offsite S3'] },
          { name: 'retentionDays', label: 'Retention (days)', type: 'number', defaultValue: 30 },
          { name: 'encrypted', label: 'Encryption', type: 'checkbox', placeholder: 'Encrypt with AES-256' },
          { name: 'notes', label: 'Notes', type: 'textarea' },
        ],
      },
    ),
    panels: [
      {
        title: 'Recent backups',
        subtitle: 'Latest restore points',
        icon: 'clock',
        items: [
          { title: 'BK-2025-1205-02 · Nightly full', meta: 'Today 02:00 · 1.84 GB · 6m 12s', badge: 'Completed', tone: 'positive' },
          { title: 'BK-2025-1205-01 · Incremental', meta: 'Today 12:00 · 220 MB · 1m 08s', badge: 'Completed', tone: 'positive' },
          { title: 'BK-2025-1204-02 · Nightly full', meta: 'Yesterday 02:00 · 1.81 GB', badge: 'Completed', tone: 'positive' },
          { title: 'BK-2025-1202-02 · Retry queue', meta: 'Dec 2 · timed out, retried', badge: 'Failed', tone: 'danger' },
        ],
        footer: 'Retention: 30 daily · 12 monthly · 7 yearly',
      },
      {
        title: 'Restore readiness',
        subtitle: 'Integrity checks',
        icon: 'shield',
        items: [
          { title: 'Last restore test', meta: 'Nov 18, 2025 · 4m 52s', badge: 'Passed', tone: 'positive' },
          { title: 'Encryption at rest', meta: 'AES-256', badge: 'Active', tone: 'positive' },
          { title: 'Offsite replication', meta: 'S3 · 7 copies', badge: 'Active', tone: 'positive' },
          { title: 'Checksum verification', meta: 'Every nightly job', badge: 'Enabled', tone: 'info' },
        ],
      },
    ],
  }),

  page('System Administration', '/admin/demo', 'Demo Configuration', 'Controls for the showcase environment: the active demo identity, default branch, seeded modules and the demo dataset. Changes apply to this browser session only.', {
    kpis: [
      kpi('Demo role', 'Super Administrator', 'Full system access', 'Current identity', 'default'),
      kpi('Default branch', 'Main Office', 'San Fernando City', 'Pre-selected everywhere', 'default'),
      kpi('Seeded modules', '8', 'All modules', 'With sample records', 'positive'),
      kpi('Dataset version', 'Dec 2025', 'Fictional figures', 'No server connected', 'warning'),
    ],
    table: table(
      [col.id('Key'), col.text('control', 'Control'), col.text('value', 'Current value'), col.text('options', 'Available options'), col.text('effect', 'Effect'), col.status()],
      DEMO_ROWS,
      {
        addLabel: 'New Demo Control',
        filters: [statusFilter('Active', 'Pending'), { key: 'group', label: 'Area', options: ['Identity', 'Data', 'Environment'] }],
        searchKeys: ['id', 'control', 'value', 'group', 'effect'],
        exportName: 'demo-configuration',
        formFields: [
          { name: 'control', label: 'Control name', required: true },
          { name: 'group', label: 'Area', type: 'select', options: ['Identity', 'Data', 'Environment'] },
          { name: 'value', label: 'Current value', required: true },
          { name: 'options', label: 'Available options', placeholder: 'Option A · Option B' },
          { name: 'effect', label: 'Effect', placeholder: 'What this control changes' },
          { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Pending'] },
          { name: 'notes', label: 'Notes', type: 'textarea' },
        ],
      },
    ),
    panels: [
      {
        title: 'Demo environment',
        subtitle: 'Runtime information',
        icon: 'check',
        items: [
          { title: 'Frontend', meta: 'React 19 · TypeScript · Vite · Tailwind 4', badge: 'Active', tone: 'positive' },
          { title: 'Data source', meta: 'In-memory demo dataset', badge: 'Active', tone: 'positive' },
          { title: 'Backend', meta: 'No server connected', badge: 'Simulated', tone: 'info' },
          { title: 'Payments', meta: 'Simulated gateway', badge: 'Active', tone: 'positive' },
        ],
        footer: 'Reloading the page restores the seeded dataset.',
      },
      {
        title: 'Seeded modules',
        subtitle: 'Sample records available',
        icon: 'stock',
        items: [
          { title: 'Membership', meta: '12 members · 4 applications', badge: 'Ready', tone: 'positive' },
          { title: 'Loans', meta: '13 loans · 6 products', badge: 'Ready', tone: 'positive' },
          { title: 'Savings', meta: '12 accounts · 4 types', badge: 'Ready', tone: 'positive' },
          { title: 'Inventory', meta: '12 products · 3 warehouses', badge: 'Ready', tone: 'positive' },
          { title: 'Accounting', meta: '20 accounts · 6 entries', badge: 'Ready', tone: 'positive' },
          { title: 'Admin', meta: '9 pages · 9 demo identities', badge: 'Ready', tone: 'positive' },
        ],
      },
    ],
  }),
]
