import { CheckCircle2, ClipboardList, FileCheck2, UserPlus } from 'lucide-react'
import { useState } from 'react'
import type { PageConfig } from '../components/ModulePage'
import { PageHeader } from '../components/ModulePage'
import { Badge, Button, Field, Tabs, useToast } from '../components/ui'
import { COOP, MEMBERS } from '../data/demo'
import { useDemo } from '../store/demoStore'
import { branchFilter, col, kpi, memberRows, page, statusFilter, table } from './helpers'

/* --------------------------- Register New Member --------------------------- */

function RegistrationWizard() {
  const toast = useToast()
  const { state, dispatch } = useDemo()
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', email: '', address: '', occupation: '', branch: 'Main Office', category: 'Regular Member', share: '10000', savings: '2500' })
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))
  const steps = ['Personal information', 'Membership details', 'Review & submit']
  const created = state.members[0]

  if (done) {
    return (
      <div className="card mx-auto max-w-2xl p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 size={28} />
        </div>
        <h2 className="mt-3 text-[16px] font-semibold text-slate-900">Membership application submitted</h2>
        <p className="mx-auto mt-1.5 max-w-md text-[12.5px] leading-relaxed text-slate-500">
          <span className="font-medium text-slate-700">{created?.name}</span> was assigned member number
          <span className="mx-1 font-mono font-medium text-slate-700">{created?.memberNo}</span>. The application is now in
          <span className="mx-1 font-medium text-slate-700">Membership Applications</span> for review – approving it activates the member across Share Capital, Savings, Loans, the Store, the Member Portal and Accounting.
        </p>
        <div className="mx-auto mt-4 grid max-w-md grid-cols-3 gap-2 rounded-xl border border-slate-200 p-3 text-left text-[10.5px]">
          <div><p className="text-[8.5px] uppercase tracking-wide text-slate-400">Share capital</p><p className="num font-semibold text-slate-700">{form.share ? `₱${Number(form.share).toLocaleString()}` : '—'}</p></div>
          <div><p className="text-[8.5px] uppercase tracking-wide text-slate-400">Savings</p><p className="num font-semibold text-slate-700">{form.savings ? `₱${Number(form.savings).toLocaleString()}` : '—'}</p></div>
          <div><p className="text-[8.5px] uppercase tracking-wide text-slate-400">Branch</p><p className="font-semibold text-slate-700">{form.branch}</p></div>
        </div>
        <div className="mt-5 flex justify-center gap-2">
          <Button onClick={() => { setDone(false); setStep(0) }}>Register another</Button>
          <Button variant="primary" onClick={() => toast({ tone: 'success', title: 'Member activated', message: 'Portal access and accounts were provisioned (demo).' })}>Notify committee</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-slate-200 bg-slate-50/60 px-5 py-3">
        <div className="flex flex-wrap items-center gap-2">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${i === step ? 'bg-brand-600 text-white' : i < step ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}>{i < step ? '✓' : i + 1}</span>
              <span className={`text-[11.5px] ${i === step ? 'font-semibold text-slate-800' : 'text-slate-400'}`}>{s}</span>
              {i < steps.length - 1 && <span className="mx-1 h-px w-6 bg-slate-200" />}
            </div>
          ))}
        </div>
      </div>
      <div className="p-5">
        {step === 0 && (
          <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
            <Field label="First name" required><input className="field-input" placeholder="e.g. Juan" value={form.firstName} onChange={(e) => set({ firstName: e.target.value })} /></Field>
            <Field label="Last name" required><input className="field-input" placeholder="e.g. Dela Cruz" value={form.lastName} onChange={(e) => set({ lastName: e.target.value })} /></Field>
            <Field label="Middle name"><input className="field-input" placeholder="e.g. Santos" /></Field>
            <Field label="Date of birth" required><input type="date" className="field-input" /></Field>
            <Field label="Mobile number" required><input className="field-input" placeholder="09XX-XXX-XXXX" value={form.phone} onChange={(e) => set({ phone: e.target.value })} /></Field>
            <Field label="Email address"><input type="email" className="field-input" placeholder="name@email.com" value={form.email} onChange={(e) => set({ email: e.target.value })} /></Field>
            <Field label="Complete address"><input className="field-input" placeholder="House no., street, barangay, city" value={form.address} onChange={(e) => set({ address: e.target.value })} /></Field>
            <Field label="TIN"><input className="field-input" placeholder="000-000-000-000" /></Field>
            <Field label="Occupation"><input className="field-input" placeholder="e.g. Teacher" value={form.occupation} onChange={(e) => set({ occupation: e.target.value })} /></Field>
            <Field label="Civil status">
              <select className="field-input"><option>Single</option><option>Married</option><option>Widowed</option><option>Separated</option></select>
            </Field>
          </div>
        )}
        {step === 1 && (
          <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
            <Field label="Branch" required>
              <select className="field-input" value={form.branch} onChange={(e) => set({ branch: e.target.value })}><option>Main Office</option><option>Branch 2 – Bauang</option><option>Branch 3 – Agoo</option></select>
            </Field>
            <Field label="Membership type" required>
              <select className="field-input" value={form.category} onChange={(e) => set({ category: e.target.value })}><option>Regular Member</option><option>Associate Member</option><option>Institutional Member</option></select>
            </Field>
            <Field label="Initial share subscription (₱)"><input className="field-input" value={form.share} onChange={(e) => set({ share: e.target.value })} /></Field>
            <Field label="Initial savings deposit (₱)"><input className="field-input" value={form.savings} onChange={(e) => set({ savings: e.target.value })} /></Field>
            <Field label="Membership fee (₱)"><input className="field-input" defaultValue="500" /></Field>
            <Field label="Beneficiary"><input className="field-input" placeholder="Full name" /></Field>
            <Field label="Beneficiary relationship"><input className="field-input" placeholder="e.g. Spouse" /></Field>
            <Field label="Referral / endorser"><input className="field-input" placeholder="Member ID or name" /></Field>
            <div className="sm:col-span-2">
              <Field label="Documents submitted">
                <div className="flex flex-wrap gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50/50 p-3 text-[11.5px] text-slate-500">
                  {['Valid ID', 'Proof of address', 'Birth certificate', '2×2 photo'].map((d) => (
                    <span key={d} className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1">
                      <FileCheck2 size={12} className="text-emerald-500" /> {d}
                    </span>
                  ))}
                  <span className="inline-flex items-center rounded-md px-2 py-1 text-brand-600">+ Upload document (demo)</span>
                </div>
              </Field>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="max-w-3xl space-y-3">
            <div className="rounded-lg border border-slate-200">
              <p className="border-b border-slate-100 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Application summary</p>
              <div className="grid gap-x-6 gap-y-1.5 p-3 text-[12px] sm:grid-cols-2">
                <p className="flex justify-between"><span className="text-slate-500">Applicant</span><span className="font-medium">{form.firstName || 'Juan'} {form.lastName || 'Dela Cruz'}</span></p>
                <p className="flex justify-between"><span className="text-slate-500">Branch</span><span className="font-medium">{form.branch}</span></p>
                <p className="flex justify-between"><span className="text-slate-500">Membership type</span><span className="font-medium">{form.category}</span></p>
                <p className="flex justify-between"><span className="text-slate-500">Share subscription</span><span className="num font-medium">₱{Number(form.share || 0).toLocaleString()}.00</span></p>
                <p className="flex justify-between"><span className="text-slate-500">Initial deposit</span><span className="num font-medium">₱{Number(form.savings || 0).toLocaleString()}.00</span></p>
                <p className="flex justify-between"><span className="text-slate-500">Membership fee</span><span className="num font-medium">₱500.00</span></p>
              </div>
            </div>
            <label className="flex items-start gap-2 rounded-lg border border-slate-200 p-3 text-[11.5px] text-slate-600">
              <input type="checkbox" defaultChecked className="mt-0.5 accent-brand-600" />
              I certify that the information provided is true and I agree to the cooperative's by-laws, data privacy notice and membership policies. (Demo)
            </label>
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
              <span className="font-semibold">DEMO MODE.</span> Submitting creates a simulated application only.
            </div>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-5 py-3">
        <Button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>Back</Button>
        <div className="flex gap-2">
          <Button onClick={() => toast({ tone: 'info', title: 'Draft saved locally', message: 'Drafts are kept in this demo session only.' })}>Save draft</Button>
          {step < 2 ? (
            <Button variant="primary" onClick={() => setStep((s) => s + 1)}>Continue</Button>
          ) : (
            <Button
              variant="primary"
              icon={<UserPlus size={13} />}
              onClick={() => {
                const name = `${form.firstName.trim() || 'Juan'} ${form.lastName.trim() || 'Dela Cruz'}`
                dispatch({
                  type: 'ADD_MEMBER',
                  member: {
                    name,
                    phone: form.phone || '0917-000-0000',
                    email: form.email || 'member@loftcoop.demo',
                    branch: form.branch,
                    category: form.category === 'Associate Member' ? 'Associate' : 'Regular',
                    address: form.address,
                    occupation: form.occupation,
                    initialShare: Number(form.share) || 0,
                    initialSavings: Number(form.savings) || 0,
                    status: 'Pending',
                  },
                })
                setDone(true)
                toast({ tone: 'success', title: 'Member registered', message: 'Number assigned and accounts provisioned across modules (demo).' })
              }}
            >
              Submit application
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

/* --------------------------------- Configs --------------------------------- */

const memberColumns = [
  col.id('Member ID'),
  col.member('Member name'),
  col.text('phone', 'Contact number'),
  col.text('branch', 'Branch'),
  col.text('category', 'Category'),
  col.date('joined', 'Membership date'),
  col.money('share', 'Share capital'),
  col.status(),
]

const memberTable = table(memberColumns, memberRows(MEMBERS), {
  addLabel: 'Add Member',
  filters: [branchFilter(), statusFilter('Active', 'Inactive', 'Suspended', 'Pending'), { key: 'category', label: 'Category', options: ['Regular', 'Associate'] }],
  searchKeys: ['id', 'member', 'phone', 'branch', 'email'],
  exportName: 'member-directory',
  rowLink: { label: 'Open member profile', to: (row) => `/membership/members/${row.id}` },
  formFields: [
    { name: 'member', label: 'Full name', required: true, placeholder: 'Last name, First name M.' },
    { name: 'phone', label: 'Mobile number', required: true, placeholder: '09XX-XXX-XXXX' },
    { name: 'email', label: 'Email address', type: 'email' },
    { name: 'branch', label: 'Branch', type: 'select', options: ['Main Office', 'Branch 2 – Bauang', 'Branch 3 – Agoo'], required: true },
    { name: 'category', label: 'Membership category', type: 'select', options: ['Regular', 'Associate'] },
    { name: 'share', label: 'Share capital (₱)', type: 'number' },
    { name: 'savings', label: 'Initial savings (₱)', type: 'number' },
    { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Pending', 'Inactive'] },
    { name: 'address', label: 'Complete address', type: 'textarea' },
  ],
})

export const MEMBERSHIP_PAGES: PageConfig[] = [
  page('Membership Management', '/membership/directory', 'Member Directory', 'Master list of registered cooperative members with share capital, savings and loan exposure.', {
    kpis: [
      kpi('Registered members', '2,500', '+18 this month', 'Across 3 branches', 'default', 'up'),
      kpi('Active members', '2,180', '87.2% of total', 'In good standing', 'positive', 'up'),
      kpi('Pending applications', '4', '2 for committee review', 'Membership approvals', 'warning', 'flat'),
      kpi('Total share capital', '₱35.00M', '+4.2% YTD', 'Paid-up capital', 'positive', 'up'),
      kpi('Members with loans', '1,047', '41.9% of members', 'Outstanding portfolio', 'default', 'up'),
    ],
    table: memberTable,
    panels: [
      {
        title: 'Member growth by branch',
        subtitle: 'Registered members, Dec 2025',
        icon: 'check',
        items: [
          { title: 'Main Office – San Fernando City', meta: '1,420 members · 56.8%', badge: 'Leader', tone: 'positive' },
          { title: 'Branch 2 – Bauang', meta: '640 members · 25.6%', badge: 'Stable', tone: 'info' },
          { title: 'Branch 3 – Agoo', meta: '440 members · 17.6%', badge: 'Growing', tone: 'warning' },
        ],
        footer: 'View branch comparison in Dashboards → Branch Performance',
      },
      {
        title: 'Membership mix',
        subtitle: 'By category',
        icon: 'shield',
        items: [
          { title: 'Regular members', meta: '2,106 members', badge: '84.2%', tone: 'positive' },
          { title: 'Associate members', meta: '358 members', badge: '14.3%', tone: 'info' },
          { title: 'Institutional members', meta: '36 members', badge: '1.4%', tone: 'neutral' },
        ],
      },
      {
        title: 'Recent registrations',
        subtitle: 'Latest member applications',
        icon: 'calendar',
        items: [
          { title: 'Mark Anthony V. Soriano', meta: 'M-2024-0912 · Main Office', badge: 'Pending', tone: 'warning' },
          { title: 'Teresita Q. Abad', meta: 'M-2023-0821 · Branch 3', badge: 'Active', tone: 'positive' },
          { title: 'Rowena A. Marquez', meta: 'M-2021-0644 · Branch 2', badge: 'Active', tone: 'positive' },
        ],
      },
    ],
  }),

  page('Membership Management', '/membership/register', 'Register New Member', 'Encode a new membership application with personal information, KYC documents and initial capital contributions.', {
    extra: <RegistrationWizard />,
  }),

  page('Membership Management', '/membership/applications', 'Membership Applications', 'Review, evaluate and approve incoming membership applications across all branches.', {
    kpis: [
      kpi('Pending applications', '4', '1 high priority', 'Awaiting committee', 'warning'),
      kpi('Approved this month', '11', '+3 vs Nov', 'New members', 'positive', 'up'),
      kpi('Rejected this month', '1', 'Incomplete documents', 'Returned to applicant', 'danger', 'down'),
      kpi('Average processing', '3.4 days', '-0.8 days', 'Target ≤ 5 days', 'positive', 'up'),
    ],
    table: table(
      [col.id('Application no.'), col.member('Applicant'), col.text('type', 'Membership type'), col.date('date', 'Applied'), col.text('documents', 'Documents'), col.text('branch', 'Branch'), col.status('status', 'Application status')],
      [
        { id: 'MA-2026-0042', member: 'Mark Anthony V. Soriano', type: 'Associate', date: '2025-12-02', documents: 'Complete (4/4)', branch: 'Main Office', status: 'For Review' },
        { id: 'MA-2026-0041', member: 'Perla D. Manaois', type: 'Regular', date: '2025-12-01', documents: 'Complete (4/4)', branch: 'Branch 2 – Bauang', status: 'For Review' },
        { id: 'MA-2026-0040', member: 'Alvin R. Torcida', type: 'Regular', date: '2025-11-28', documents: 'Missing ID (3/4)', branch: 'Branch 3 – Agoo', status: 'Pending' },
        { id: 'MA-2026-0039', member: 'Jasmin K. Rivera', type: 'Associate', date: '2025-11-27', documents: 'Complete (4/4)', branch: 'Main Office', status: 'Approved' },
        { id: 'MA-2026-0038', member: 'Ronel B. Sarmiento', type: 'Regular', date: '2025-11-25', documents: 'Complete (4/4)', branch: 'Branch 2 – Bauang', status: 'Approved' },
        { id: 'MA-2026-0037', member: 'Editha M. Lazo', type: 'Regular', date: '2025-11-22', documents: 'Missing address proof', branch: 'Main Office', status: 'Rejected' },
      ],
      { addLabel: 'New Application', filters: [branchFilter(), statusFilter('Pending', 'For Review', 'Approved', 'Rejected')] },
    ),
  }),

  page('Membership Management', '/membership/categories', 'Member Categories', 'Membership classifications, eligibility rules and thresholds configured for the cooperative.', {
    table: table(
      [col.id('Code'), col.text('category', 'Category'), col.number('members', 'Members'), col.text('requirements', 'Eligibility'), col.text('benefits', 'Benefits'), col.status('status', 'Status')],
      [
        { id: 'CAT-REG', category: 'Regular Member', members: 2106, requirements: 'Approved application · ₱10,000 subscribed capital', benefits: 'Voting rights · Dividends · Loans', status: 'Active' },
        { id: 'CAT-ASSOC', category: 'Associate Member', members: 358, requirements: 'Approved application · ₱2,000 subscribed capital', benefits: 'Savings · Limited loans · No voting', status: 'Active' },
        { id: 'CAT-INST', category: 'Institutional Member', members: 36, requirements: 'Board resolution · SEC/DTI registration', benefits: 'Deposits · Business loans', status: 'Active' },
        { id: 'CAT-HON', category: 'Honorary Member', members: 0, requirements: 'Board invitation only', benefits: 'Non-voting · Recognition', status: 'Inactive' },
      ],
      { addLabel: 'Add Category', formFields: [{ name: 'category', label: 'Category name', required: true }, { name: 'requirements', label: 'Eligibility', type: 'textarea' }, { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] }] },
    ),
    panels: [
      {
        title: 'Category rules',
        subtitle: 'Policy notes',
        icon: 'shield',
        items: [
          { title: 'Voting eligibility', meta: 'Regular members in good standing only', badge: 'Policy', tone: 'info' },
          { title: 'Minimum subscribed capital', meta: 'Regular ₱10,000 · Associate ₱2,000', badge: 'Policy', tone: 'info' },
          { title: 'Conversion path', meta: 'Associate → Regular after 12 months', badge: 'Workflow', tone: 'positive' },
        ],
      },
    ],
  }),

  page('Membership Management', '/membership/status', 'Member Status', 'Monitor members by standing, dormancy, suspension and reactivation status.', {
    kpis: [
      kpi('Active members', '2,180', '87.2%', 'In good standing', 'positive'),
      kpi('Inactive', '236', '9.4%', 'No activity 12 months', 'warning'),
      kpi('Suspended', '48', '1.9%', 'For cause / past due', 'danger'),
      kpi('Pending', '36', '1.4%', 'Awaiting activation', 'default'),
    ],
    table: table(
      [col.id('Change ID'), col.member('Member'), col.text('from', 'From status'), col.text('to', 'To status'), col.date('date', 'Effective date'), col.text('reason', 'Reason'), col.text('approver', 'Approved by'), col.status('status', 'Status')],
      [
        { id: 'MS-0312', member: 'Florante G. Estrada', from: 'Active', to: 'Suspended', date: '2025-11-18', reason: 'Past due > 90 days', approver: 'Credit Committee', status: 'Approved' },
        { id: 'MS-0311', member: 'Benjamin L. Dinglasan', from: 'Active', to: 'Inactive', date: '2025-11-10', reason: 'Dormancy – no transactions 12 months', approver: 'Membership Officer', status: 'Approved' },
        { id: 'MS-0310', member: 'Mark Anthony V. Soriano', from: 'Pending', to: 'Active', date: '2025-11-05', reason: 'Application approved', approver: 'Membership Committee', status: 'Approved' },
        { id: 'MS-0309', member: 'Teresita Q. Abad', from: 'Active', to: 'Active', date: '2025-10-30', reason: 'Annual revalidation', approver: 'Membership Officer', status: 'Completed' },
        { id: 'MS-0308', member: 'Ricardo S. Agustin', from: 'Suspended', to: 'Active', date: '2025-10-15', reason: 'Settled arrears', approver: 'General Manager', status: 'Approved' },
        { id: 'MS-0307', member: 'Perla D. Manaois', from: 'Pending', to: 'Active', date: '2025-10-08', reason: 'New member activation', approver: 'Membership Committee', status: 'Pending' },
      ],
      { addLabel: 'Status Change', filters: [statusFilter('Active', 'Inactive', 'Suspended', 'Pending'), { key: 'to', label: 'To status', options: ['Active', 'Inactive', 'Suspended'] }] },
    ),
  }),

  page('Membership Management', '/membership/documents', 'Member Documents', 'KYC and membership document repository with verification status per member.', {
    kpis: [
      kpi('Documents on file', '9,842', '+124 this month', 'Across all members', 'default'),
      kpi('Verified', '9,511', '96.6%', 'Checked by staff', 'positive'),
      kpi('Pending verification', '331', '3.4%', 'In queue', 'warning'),
      kpi('Expiring IDs', '27', 'Within 60 days', 'Follow-up required', 'danger'),
    ],
    table: table(
      [col.id('Document ID'), col.member('Member'), col.text('docType', 'Document type'), col.date('submitted', 'Submitted'), col.text('verifiedBy', 'Verified by'), col.text('branch', 'Branch'), col.status()],
      [
        { id: 'DOC-88213', member: 'Maria Elena B. Dela Cruz', docType: 'Government ID', submitted: '2025-11-28', verifiedBy: 'Kevin A. Mercado', branch: 'Main Office', status: 'Verified' },
        { id: 'DOC-88212', member: 'Mark Anthony V. Soriano', docType: 'Proof of Address', submitted: '2025-11-28', verifiedBy: '—', branch: 'Main Office', status: 'Pending' },
        { id: 'DOC-88211', member: 'Juan P. Santos', docType: 'Financial Statement', submitted: '2025-11-25', verifiedBy: 'Arnel P. Bautista', branch: 'Main Office', status: 'Verified' },
        { id: 'DOC-88210', member: 'Teresita Q. Abad', docType: 'Government ID', submitted: '2025-11-24', verifiedBy: 'Marilou S. Fontanilla', branch: 'Branch 3 – Agoo', status: 'Verified' },
        { id: 'DOC-88209', member: 'Florante G. Estrada', docType: 'Government ID', submitted: '2025-11-20', verifiedBy: 'Marilou S. Fontanilla', branch: 'Branch 3 – Agoo', status: 'Expired' },
        { id: 'DOC-88208', member: 'Rowena A. Marquez', docType: 'Birth Certificate', submitted: '2025-11-18', verifiedBy: 'Dennis M. Olario', branch: 'Branch 2 – Bauang', status: 'Verified' },
        { id: 'DOC-88207', member: 'Cristina M. Villanueva', docType: 'Beneficiary Form', submitted: '2025-11-15', verifiedBy: 'Kevin A. Mercado', branch: 'Main Office', status: 'Verified' },
      ],
      { addLabel: 'Upload Document', filters: [{ key: 'docType', label: 'Type', options: ['Government ID', 'Proof of Address', 'Birth Certificate', 'Financial Statement', 'Beneficiary Form'] }, statusFilter('Verified', 'Pending', 'Expired')] },
    ),
  }),

  page('Membership Management', '/membership/certificates', 'Membership Certificates', 'Issued membership certificates with control numbers, signatories and reprint tracking.', {
    table: table(
      [col.id('Certificate no.'), col.member('Member'), col.text('type', 'Type'), col.date('issued', 'Issued'), col.text('signatory', 'Signatory'), col.text('branch', 'Branch'), col.status()],
      [
        { id: 'MC-2025-1188', member: 'Maria Elena B. Dela Cruz', type: 'Certificate of Membership', issued: '2025-11-18', signatory: 'Rebecca V. Tolentino', branch: 'Main Office', status: 'Released' },
        { id: 'MC-2025-1187', member: 'Teresita Q. Abad', type: 'Certificate of Good Standing', issued: '2025-11-14', signatory: 'Rebecca V. Tolentino', branch: 'Branch 3 – Agoo', status: 'Released' },
        { id: 'MC-2025-1186', member: 'Mark Anthony V. Soriano', type: 'Certificate of Membership', issued: '2025-11-10', signatory: 'Rebecca V. Tolentino', branch: 'Main Office', status: 'For Signature' },
        { id: 'MC-2025-1185', member: 'Lourdes T. Bacani', type: 'Certificate of Share Capital', issued: '2025-11-05', signatory: 'Arnel P. Bautista', branch: 'Main Office', status: 'Released' },
        { id: 'MC-2025-1184', member: 'Ana Marie C. Rosario', type: 'Certificate of Good Standing', issued: '2025-10-29', signatory: 'Rebecca V. Tolentino', branch: 'Branch 2 – Bauang', status: 'Released' },
        { id: 'MC-2025-1183', member: 'Florante G. Estrada', type: 'Certificate of Membership', issued: '2025-10-20', signatory: 'Rebecca V. Tolentino', branch: 'Branch 3 – Agoo', status: 'Cancelled' },
      ],
      { addLabel: 'Issue Certificate', filters: [branchFilter(), statusFilter('Released', 'For Signature', 'Cancelled')] },
    ),
  }),

  page('Membership Management', '/membership/beneficiaries', 'Beneficiaries', 'Registered beneficiaries and their share allocations for membership benefits and share capital.', {
    table: table(
      [col.id('Record ID'), col.member('Member'), col.text('beneficiary', 'Beneficiary'), col.text('relationship', 'Relationship'), col.date('birthdate', 'Date of birth'), col.percent('share', 'Allocation'), col.status('status', 'Verification')],
      [
        { id: 'BN-00441', member: 'Maria Elena B. Dela Cruz', beneficiary: 'Ramon D. Dela Cruz', relationship: 'Spouse', birthdate: '1976-02-14', share: 60, status: 'Verified' },
        { id: 'BN-00440', member: 'Maria Elena B. Dela Cruz', beneficiary: 'Isabel D. Dela Cruz', relationship: 'Daughter', birthdate: '2004-08-30', share: 40, status: 'Verified' },
        { id: 'BN-00439', member: 'Juan P. Santos', beneficiary: 'Carmen L. Santos', relationship: 'Spouse', birthdate: '1983-05-22', share: 100, status: 'Verified' },
        { id: 'BN-00438', member: 'Ana Marie C. Rosario', beneficiary: 'Josefina C. Rosario', relationship: 'Mother', birthdate: '1958-12-01', share: 100, status: 'Pending' },
        { id: 'BN-00437', member: 'Emmanuel D. Padilla', beneficiary: 'Liza P. Padilla', relationship: 'Spouse', birthdate: '1986-09-09', share: 50, status: 'Verified' },
        { id: 'BN-00436', member: 'Emmanuel D. Padilla', beneficiary: 'Marco P. Padilla', relationship: 'Son', birthdate: '2012-04-18', share: 50, status: 'Verified' },
      ],
      { addLabel: 'Add Beneficiary', filters: [statusFilter('Verified', 'Pending')] },
    ),
  }),

  page('Membership Management', '/membership/transactions', 'Member Transaction History', 'Consolidated financial activity per member across savings, shares, loans and store purchases.', {
    kpis: [
      kpi('Transactions today', '412', '+8.4%', 'All branches', 'default', 'up'),
      kpi('Total value today', '₱1.84M', '+5.1%', 'Posted transactions', 'positive', 'up'),
      kpi('Reversed / voided', '2', '0.5% of volume', 'For review', 'warning'),
      kpi('Average ticket', '₱4,466', 'Per transaction', 'All types', 'default'),
    ],
    table: table(
      [col.id('Transaction ID'), col.date('date', 'Date'), col.member('Member'), col.text('type', 'Transaction'), col.text('reference', 'Reference', { type: 'mono' }), col.money('amount', 'Amount'), col.text('branch', 'Branch'), col.status('status', 'Posting')],
      [
        { id: 'TX-20251205-0041', date: '2025-12-05', member: 'Maria Elena B. Dela Cruz', type: 'Loan Payment', reference: 'OR-448201', amount: 6643.81, branch: 'Main Office', status: 'Posted' },
        { id: 'TX-20251205-0040', date: '2025-12-05', member: 'Juan P. Santos', type: 'Savings Deposit', reference: 'OR-448200', amount: 15000, branch: 'Main Office', status: 'Posted' },
        { id: 'TX-20251205-0039', date: '2025-12-05', member: 'Teresita Q. Abad', type: 'Share Capital', reference: 'OR-448199', amount: 5000, branch: 'Branch 3 – Agoo', status: 'Posted' },
        { id: 'TX-20251205-0038', date: '2025-12-05', member: 'Rowena A. Marquez', type: 'Time Deposit', reference: 'OR-448198', amount: 50000, branch: 'Branch 2 – Bauang', status: 'Posted' },
        { id: 'TX-20251204-0037', date: '2025-12-04', member: 'Emmanuel D. Padilla', type: 'Loan Release', reference: 'CV-220114', amount: 280000, branch: 'Branch 2 – Bauang', status: 'Posted' },
        { id: 'TX-20251204-0036', date: '2025-12-04', member: 'Cristina M. Villanueva', type: 'Savings Withdrawal', reference: 'CV-220113', amount: 8500, branch: 'Main Office', status: 'Posted' },
        { id: 'TX-20251204-0035', date: '2025-12-04', member: 'Ana Marie C. Rosario', type: 'Loan Payment', reference: 'OR-448197', amount: 4614.49, branch: 'Branch 2 – Bauang', status: 'Posted' },
        { id: 'TX-20251203-0034', date: '2025-12-03', member: 'Walk-in Customer', type: 'Store Sale', reference: 'POS-091882', amount: 1245.5, branch: 'Main Office', status: 'Posted' },
        { id: 'TX-20251203-0033', date: '2025-12-03', member: 'Lourdes T. Bacani', type: 'Share Capital', reference: 'OR-448196', amount: 12000, branch: 'Main Office', status: 'Reversed' },
      ],
      { addLabel: 'New Transaction', filters: [branchFilter(), statusFilter('Posted', 'Reversed'), { key: 'type', label: 'Type', options: ['Loan Payment', 'Savings Deposit', 'Savings Withdrawal', 'Share Capital', 'Time Deposit', 'Store Sale'] }], exportName: 'member-transactions' },
    ),
  }),
]

/* Tabbed quick view of the directory used by the member profile page header */
export const MemberDirectoryTabs = () => (
  <Tabs
    tabs={[
      { id: 'summary', label: 'Summary', content: <div className="p-4 text-[12px] text-slate-500">Summary of the cooperative's membership base.</div> },
      { id: 'applications', label: 'Applications', count: 4, content: <div className="p-4 text-[12px] text-slate-500">Pending membership applications.</div> },
    ]}
  />
)

export const MembershipMeta = () => (
  <PageHeader
    title="Membership Workspace"
    description={`Member records for ${COOP.shortName}.`}
    badge={<Badge tone="info">Module</Badge>}
    actions={
      <>
        <Button icon={<ClipboardList size={13} />}>Applications</Button>
        <Button variant="primary" icon={<UserPlus size={13} />}>Add Member</Button>
      </>
    }
  />
)
