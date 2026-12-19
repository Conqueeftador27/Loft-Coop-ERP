import type { PageConfig } from '../components/ModulePage'
import { AUDIT_FINDINGS, BOARD, MEETINGS } from '../data/demo'
import { branchFilter, col, kpi, page, statusFilter, table } from './helpers'

/* ------------------------------ Shared row data ------------------------------ */

const boardRows = BOARD.map((d, i) => ({
  id: `DIR-${String(i + 1).padStart(3, '0')}`,
  member: d.name,
  role: d.role,
  committee: d.committee,
  term: d.term,
  meetings: [10, 12, 11, 12, 9, 12, 11, 10, 12][i] ?? 10,
  status: ['Completed', 'Completed', 'Completed', 'Completed', 'Pending', 'Completed', 'In Progress', 'In Progress', 'Completed'][i] ?? 'Completed',
}))

const meetingRows = MEETINGS.map((m) => ({
  ...m,
  time: m.type === 'General Assembly' ? '9:00 AM' : '2:00 PM',
  venue: m.type === 'General Assembly' ? 'Loft Community Hall' : m.type === 'Committee' ? 'Conference Room A' : 'Board Room, Main Office',
}))

const auditRows = [
  ...AUDIT_FINDINGS,
  { id: 'AF-2025-010', area: 'Petty Cash', finding: 'Two cash advances remained unliquidated beyond the 15-day policy.', risk: 'Medium', status: 'In Progress', owner: 'Treasury', due: '2026-01-10' },
  { id: 'AF-2025-009', area: 'Savings Documentation', finding: 'Signature cards for two dormant accounts were outdated.', risk: 'Low', status: 'Resolved', owner: 'Membership', due: '2025-11-30' },
  { id: 'AF-2025-008', area: 'Fixed Assets', finding: 'Delivery motorcycle tagged to the wrong branch in the asset register.', risk: 'Medium', status: 'With findings', owner: 'Warehouse', due: '2026-01-15' },
  { id: 'AF-2025-007', area: 'Payroll', finding: 'Pag-IBIG contributions for November were remitted two days late.', risk: 'Low', status: 'Resolved', owner: 'Human Resources', due: '2025-12-05' },
]

export const GOVERNANCE_PAGES: PageConfig[] = [
  page('Governance & Compliance', '/governance/board', 'Board of Directors', 'The nine elected directors of the cooperative with their positions, committee assignments, terms and governance training standing.', {
    kpis: [
      kpi('Board seats', '9', 'All seats filled', 'Term 2024 – 2026', 'default'),
      kpi('Women directors', '5', '56% of the board', 'CDA gender policy', 'positive'),
      kpi('Average attendance', '92%', '+3 pts vs 2024', 'Board meetings', 'positive', 'up'),
      kpi('Next board election', 'Jan 24, 2026', 'Annual General Assembly', 'Loft Community Hall', 'warning'),
    ],
    table: table(
      [col.id('Director ID'), col.member('Director'), col.text('role', 'Position'), col.text('committee', 'Committee'), col.text('term', 'Term'), col.number('meetings', 'Meetings attended'), col.status('status', 'Governance training')],
      boardRows,
      {
        addLabel: 'Add Director',
        filters: [
          statusFilter('Completed', 'In Progress', 'Pending'),
          { key: 'committee', label: 'Committee', options: ['Board', 'Finance & Audit', 'Governance', 'Legal & Ethics', 'Credit Committee', 'Membership', 'Operations', 'Education'] },
        ],
        searchKeys: ['id', 'member', 'role', 'committee'],
        exportName: 'board-of-directors',
        formFields: [
          { name: 'member', label: 'Full name', required: true, placeholder: 'Last name, First name M.' },
          { name: 'role', label: 'Position', type: 'select', options: ['Chairperson', 'Vice Chairperson', 'Treasurer', 'Secretary', 'Director'], required: true },
          { name: 'committee', label: 'Committee', type: 'select', options: ['Board', 'Finance & Audit', 'Governance', 'Legal & Ethics', 'Credit Committee', 'Membership', 'Operations', 'Education'] },
          { name: 'term', label: 'Term', placeholder: '2024 – 2026' },
          { name: 'email', label: 'Email address', type: 'email' },
          { name: 'status', label: 'Governance training', type: 'select', options: ['Completed', 'In Progress', 'Pending'] },
        ],
      },
    ),
  }),

  page('Governance & Compliance', '/governance/committees', 'Committees', 'Standing and special committees chartered by the board, with chairs, members, mandates and meeting frequency.', {
    kpis: [
      kpi('Standing committees', '8', 'All chartered', 'Board-approved mandates', 'default'),
      kpi('Committee members', '40', 'Across 8 committees', 'Directors and officers', 'default'),
      kpi('Meetings this quarter', '23', '+4 vs Q3', 'Committee sessions', 'positive', 'up'),
      kpi('Charters pending renewal', '1', 'Legal & Ethics', 'Due at next board meeting', 'warning'),
    ],
    table: table(
      [col.id('Code'), col.text('committee', 'Committee'), col.text('chair', 'Chairperson'), col.number('members', 'Members'), col.text('focus', 'Mandate'), col.text('frequency', 'Frequency'), col.status('status', 'Charter status')],
      [
        { id: 'CTE-001', committee: 'Executive', chair: 'Hon. Alfonso R. Valdez', members: 5, focus: 'Board agenda, overall governance', frequency: 'Monthly', status: 'Approved' },
        { id: 'CTE-002', committee: 'Finance & Audit', chair: 'Lourdes T. Bacani', members: 5, focus: 'Budget, financial statements, internal audit', frequency: 'Monthly', status: 'Approved' },
        { id: 'CTE-003', committee: 'Credit', chair: 'Juan P. Santos', members: 5, focus: 'Loan approvals, delinquency, credit policy', frequency: 'Weekly', status: 'Approved' },
        { id: 'CTE-004', committee: 'Governance', chair: 'Maria Elena B. Dela Cruz', members: 5, focus: 'By-laws, elections, board minutes', frequency: 'Quarterly', status: 'Approved' },
        { id: 'CTE-005', committee: 'Membership', chair: 'Teresita Q. Abad', members: 5, focus: 'Applications, member welfare, education', frequency: 'Monthly', status: 'Approved' },
        { id: 'CTE-006', committee: 'Legal & Ethics', chair: 'Atty. Fernando C. Lim', members: 5, focus: 'Contracts, disputes, code of conduct', frequency: 'As needed', status: 'Pending' },
        { id: 'CTE-007', committee: 'Operations', chair: 'Engr. Ramon D. Bello', members: 6, focus: 'Branches, store, assets, IT', frequency: 'Monthly', status: 'Approved' },
        { id: 'CTE-008', committee: 'Education', chair: 'Cecilia M. Panganiban', members: 4, focus: 'Member education and seminars', frequency: 'Quarterly', status: 'Approved' },
      ],
      {
        addLabel: 'Add Committee',
        filters: [statusFilter('Approved', 'Pending'), { key: 'frequency', label: 'Frequency', options: ['Weekly', 'Monthly', 'Quarterly', 'As needed'] }],
        searchKeys: ['id', 'committee', 'chair', 'focus'],
        exportName: 'governance-committees',
        formFields: [
          { name: 'committee', label: 'Committee name', required: true },
          { name: 'chair', label: 'Chairperson', required: true },
          { name: 'members', label: 'Number of members', type: 'number' },
          { name: 'focus', label: 'Mandate', type: 'textarea' },
          { name: 'frequency', label: 'Meeting frequency', type: 'select', options: ['Weekly', 'Monthly', 'Quarterly', 'As needed'] },
          { name: 'status', label: 'Charter status', type: 'select', options: ['Approved', 'Pending'] },
        ],
      },
    ),
  }),

  page('Governance & Compliance', '/governance/meetings', 'Board Meetings', 'Scheduled and completed board, committee and general assembly meetings with attendance and venues.', {
    kpis: [
      kpi('Meetings in 2025', '24', '2 upcoming', 'Board and committees', 'default'),
      kpi('Average attendance', '92%', '+3 pts vs 2024', 'Across all meetings', 'positive', 'up'),
      kpi('Quorum failures', '0', 'All meetings valid', 'Past 24 months', 'positive'),
      kpi('Next general assembly', 'Jan 24, 2026', '9:00 AM', 'Loft Community Hall', 'warning'),
    ],
    table: table(
      [col.id('Meeting no.'), col.text('title', 'Meeting'), col.date('date', 'Date'), col.text('type', 'Type'), col.number('attendees', 'Attendees'), col.text('venue', 'Venue'), col.status()],
      meetingRows,
      {
        addLabel: 'Schedule Meeting',
        filters: [statusFilter('Scheduled', 'Completed'), { key: 'type', label: 'Type', options: ['Board Meeting', 'Committee', 'General Assembly'] }],
        searchKeys: ['id', 'title', 'type', 'venue'],
        exportName: 'board-meetings',
        formFields: [
          { name: 'title', label: 'Meeting title', required: true, placeholder: 'Regular Board Meeting – December' },
          { name: 'date', label: 'Date', type: 'date', required: true },
          { name: 'time', label: 'Time', placeholder: '2:00 PM' },
          { name: 'type', label: 'Meeting type', type: 'select', options: ['Board Meeting', 'Committee', 'General Assembly'], required: true },
          { name: 'venue', label: 'Venue', type: 'select', options: ['Board Room, Main Office', 'Conference Room A', 'Loft Community Hall', 'Virtual (Zoom)'] },
          { name: 'attendees', label: 'Expected attendees', type: 'number' },
          { name: 'status', label: 'Status', type: 'select', options: ['Scheduled', 'Completed'] },
        ],
      },
    ),
    panels: [
      {
        title: 'Upcoming meetings',
        subtitle: 'Next scheduled sessions',
        icon: 'calendar',
        items: [
          { title: 'Regular Board Meeting – November', meta: 'Dec 5, 2025 · 2:00 PM · Board Room', badge: 'Scheduled', tone: 'info' },
          { title: 'Finance & Audit Committee', meta: 'Dec 10, 2025 · 2:00 PM · Conference Room A', badge: 'Scheduled', tone: 'info' },
          { title: 'Annual General Assembly 2026', meta: 'Jan 24, 2026 · 9:00 AM · Loft Community Hall', badge: 'Scheduled', tone: 'warning' },
        ],
        footer: 'Notices and agendas are posted in the Member Portal',
      },
    ],
  }),

  page('Governance & Compliance', '/governance/minutes', 'Meeting Minutes', 'Minutes of board, committee and general assembly meetings with signature tracking and approval status.', {
    kpis: [
      kpi('Minutes on file', '48', 'Since 2016', 'Board and committees', 'default'),
      kpi('Awaiting signatures', '2', 'Directors to sign', 'September and August minutes', 'warning'),
      kpi('Circulated this month', '4', 'Avg. 3.2 days', 'Before approval', 'positive'),
      kpi('Approved this quarter', '11', '100% of circulated', 'Board approvals', 'positive'),
    ],
    table: table(
      [col.id('Minutes no.'), col.text('title', 'Meeting'), col.date('date', 'Date'), col.text('type', 'Type'), col.text('preparedBy', 'Prepared by'), col.number('pages', 'Pages'), col.status()],
      [
        { id: 'MIN-2025-048', title: 'Regular Board Meeting – October', date: '2025-11-07', type: 'Board Meeting', preparedBy: 'Maria Elena B. Dela Cruz', pages: 12, status: 'Approved' },
        { id: 'MIN-2025-047', title: 'Special Board Meeting – 2026 Budget', date: '2025-10-15', type: 'Board Meeting', preparedBy: 'Maria Elena B. Dela Cruz', pages: 9, status: 'Approved' },
        { id: 'MIN-2025-046', title: 'Credit Committee', date: '2025-10-28', type: 'Committee', preparedBy: 'Maria Elena B. Dela Cruz', pages: 5, status: 'Approved' },
        { id: 'MIN-2025-045', title: 'Regular Board Meeting – September', date: '2025-10-10', type: 'Board Meeting', preparedBy: 'Maria Elena B. Dela Cruz', pages: 11, status: 'Pending' },
        { id: 'MIN-2025-044', title: 'Annual General Assembly 2025', date: '2025-01-25', type: 'General Assembly', preparedBy: 'Rebecca V. Tolentino', pages: 24, status: 'Approved' },
        { id: 'MIN-2025-043', title: 'Finance & Audit Committee', date: '2025-09-19', type: 'Committee', preparedBy: 'Arnel P. Bautista', pages: 6, status: 'Approved' },
        { id: 'MIN-2025-042', title: 'Membership Committee', date: '2025-09-12', type: 'Committee', preparedBy: 'Kevin A. Mercado', pages: 4, status: 'Pending' },
      ],
      {
        addLabel: 'Upload Minutes',
        filters: [statusFilter('Approved', 'Pending'), { key: 'type', label: 'Meeting type', options: ['Board Meeting', 'Committee', 'General Assembly'] }],
        searchKeys: ['id', 'title', 'type', 'preparedBy'],
        exportName: 'meeting-minutes',
        formFields: [
          { name: 'title', label: 'Meeting title', required: true },
          { name: 'date', label: 'Meeting date', type: 'date', required: true },
          { name: 'type', label: 'Meeting type', type: 'select', options: ['Board Meeting', 'Committee', 'General Assembly'] },
          { name: 'preparedBy', label: 'Prepared by', required: true },
          { name: 'pages', label: 'Number of pages', type: 'number' },
          { name: 'status', label: 'Status', type: 'select', options: ['Approved', 'Pending'] },
        ],
      },
    ),
    report: {
      title: 'MINUTES OF THE REGULAR BOARD MEETING',
      subtitle: 'Board of Directors · Loft Community Multi-Purpose Cooperative',
      period: 'Board Meeting No. BM-2025-009 · November 7, 2025',
      meta: [
        { label: 'Minutes no.', value: 'BM-2025-009' },
        { label: 'Date', value: 'November 7, 2025' },
        { label: 'Time', value: '2:05 PM – 4:10 PM' },
        { label: 'Venue', value: 'Board Room, Main Office' },
        { label: 'Quorum', value: 'Met · 7 of 9 directors' },
      ],
      columns: [{ label: 'No.', align: 'center' }, { label: 'Agenda item' }, { label: 'Discussion / action' }],
      rows: [
        ['1', 'Call to order', 'The Chairperson called the meeting to order at 2:05 PM and welcomed the directors present.'],
        ['2', 'Roll call and quorum', 'Ten attendees were recorded. Seven of nine directors were present; two sent notices of absence. Quorum of five was declared met.'],
        ['3', 'Approval of previous minutes', 'The minutes of the Regular Board Meeting of October 10, 2025 were read and approved unanimously.'],
        ['4', 'Treasurer’s report', 'The Treasurer presented the October 2025 statement: total assets ₱104.5M, savings deposits ₱18.2M and loans receivable ₱41.7M. Accepted without objection.'],
        ['5', 'Loan portfolio update', 'The Credit Committee reported 96.4% collection efficiency and ₱2.5M past due (5.9% of the portfolio). The board directed weekly monitoring of account LN-2025-0472.'],
        ['6', '2026 budget and new business', 'The draft 2026 operating budget was reviewed. Four resolutions were adopted; see the resolutions section below.'],
        ['7', 'Other matters and adjournment', 'No other matters were raised. The meeting was adjourned at 4:10 PM upon motion and second.'],
      ],
      sections: [
        {
          heading: 'Attendance',
          rows: [
            ['', 'Hon. Alfonso R. Valdez', 'Chairperson – present (presiding)'],
            ['', 'Rebecca V. Tolentino', 'Vice Chairperson – present'],
            ['', 'Lourdes T. Bacani', 'Treasurer – present'],
            ['', 'Maria Elena B. Dela Cruz', 'Secretary – present'],
            ['', 'Atty. Fernando C. Lim', 'Director – present'],
            ['', 'Juan P. Santos', 'Director – present'],
            ['', 'Teresita Q. Abad', 'Director – present'],
            ['', 'Engr. Ramon D. Bello', 'Director – absent (excused)'],
            ['', 'Cecilia M. Panganiban', 'Director – absent (excused)'],
          ],
        },
        {
          heading: 'Resolutions adopted',
          rows: [
            ['BR-2025-038', 'Approval of the October 2025 financial statement', 'Approved – 7 in favor, 0 against, 0 abstained'],
            ['BR-2025-039', 'Approval of the 2026 operating budget (₱62.4M)', 'Approved – 6 in favor, 1 against'],
            ['BR-2025-040', 'Renewal of the Land Bank credit line (₱10M)', 'Approved – 7 in favor'],
            ['BR-2025-041', 'Creation of a digital banking working group', 'Approved – 5 in favor, 2 abstained'],
          ],
        },
      ],
      notes: [
        'Demo minutes for presentation only; not a certified copy of the cooperative’s records.',
        'Next regular board meeting: December 5, 2025, 2:00 PM, Board Room, Main Office.',
        'Directors who were absent will be furnished a copy of these minutes within five days.',
        'The Annual General Assembly is set for January 24, 2026 at the Loft Community Hall, San Fernando City.',
      ],
      signatures: ['Maria Elena B. Dela Cruz – Corporate Secretary', 'Hon. Alfonso R. Valdez – Board Chairperson', 'Rebecca V. Tolentino – Vice Chairperson'],
    },
    actions: ['report', 'print'],
  }),

  page('Governance & Compliance', '/governance/resolutions', 'Board Resolutions', 'Resolutions adopted by the board with movers, seconders, votes and a printable resolution preview.', {
    kpis: [
      kpi('Resolutions in 2025', '64', '+9 vs 2024', 'Board series 2025', 'default', 'up'),
      kpi('Passed', '58', '90.6% of total', 'Adopted resolutions', 'positive'),
      kpi('Pending action', '4', 'Awaiting implementation', 'Assigned to offices', 'warning'),
      kpi('Failed or withdrawn', '2', '3.1% of total', 'Recorded in the series', 'danger', 'down'),
    ],
    table: table(
      [col.id('Resolution no.'), col.text('title', 'Resolution'), col.date('date', 'Date adopted'), col.text('type', 'Type'), col.text('mover', 'Moved by'), col.text('seconded', 'Seconded by'), col.status()],
      [
        { id: 'BR-2025-044', title: 'Approval of the 2026 operating budget', date: '2025-12-05', type: 'Budget', mover: 'Lourdes T. Bacani', seconded: 'Juan P. Santos', status: 'Passed' },
        { id: 'BR-2025-043', title: 'Renewal of the Land Bank credit line (₱10M)', date: '2025-12-05', type: 'Finance', mover: 'Lourdes T. Bacani', seconded: 'Rebecca V. Tolentino', status: 'Passed' },
        { id: 'BR-2025-042', title: 'Creation of a digital banking working group', date: '2025-12-05', type: 'Governance', mover: 'Maria Elena B. Dela Cruz', seconded: 'Teresita Q. Abad', status: 'Pending' },
        { id: 'BR-2025-041', title: 'Approval of the October 2025 financial statement', date: '2025-11-07', type: 'Finance', mover: 'Lourdes T. Bacani', seconded: 'Juan P. Santos', status: 'Passed' },
        { id: 'BR-2025-040', title: 'Suspension of membership for cause (case 2025-07)', date: '2025-11-07', type: 'Membership', mover: 'Teresita Q. Abad', seconded: 'Atty. Fernando C. Lim', status: 'Passed' },
        { id: 'BR-2025-039', title: 'Additional allowance for branch renovation', date: '2025-10-15', type: 'Operations', mover: 'Engr. Ramon D. Bello', seconded: 'Lourdes T. Bacani', status: 'Failed' },
        { id: 'BR-2025-038', title: 'Adoption of the data privacy manual update', date: '2025-10-15', type: 'Governance', mover: 'Maria Elena B. Dela Cruz', seconded: 'Atty. Fernando C. Lim', status: 'Passed' },
      ],
      {
        addLabel: 'New Resolution',
        filters: [statusFilter('Passed', 'Failed', 'Pending'), { key: 'type', label: 'Type', options: ['Budget', 'Finance', 'Governance', 'Membership', 'Operations'] }],
        searchKeys: ['id', 'title', 'type', 'mover'],
        exportName: 'board-resolutions',
        formFields: [
          { name: 'title', label: 'Resolution title', required: true },
          { name: 'date', label: 'Date adopted', type: 'date', required: true },
          { name: 'type', label: 'Type', type: 'select', options: ['Budget', 'Finance', 'Governance', 'Membership', 'Operations'] },
          { name: 'mover', label: 'Moved by', required: true },
          { name: 'seconded', label: 'Seconded by' },
          { name: 'status', label: 'Status', type: 'select', options: ['Passed', 'Failed', 'Pending'] },
          { name: 'body', label: 'Resolution text', type: 'textarea' },
        ],
      },
    ),
    report: {
      title: 'BOARD RESOLUTION NO. 2025-044',
      subtitle: 'APPROVING THE 2026 OPERATING BUDGET',
      period: 'Adopted December 5, 2025 · Board Room, Main Office',
      meta: [
        { label: 'Series', value: '2025' },
        { label: 'Moved by', value: 'Lourdes T. Bacani' },
        { label: 'Seconded by', value: 'Juan P. Santos' },
        { label: 'Vote', value: '6 in favor · 1 against · 0 abstained' },
      ],
      columns: [{ label: 'Item', align: 'center' }, { label: 'Budget line' }, { label: 'Amount', align: 'right', type: 'money' }],
      rows: [
        ['1', 'Personnel services and benefits', 31_200_000],
        ['2', 'Operations and branch expenses', 12_400_000],
        ['3', 'Member education and governance', 2_800_000],
        ['4', 'Capital outlay – IT and equipment', 6_000_000],
        ['5', 'Statutory reserves and contingency', 10_000_000],
      ],
      totals: ['', 'Total 2026 operating budget', 62_400_000],
      notes: [
        'RESOLVED, that the Board of Directors approves the 2026 operating budget of ₱62,400,000 as presented by the Finance & Audit Committee.',
        'RESOLVED FURTHER, that the General Manager is authorized to implement the budget and report variances quarterly.',
        'Demo document only · not an official certified copy of a board resolution.',
      ],
      signatures: ['Maria Elena B. Dela Cruz – Corporate Secretary', 'Hon. Alfonso R. Valdez – Chairperson'],
    },
    actions: ['report', 'print'],
  }),

  page('Governance & Compliance', '/governance/assembly', 'General Assembly', 'Annual and special general assembly records, including the January 24, 2026 Annual General Assembly.', {
    kpis: [
      kpi('Registered members', '2,500', '2,180 in good standing', 'Voting eligibility', 'default'),
      kpi('Next AGM', 'Jan 24, 2026', '9:00 AM', 'Loft Community Hall', 'warning'),
      kpi('Quorum required', '1,090', 'Majority of 2,180', 'Voting members in good standing', 'default'),
      kpi('2025 AGM attendance', '1,842', '84.5% of eligible', 'Quorum met', 'positive'),
    ],
    table: table(
      [col.id('Assembly no.'), col.text('title', 'Assembly'), col.date('date', 'Date'), col.text('venue', 'Venue'), col.number('attendees', 'Attendees'), col.number('eligible', 'Eligible voters'), col.text('quorum', 'Quorum'), col.status()],
      [
        { id: 'GA-2026-01', title: 'Annual General Assembly 2026', date: '2026-01-24', venue: 'Loft Community Hall', attendees: 0, eligible: 2180, quorum: 'Required: 1,090', status: 'Scheduled' },
        { id: 'GA-2025-02', title: 'Special General Assembly – By-laws Amendments', date: '2025-07-12', venue: 'Loft Community Hall', attendees: 1604, eligible: 2160, quorum: 'Met', status: 'Completed' },
        { id: 'GA-2025-01', title: 'Annual General Assembly 2025', date: '2025-01-25', venue: 'Loft Community Hall', attendees: 1842, eligible: 2140, quorum: 'Met', status: 'Completed' },
        { id: 'GA-2024-01', title: 'Annual General Assembly 2024', date: '2024-01-27', venue: 'Loft Community Hall', attendees: 1712, eligible: 2018, quorum: 'Met', status: 'Completed' },
        { id: 'GA-2023-01', title: 'Annual General Assembly 2023', date: '2023-01-28', venue: 'Loft Community Hall', attendees: 1584, eligible: 1888, quorum: 'Met', status: 'Completed' },
        { id: 'GA-2022-02', title: 'Special General Assembly – Dividend Policy', date: '2022-08-20', venue: 'San Fernando Civic Center', attendees: 1120, eligible: 1742, quorum: 'Met', status: 'Completed' },
        { id: 'GA-2022-01', title: 'Annual General Assembly 2022', date: '2022-01-29', venue: 'Loft Community Hall', attendees: 1408, eligible: 1690, quorum: 'Met', status: 'Completed' },
      ],
      {
        addLabel: 'Schedule Assembly',
        filters: [statusFilter('Scheduled', 'Completed')],
        searchKeys: ['id', 'title', 'venue', 'quorum'],
        exportName: 'general-assembly',
        formFields: [
          { name: 'title', label: 'Assembly title', required: true },
          { name: 'date', label: 'Date', type: 'date', required: true },
          { name: 'venue', label: 'Venue', required: true },
          { name: 'attendees', label: 'Attendees', type: 'number' },
          { name: 'eligible', label: 'Eligible voters', type: 'number' },
          { name: 'quorum', label: 'Quorum note', placeholder: 'Met / Required: 1,090' },
          { name: 'status', label: 'Status', type: 'select', options: ['Scheduled', 'Completed'] },
        ],
      },
    ),
  }),

  page('Governance & Compliance', '/governance/attendance', 'Member Attendance', 'Member-level attendance and proxy records for general assemblies, validated per branch.', {
    kpis: [
      kpi('2025 AGM attendance', '1,842', '84.5% of eligible', 'Voting members', 'positive'),
      kpi('Proxy registrations', '236', '12.8% of attendees', 'Validated proxies', 'default'),
      kpi('Quorum achieved', 'Yes', '1,090 required', '2025 AGM', 'positive'),
      kpi('Average attendance (3 yrs)', '79.4%', '+2.1 pts', '2023 – 2025', 'positive', 'up'),
    ],
    table: table(
      [col.id('Attendance ID'), col.member('Member'), col.text('assembly', 'Assembly'), col.date('date', 'Date'), col.text('channel', 'Channel'), col.text('branch', 'Branch'), col.status()],
      [
        { id: 'ATT-2025-0112', member: 'Maria Elena B. Dela Cruz', assembly: '2025 AGM', date: '2025-01-25', channel: 'On-site', branch: 'Main Office', status: 'Completed' },
        { id: 'ATT-2025-0111', member: 'Juan P. Santos', assembly: '2025 AGM', date: '2025-01-25', channel: 'On-site', branch: 'Main Office', status: 'Completed' },
        { id: 'ATT-2025-0110', member: 'Ana Marie C. Rosario', assembly: '2025 AGM', date: '2025-01-25', channel: 'Proxy', branch: 'Branch 2 – Bauang', status: 'Completed' },
        { id: 'ATT-2025-0109', member: 'Ricardo S. Agustin', assembly: '2025 AGM', date: '2025-01-25', channel: 'On-site', branch: 'Branch 3 – Agoo', status: 'Completed' },
        { id: 'ATT-2025-0108', member: 'Lourdes T. Bacani', assembly: '2025 AGM', date: '2025-01-25', channel: 'On-site', branch: 'Main Office', status: 'Completed' },
        { id: 'ATT-2025-0107', member: 'Emmanuel D. Padilla', assembly: '2025 AGM', date: '2025-01-25', channel: 'Online', branch: 'Branch 2 – Bauang', status: 'Pending' },
        { id: 'ATT-2025-0106', member: 'Cristina M. Villanueva', assembly: '2025 AGM', date: '2025-01-25', channel: 'On-site', branch: 'Main Office', status: 'Completed' },
        { id: 'ATT-2025-0105', member: 'Florante G. Estrada', assembly: '2025 AGM', date: '2025-01-25', channel: 'Proxy', branch: 'Branch 3 – Agoo', status: 'Pending' },
      ],
      {
        addLabel: 'Record Attendance',
        filters: [branchFilter(), statusFilter('Completed', 'Pending'), { key: 'channel', label: 'Channel', options: ['On-site', 'Proxy', 'Online'] }],
        searchKeys: ['id', 'member', 'assembly', 'branch'],
        exportName: 'member-attendance',
        formFields: [
          { name: 'member', label: 'Member name', required: true },
          { name: 'assembly', label: 'Assembly', required: true, placeholder: '2026 AGM' },
          { name: 'date', label: 'Date', type: 'date' },
          { name: 'channel', label: 'Channel', type: 'select', options: ['On-site', 'Proxy', 'Online'] },
          { name: 'branch', label: 'Branch', type: 'select', options: ['Main Office', 'Branch 2 – Bauang', 'Branch 3 – Agoo'] },
          { name: 'proxyHolder', label: 'Proxy holder (if any)' },
          { name: 'status', label: 'Validation status', type: 'select', options: ['Completed', 'Pending'] },
        ],
      },
    ),
  }),

  page('Governance & Compliance', '/governance/voting', 'Voting Records', 'Tallied votes per motion or resolution from general assemblies, with results and turnout.', {
    kpis: [
      kpi('Votes cast (2025 AGM)', '2,078', '95.3% turnout', 'Of eligible voters', 'positive'),
      kpi('In favor', '1,742', '83.8% of votes', 'Across 4 motions', 'positive'),
      kpi('Against', '301', '14.5% of votes', 'Across 4 motions', 'warning'),
      kpi('Abstained', '35', '1.7% of votes', 'Across 4 motions', 'default'),
      kpi('Motions carried', '3 of 4', '1 motion failed', '2025 AGM', 'default'),
    ],
    table: table(
      [col.id('Vote ID'), col.text('motion', 'Motion'), col.date('date', 'Date'), col.text('type', 'Type'), col.number('yes', 'Yes'), col.number('no', 'No'), col.number('abstain', 'Abstain'), col.status('status', 'Result')],
      [
        { id: 'VT-2025-020', motion: 'Declaration of 5.2% dividend on share capital', date: '2025-01-25', type: 'Financial', yes: 1986, no: 148, abstain: 44, status: 'Passed' },
        { id: 'VT-2025-019', motion: 'Approval of 2024 audited financial statements', date: '2025-01-25', type: 'Financial', yes: 2094, no: 36, abstain: 48, status: 'Passed' },
        { id: 'VT-2025-018', motion: 'Increase in annual membership dues (₱240 to ₱300)', date: '2025-01-25', type: 'Policy', yes: 704, no: 1262, abstain: 112, status: 'Failed' },
        { id: 'VT-2025-017', motion: 'Election of five directors (2025 – 2026)', date: '2025-01-25', type: 'Election', yes: 2051, no: 79, abstain: 48, status: 'Passed' },
        { id: 'VT-2025-016', motion: 'Ratification of by-laws amendments', date: '2025-07-12', type: 'Policy', yes: 1410, no: 152, abstain: 42, status: 'Passed' },
        { id: 'VT-2025-015', motion: 'Authorization to secure a ₱10M credit line', date: '2025-07-12', type: 'Budget', yes: 1288, no: 244, abstain: 72, status: 'Passed' },
        { id: 'VT-2025-014', motion: 'Patronage refund policy update', date: '2025-07-12', type: 'Policy', yes: 986, no: 512, abstain: 106, status: 'Failed' },
      ],
      {
        addLabel: 'Record Vote',
        filters: [statusFilter('Passed', 'Failed'), { key: 'type', label: 'Motion type', options: ['Election', 'Financial', 'Policy', 'Budget'] }],
        searchKeys: ['id', 'motion', 'type'],
        exportName: 'voting-records',
        formFields: [
          { name: 'motion', label: 'Motion / resolution', required: true },
          { name: 'date', label: 'Date of vote', type: 'date' },
          { name: 'type', label: 'Motion type', type: 'select', options: ['Election', 'Financial', 'Policy', 'Budget'] },
          { name: 'yes', label: 'Yes votes', type: 'number' },
          { name: 'no', label: 'No votes', type: 'number' },
          { name: 'abstain', label: 'Abstentions', type: 'number' },
          { name: 'status', label: 'Result', type: 'select', options: ['Passed', 'Failed'] },
        ],
      },
    ),
  }),

  page('Governance & Compliance', '/governance/compliance', 'Compliance Calendar', 'Recurring statutory and regulatory requirements with due dates, owners and completion status.', {
    kpis: [
      kpi('Requirements tracked', '28', 'CDA, BIR and SEC', 'Recurring obligations', 'default'),
      kpi('Due within 30 days', '5', 'Next: Dec 20, 2025', 'BIR quarterly return', 'warning'),
      kpi('Overdue', '1', 'Escalated to GM', 'BIR 0619E remittance', 'danger', 'down'),
      kpi('On-time compliance', '96%', '+2 pts vs 2024', 'Last 12 months', 'positive', 'up'),
    ],
    table: table(
      [col.id('Requirement ID'), col.text('requirement', 'Requirement'), col.text('agency', 'Agency'), col.date('due', 'Due date'), col.text('owner', 'Owner'), col.text('frequency', 'Frequency'), col.status()],
      [
        { id: 'CMP-001', requirement: 'Submission of Annual Report', agency: 'CDA', due: '2026-01-31', owner: 'Rebecca V. Tolentino', frequency: 'Annual', status: 'Scheduled' },
        { id: 'CMP-002', requirement: '1601-C – Withholding tax remittance', agency: 'BIR', due: '2025-12-10', owner: 'Arnel P. Bautista', frequency: 'Monthly', status: 'Completed' },
        { id: 'CMP-003', requirement: '2550M – Quarterly VAT return', agency: 'BIR', due: '2025-12-20', owner: 'Arnel P. Bautista', frequency: 'Quarterly', status: 'In Progress' },
        { id: 'CMP-004', requirement: 'Certificate of Compliance renewal', agency: 'CDA', due: '2025-12-31', owner: 'Rebecca V. Tolentino', frequency: 'Annual', status: 'Pending' },
        { id: 'CMP-005', requirement: 'Audited financial statements submission', agency: 'CDA', due: '2026-02-15', owner: 'Arnel P. Bautista', frequency: 'Annual', status: 'Scheduled' },
        { id: 'CMP-006', requirement: '1702Q – Quarterly income tax return', agency: 'BIR', due: '2025-11-30', owner: 'Arnel P. Bautista', frequency: 'Quarterly', status: 'Completed' },
        { id: 'CMP-007', requirement: 'Annual corporate report', agency: 'SEC', due: '2026-03-31', owner: 'Arnel P. Bautista', frequency: 'Annual', status: 'Scheduled' },
        { id: 'CMP-008', requirement: '0619E – Monthly expanded withholding tax', agency: 'BIR', due: '2025-12-05', owner: 'Arnel P. Bautista', frequency: 'Monthly', status: 'Pending' },
      ],
      {
        addLabel: 'Add Requirement',
        filters: [statusFilter('Completed', 'In Progress', 'Pending', 'Scheduled'), { key: 'agency', label: 'Agency', options: ['CDA', 'BIR', 'SEC'] }],
        searchKeys: ['id', 'requirement', 'agency', 'owner'],
        exportName: 'compliance-calendar',
        formFields: [
          { name: 'requirement', label: 'Requirement', required: true },
          { name: 'agency', label: 'Agency', type: 'select', options: ['CDA', 'BIR', 'SEC'], required: true },
          { name: 'due', label: 'Due date', type: 'date' },
          { name: 'owner', label: 'Responsible owner' },
          { name: 'frequency', label: 'Frequency', type: 'select', options: ['Monthly', 'Quarterly', 'Annual'] },
          { name: 'status', label: 'Status', type: 'select', options: ['Completed', 'In Progress', 'Pending', 'Scheduled'] },
        ],
      },
    ),
    panels: [
      {
        title: 'Compliance deadlines',
        subtitle: 'Next 60 days',
        icon: 'clock',
        items: [
          { title: 'BIR 2550M – Quarterly VAT return', meta: 'Due Dec 20, 2025 · Arnel P. Bautista', badge: 'In Progress', tone: 'warning' },
          { title: 'CDA Certificate of Compliance renewal', meta: 'Due Dec 31, 2025 · Rebecca V. Tolentino', badge: 'Pending', tone: 'danger' },
          { title: 'CDA Annual Report submission', meta: 'Due Jan 31, 2026 · Rebecca V. Tolentino', badge: 'Scheduled', tone: 'info' },
          { title: 'Audited financial statements', meta: 'Due Feb 15, 2026 · Arnel P. Bautista', badge: 'Scheduled', tone: 'info' },
        ],
        footer: 'Demo calendar · deadlines are illustrative, not legal advice',
      },
    ],
  }),

  page('Governance & Compliance', '/governance/regulatory', 'Regulatory Documents', 'Register of CDA, BIR and SEC registration records, references and custodians. Demo copies only – not official filings.', {
    kpis: [
      kpi('Documents on file', '18', 'Across 3 agencies', 'Registration records', 'default'),
      kpi('Current', '14', '77.8% of total', 'No action needed', 'positive'),
      kpi('Due for renewal', '3', 'Within 90 days', 'Assigned to owners', 'warning'),
      kpi('Lapsed', '1', 'Branch 2 BIR certificate', 'Renewal in progress', 'danger', 'down'),
    ],
    table: table(
      [col.id('Document ID'), col.text('document', 'Document'), col.text('agency', 'Agency'), col.text('reference', 'Reference', { type: 'mono' }), col.date('issued', 'Issued'), col.text('validity', 'Validity'), col.text('custodian', 'Custodian'), col.status()],
      [
        { id: 'RD-001', document: 'Certificate of Registration', agency: 'CDA', reference: 'C-2016-011428', issued: '2016-04-18', validity: 'No expiry', custodian: 'Rebecca V. Tolentino', status: 'Approved' },
        { id: 'RD-002', document: 'Certificate of Compliance', agency: 'CDA', reference: 'CoC-2025-1188', issued: '2025-03-01', validity: 'Until Dec 31, 2025', custodian: 'Rebecca V. Tolentino', status: 'Pending' },
        { id: 'RD-003', document: 'Certificate of Registration (Form 2303)', agency: 'BIR', reference: '009-482-117-000', issued: '2016-05-02', validity: 'No expiry', custodian: 'Arnel P. Bautista', status: 'Approved' },
        { id: 'RD-004', document: 'Authority to Print receipts', agency: 'BIR', reference: 'ATP-2025-04412', issued: '2025-02-10', validity: 'Until Feb 9, 2026', custodian: 'Marlon T. Cabrera', status: 'Approved' },
        { id: 'RD-005', document: 'Certificate of Registration (display copy)', agency: 'SEC', reference: 'SEC-2019-04482', issued: '2019-06-14', validity: 'No expiry', custodian: 'Rebecca V. Tolentino', status: 'Approved' },
        { id: 'RD-006', document: 'Annual Report acknowledgement', agency: 'CDA', reference: 'AR-2024-0671', issued: '2025-01-28', validity: 'Annual renewal', custodian: 'Rebecca V. Tolentino', status: 'In Progress' },
        { id: 'RD-007', document: 'Books of Accounts registration', agency: 'BIR', reference: 'BOA-2024-0912', issued: '2024-07-01', validity: 'Until Jun 30, 2026', custodian: 'Arnel P. Bautista', status: 'Approved' },
        { id: 'RD-008', document: 'Certificate of Registration – Branch 2', agency: 'BIR', reference: '009-482-117-002', issued: '2017-08-22', validity: 'Lapsed Nov 30, 2025', custodian: 'Dennis M. Olario', status: 'Pending' },
      ],
      {
        addLabel: 'Upload Document',
        filters: [statusFilter('Approved', 'Pending', 'In Progress'), { key: 'agency', label: 'Agency', options: ['CDA', 'BIR', 'SEC'] }],
        searchKeys: ['id', 'document', 'agency', 'reference', 'custodian'],
        exportName: 'regulatory-documents',
        formFields: [
          { name: 'document', label: 'Document name', required: true },
          { name: 'agency', label: 'Agency', type: 'select', options: ['CDA', 'BIR', 'SEC'], required: true },
          { name: 'reference', label: 'Reference number' },
          { name: 'issued', label: 'Date issued', type: 'date' },
          { name: 'validity', label: 'Validity', placeholder: 'No expiry / Until Dec 31, 2025' },
          { name: 'custodian', label: 'Custodian' },
          { name: 'status', label: 'Status', type: 'select', options: ['Approved', 'Pending', 'In Progress'] },
        ],
      },
    ),
  }),

  page('Governance & Compliance', '/governance/audit', 'Audit Findings', 'Internal and external audit findings with risk ratings, owners and resolution status.', {
    kpis: [
      kpi('Open findings', '5', '3 with findings · 2 in progress', 'Awaiting corrective action', 'warning'),
      kpi('High risk', '1', 'Loan documentation', 'Priority for the board', 'danger'),
      kpi('Resolved this year', '18', '78% of logged findings', 'Verified by the auditor', 'positive', 'up'),
      kpi('Average resolution', '21 days', '-4 days vs 2024', 'From logging to closure', 'positive', 'up'),
    ],
    table: table(
      [col.id('Finding no.'), col.text('area', 'Area'), col.text('finding', 'Finding'), col.text('risk', 'Risk'), col.text('owner', 'Owner'), col.date('due', 'Due'), col.status()],
      auditRows,
      {
        addLabel: 'Log Finding',
        filters: [statusFilter('With findings', 'In Progress', 'Resolved'), { key: 'risk', label: 'Risk', options: ['High', 'Medium', 'Low'] }],
        searchKeys: ['id', 'area', 'finding', 'owner'],
        exportName: 'audit-findings',
        formFields: [
          { name: 'area', label: 'Audit area', required: true },
          { name: 'finding', label: 'Finding description', type: 'textarea', required: true },
          { name: 'risk', label: 'Risk rating', type: 'select', options: ['High', 'Medium', 'Low'] },
          { name: 'owner', label: 'Responsible office', required: true },
          { name: 'due', label: 'Target resolution date', type: 'date' },
          { name: 'status', label: 'Status', type: 'select', options: ['With findings', 'In Progress', 'Resolved'] },
        ],
      },
    ),
    panels: [
      {
        title: 'Open findings',
        subtitle: 'Awaiting corrective action',
        icon: 'alert',
        items: [
          { title: 'AF-2025-014 · Loan Documentation', meta: 'Loans Department · Due Dec 20, 2025', badge: 'High', tone: 'danger' },
          { title: 'AF-2025-012 · Inventory Count', meta: 'Warehouse · Due Dec 31, 2025', badge: 'Medium', tone: 'warning' },
          { title: 'AF-2025-011 · Board Minutes', meta: 'Corporate Secretary · Due Dec 15, 2025', badge: 'Low', tone: 'neutral' },
          { title: 'AF-2025-008 · Fixed Assets', meta: 'Warehouse · Due Jan 15, 2026', badge: 'Medium', tone: 'warning' },
        ],
        footer: 'Corrective actions are tracked in Governance → Corrective Actions',
      },
    ],
  }),

  page('Governance & Compliance', '/governance/corrective', 'Corrective Actions', 'Action plans raised from audit findings, with owners, target dates and closure status.', {
    kpis: [
      kpi('Open actions', '6', 'Linked to 5 findings', 'Across 4 offices', 'warning'),
      kpi('Overdue', '2', 'Past target date', 'Escalated to the GM', 'danger', 'down'),
      kpi('Closed this quarter', '9', '+2 vs Q3', 'Verified by the auditor', 'positive', 'up'),
      kpi('Verified effective', '86%', 'Of closed actions', 'Follow-up audit sample', 'positive'),
    ],
    table: table(
      [col.id('Action no.'), col.text('findingRef', 'Finding ref.', { type: 'mono' }), col.text('action', 'Corrective action'), col.text('owner', 'Owner'), col.date('target', 'Target date'), col.status()],
      [
        { id: 'CA-2025-035', findingRef: 'AF-2025-011', action: 'Obtain the two missing director signatures on the September minutes', owner: 'Corporate Secretary', target: '2025-12-15', status: 'Pending' },
        { id: 'CA-2025-034', findingRef: 'AF-2025-014', action: 'Secure updated credit investigation reports for three loan files', owner: 'Loans Department', target: '2025-12-20', status: 'In Progress' },
        { id: 'CA-2025-033', findingRef: 'AF-2025-012', action: 'Reconcile six SKU variances and adjust the inventory ledger', owner: 'Warehouse', target: '2025-12-31', status: 'In Progress' },
        { id: 'CA-2025-032', findingRef: 'AF-2025-010', action: 'Liquidate two outstanding cash advances', owner: 'Treasury', target: '2026-01-10', status: 'Pending' },
        { id: 'CA-2025-031', findingRef: 'AF-2025-008', action: 'Correct the branch tag of the delivery motorcycle in the asset register', owner: 'Warehouse', target: '2026-01-15', status: 'In Progress' },
        { id: 'CA-2025-030', findingRef: 'AF-2025-013', action: 'Replenish the ₱120 cash count variance and file the count sheet', owner: 'Treasury', target: '2025-11-15', status: 'Completed' },
        { id: 'CA-2025-029', findingRef: 'AF-2025-009', action: 'Collect updated signature cards for two dormant accounts', owner: 'Membership', target: '2025-11-30', status: 'Completed' },
        { id: 'CA-2025-028', findingRef: 'AF-2025-007', action: 'Set up a remittance calendar reminder for Pag-IBIG', owner: 'Human Resources', target: '2025-12-05', status: 'Resolved' },
      ],
      {
        addLabel: 'Add Corrective Action',
        filters: [statusFilter('Pending', 'In Progress', 'Completed', 'Resolved'), { key: 'owner', label: 'Owner', options: ['Corporate Secretary', 'Loans Department', 'Warehouse', 'Treasury', 'Membership', 'Human Resources'] }],
        searchKeys: ['id', 'findingRef', 'action', 'owner'],
        exportName: 'corrective-actions',
        formFields: [
          { name: 'findingRef', label: 'Related finding', required: true, placeholder: 'AF-2025-014' },
          { name: 'action', label: 'Corrective action', type: 'textarea', required: true },
          { name: 'owner', label: 'Owner', type: 'select', options: ['Corporate Secretary', 'Loans Department', 'Warehouse', 'Treasury', 'Membership', 'Human Resources'], required: true },
          { name: 'target', label: 'Target date', type: 'date' },
          { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'In Progress', 'Completed', 'Resolved'] },
        ],
      },
    ),
  }),
]
