import { ClipboardList, UserPlus, UserRoundCheck, UserRoundX } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DataTable } from '../components/DataTable'
import type { Row } from '../components/DataTable'
import { PageHeader } from '../components/ModulePage'
import { Badge, Button, Field, KpiCard, Modal, useToast } from '../components/ui'
import { shortDate } from '../lib/format'
import { useDemo } from '../store/demoStore'

const displayStatus = (status: string) => (status === 'Pending' ? 'For Review' : status === 'Active' ? 'Approved' : status)

const STATUS_OPTIONS = [
  { value: 'Active', label: 'Approved – activate member' },
  { value: 'Pending', label: 'For Review – return to committee' },
  { value: 'Rejected', label: 'Rejected – decline application' },
  { value: 'Suspended', label: 'Suspended – restrict access' },
  { value: 'Inactive', label: 'Inactive – deactivate' },
]

export function MembershipApplications() {
  const { state, dispatch } = useDemo()
  const navigate = useNavigate()
  const toast = useToast()
  const [target, setTarget] = useState<Row | null>(null)
  const [nextStatus, setNextStatus] = useState('Active')
  const [remarks, setRemarks] = useState('')

  const rows = state.members.map((m) => ({
    id: `MA-${m.memberNo}`,
    memberId: m.id,
    applicant: m.name,
    memberNo: m.memberNo,
    type: m.category,
    applied: m.joined,
    branch: m.branch,
    contact: m.phone,
    status: displayStatus(m.status),
    rawStatus: m.status,
  }))

  const pending = rows.filter((r) => r.status === 'For Review').length
  const approved = rows.filter((r) => r.status === 'Approved').length
  const rejected = rows.filter((r) => r.status === 'Rejected').length
  const newest = state.members.slice(0, 4)

  const openStatus = (row: Row) => {
    setTarget(row)
    setNextStatus(row.rawStatus === 'Pending' ? 'Active' : row.rawStatus === 'Active' ? 'Active' : 'Active')
    setRemarks('')
  }

  const save = () => {
    if (!target) return
    dispatch({ type: 'UPDATE_MEMBER_STATUS', memberId: String(target.memberId), status: nextStatus, approver: 'Rebecca V. Tolentino', remarks })
    toast({ tone: nextStatus === 'Rejected' ? 'warning' : 'success', title: 'Membership status updated', message: `${String(target.applicant)} → ${nextStatus}. Audit trail and connected modules were updated (demo).` })
    setTarget(null)
  }

  return (
    <div>
      <PageHeader
        title="Membership Applications"
        description="Review, evaluate and approve membership applications. New registrations appear here immediately from the shared member records."
        badge={<Badge tone="positive" dot>Live shared data</Badge>}
        meta={<><span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">Membership Management</span><span>·</span><span>Main Office, San Fernando City</span><span>·</span><span>{state.members.length} member records</span></>}
        actions={<Button size="sm" variant="primary" icon={<UserPlus size={13} />} onClick={() => navigate('/membership/register')}>New Application</Button>}
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        <KpiCard label="For review" value={String(pending)} delta="Awaiting committee" hint="Pending activation" icon={<ClipboardList size={14} />} tone="warning" />
        <KpiCard label="Approved members" value={String(approved)} hint="Active in good standing" icon={<UserRoundCheck size={14} />} tone="positive" />
        <KpiCard label="Rejected / inactive" value={String(rejected + rows.filter((r) => ['Inactive', 'Suspended'].includes(r.status)).length)} hint="Declined or restricted" icon={<UserRoundX size={14} />} tone="danger" />
        <KpiCard label="Total member records" value={String(state.members.length)} hint="Across all branches" icon={<UserPlus size={14} />} tone="default" />
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Newly registered</span>
        {newest.map((m) => (
          <button key={m.id} onClick={() => navigate(`/membership/members/${m.id}`)} className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2 py-0.5 text-[10px] text-slate-500 ring-1 ring-inset ring-slate-200 hover:bg-brand-50 hover:text-brand-700">
            <span className="font-mono text-[9px]">{m.memberNo}</span> {m.name.split(' ').slice(0, 2).join(' ')}
            <Badge tone={m.status === 'Pending' ? 'warning' : m.status === 'Active' ? 'positive' : 'neutral'}>{displayStatus(m.status)}</Badge>
          </button>
        ))}
        <span className="ml-auto text-[9px] text-slate-400">Approved status activates the member across all modules.</span>
      </div>

      <DataTable
        config={{
          columns: [
            { key: 'id', label: 'Application no.', type: 'mono' },
            { key: 'applicant', label: 'Applicant', type: 'member' },
            { key: 'memberNo', label: 'Member no.', type: 'mono' },
            { key: 'type', label: 'Membership type' },
            { key: 'applied', label: 'Applied', type: 'date' },
            { key: 'branch', label: 'Branch' },
            { key: 'status', label: 'Application status', type: 'status' },
          ],
          rows,
          hideAdd: true,
          readOnly: true,
          pageSize: 10,
          searchKeys: ['id', 'applicant', 'memberNo', 'branch', 'type'],
          filters: [
            { key: 'branch', label: 'Branch', options: ['Main Office', 'Branch 2 – Bauang', 'Branch 3 – Agoo'] },
            { key: 'status', label: 'Status', options: ['For Review', 'Approved', 'Rejected', 'Inactive', 'Suspended'] },
            { key: 'type', label: 'Type', options: ['Regular', 'Associate'] },
          ],
          extraActions: [{ label: 'Update status', onClick: openStatus }],
          rowLink: { label: 'Open member profile', to: (row) => `/membership/members/${String(row.memberId)}` },
          exportName: 'membership-applications',
        }}
      />

      <Modal
        open={!!target}
        onClose={() => setTarget(null)}
        title="Update membership status"
        description="The change is recorded in the audit trail and synchronized to every connected module."
        size="sm"
        footer={<><Button onClick={() => setTarget(null)}>Cancel</Button><Button variant="primary" onClick={save}>Save status</Button></>}
      >
        {target && (
          <div className="space-y-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11.5px]">
              <p className="flex justify-between"><span className="text-slate-500">Applicant</span><span className="font-medium">{String(target.applicant)}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Member no.</span><span className="font-mono">{String(target.memberNo)}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Branch</span><span>{String(target.branch)}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Current status</span><Badge>{String(target.status)}</Badge></p>
              <p className="flex justify-between"><span className="text-slate-500">Applied</span><span>{shortDate(String(target.applied))}</span></p>
            </div>
            <Field label="New status" required>
              <select className="field-input" value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
                {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </Field>
            <Field label="Remarks" hint="Stored in the audit trail with your approver identity">
              <textarea rows={2} className="field-input resize-none" value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Reason for the decision…" />
            </Field>
            <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[10px] text-amber-800">Demo action: approving activates the member for share capital, savings, loans, the store, the portal and accounting.</p>
          </div>
        )}
      </Modal>
    </div>
  )
}
