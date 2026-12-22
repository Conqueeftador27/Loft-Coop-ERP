import {
  ArrowLeft,
  Banknote,
  CalendarDays,
  CircleDollarSign,
  Download,
  FileText,
  Fingerprint,
  HandCoins,
  Mail,
  MapPin,
  Pencil,
  Phone,
  PiggyBank,
  Plus,
  Printer,
  ShieldCheck,
  Upload,
  UserRound,
  Users,
  Wallet,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { LOANS, MEMBERS, SAVINGS } from '../data/demo'
import { peso, shortDate } from '../lib/format'
import { ledgerFor, loansFor, outstandingLoans, savingsFor, savingsTotal, shareFor, shareTotal, useDemo } from '../store/demoStore'
import { Avatar, Badge, Button, InfoRow, Modal, Progress, Tabs, useToast } from '../components/ui'

const documents = [
  { name: 'Valid Government ID.pdf', type: 'Government ID', date: '2025-11-28', status: 'Verified', size: '1.2 MB' },
  { name: 'Proof of Address.pdf', type: 'Proof of Address', date: '2025-11-28', status: 'Verified', size: '684 KB' },
  { name: 'Beneficiary Form.pdf', type: 'Beneficiary Form', date: '2025-11-15', status: 'Verified', size: '312 KB' },
  { name: 'Membership Agreement.pdf', type: 'Membership', date: '2016-03-14', status: 'Verified', size: '890 KB' },
  { name: 'Latest 2x2 Photo.png', type: 'Photo', date: '2025-11-28', status: 'Pending', size: '220 KB' },
]

const beneficiaries = [
  { name: 'Ramon D. Dela Cruz', relation: 'Spouse', birthdate: '1976-02-14', share: 60, status: 'Verified' },
  { name: 'Isabel D. Dela Cruz', relation: 'Daughter', birthdate: '2004-08-30', share: 25, status: 'Verified' },
  { name: 'Mateo D. Dela Cruz', relation: 'Son', birthdate: '2009-11-12', share: 15, status: 'Pending' },
]

export function MemberProfile() {
  const { id } = useParams()
  const toast = useToast()
  const { state } = useDemo()
  const member = MEMBERS.find((m) => m.id === id) ?? MEMBERS[0]
  const memberRecord = state.members.find((m) => m.id === member.id)
  const ledger = memberRecord ? ledgerFor(state, memberRecord) : []
  const [editOpen, setEditOpen] = useState(false)
  const savings = memberRecord ? savingsFor(state, memberRecord) : SAVINGS.filter((s) => s.member === member.name)
  const loans = memberRecord ? loansFor(state, memberRecord) : LOANS.filter((l) => l.memberId === member.id)
  const shareAccount = memberRecord ? shareFor(state, memberRecord) : undefined
  const sharePaid = memberRecord ? shareTotal(state, memberRecord) : member.shareCapital
  const savingsBalance = memberRecord ? savingsTotal(state, memberRecord) : member.savings
  const loansBalance = memberRecord ? outstandingLoans(state, memberRecord) : member.loans
  const dividends = ledger.filter((l) => l.type === 'Dividend').reduce((s, l) => s + l.amount, 0) || 25220

  const stats = [
    { label: 'Total share capital', value: peso(sharePaid), icon: CircleDollarSign, tone: 'text-brand-600 bg-brand-50' },
    { label: 'Total savings', value: peso(savingsBalance), icon: PiggyBank, tone: 'text-emerald-600 bg-emerald-50' },
    { label: 'Outstanding loans', value: peso(loansBalance), icon: HandCoins, tone: 'text-amber-600 bg-amber-50' },
    { label: 'Member since', value: shortDate(member.joined), icon: CalendarDays, tone: 'text-violet-600 bg-violet-50' },
  ]

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <Link to="/membership/directory" className="inline-flex items-center gap-1 text-[11.5px] font-medium text-slate-500 hover:text-brand-600">
          <ArrowLeft size={13} /> Back to Member Directory
        </Link>
        <div className="flex gap-1.5">
          <Button size="sm" icon={<Printer size={13} />} onClick={() => toast({ tone: 'info', title: 'Print member profile', message: 'A printable profile is simulated in this demo.' })}>Print</Button>
          <Button size="sm" variant="primary" icon={<Pencil size={13} />} onClick={() => setEditOpen(true)}>Edit Profile</Button>
        </div>
      </div>

      {/* Summary header */}
      <div className="card mb-4 overflow-hidden">
        <div className="relative bg-gradient-to-r from-navy-900 via-navy-800 to-brand-800 px-5 py-5 text-white">
          <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '18px 18px' }} />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <Avatar name={member.name} size="xl" className="ring-4 ring-white/10" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-[19px] font-semibold tracking-tight">{member.name}</h1>
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-400/15 px-2 py-0.5 text-[10.5px] font-medium text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> {member.status}
                  </span>
                  <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10.5px] text-white/80 ring-1 ring-inset ring-white/15">{member.category} Member</span>
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-slate-300">
                  <span className="flex items-center gap-1 font-mono text-[10.5px]"><Fingerprint size={11} /> {member.id}</span>
                  <span className="flex items-center gap-1"><MapPin size={11} /> {member.branch}</span>
                  <span className="flex items-center gap-1"><CalendarDays size={11} /> Joined {shortDate(member.joined)}</span>
                </p>
                <p className="mt-1 flex flex-wrap gap-x-4 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1"><Phone size={10.5} /> {member.phone}</span>
                  <span className="flex items-center gap-1"><Mail size={10.5} /> {member.email}</span>
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-navy-900 shadow-sm hover:bg-slate-100"><Banknote size={13} /> New Loan</button>
              <button className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 text-[11.5px] font-medium text-white ring-1 ring-inset ring-white/20 hover:bg-white/15"><Wallet size={13} /> Deposit</button>
              <button className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 text-[11.5px] font-medium text-white ring-1 ring-inset ring-white/20 hover:bg-white/15"><Download size={13} /> Statement</button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 divide-slate-100 bg-white sm:grid-cols-4 sm:divide-x">
          {stats.map((s) => (
            <div key={s.label} className="flex items-center gap-2.5 px-4 py-3">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${s.tone}`}><s.icon size={15} /></span>
              <div>
                <p className="text-[10px] uppercase tracking-wide text-slate-400">{s.label}</p>
                <p className="num text-[14px] font-semibold text-slate-900">{s.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card px-4 pt-1">
        <Tabs
          tabs={[
            {
              id: 'personal',
              label: 'Personal Information',
              content: (
                <div className="grid gap-4 pb-4 md:grid-cols-3">
                  <div className="rounded-lg border border-slate-200 p-4 md:col-span-2">
                    <h3 className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-slate-800"><UserRound size={13} className="text-brand-600" /> Personal details</h3>
                    <div className="grid gap-x-8 sm:grid-cols-2">
                      <InfoRow label="Full name" value={member.name} />
                      <InfoRow label="Date of birth" value={shortDate(member.birthdate)} />
                      <InfoRow label="Civil status" value={member.civilStatus} />
                      <InfoRow label="Occupation" value={member.occupation} />
                      <InfoRow label="Mobile number" value={member.phone} />
                      <InfoRow label="Email address" value={member.email} />
                      <InfoRow label="TIN" value={member.tin} mono />
                      <InfoRow label="Branch" value={member.branch} />
                      <InfoRow label="Complete address" value={member.address} />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="rounded-lg border border-slate-200 p-4">
                      <h3 className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-slate-800"><ShieldCheck size={13} className="text-emerald-600" /> KYC verification</h3>
                      <div className="space-y-2 text-[11.5px]">
                        <p className="flex justify-between"><span className="text-slate-500">Identity</span><Badge tone="positive">Verified</Badge></p>
                        <p className="flex justify-between"><span className="text-slate-500">Address</span><Badge tone="positive">Verified</Badge></p>
                        <p className="flex justify-between"><span className="text-slate-500">Signature card</span><Badge tone="warning">On file</Badge></p>
                        <Progress value={92} tone="bg-emerald-500" className="mt-2" />
                        <p className="text-[10px] text-slate-400">KYC completeness 92%</p>
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-4">
                      <h3 className="mb-2 text-[12px] font-semibold text-slate-800">Contact preferences</h3>
                      <p className="flex justify-between py-0.5 text-[11.5px]"><span className="text-slate-500">SMS alerts</span><Badge tone="positive">Enabled</Badge></p>
                      <p className="flex justify-between py-0.5 text-[11.5px]"><span className="text-slate-500">Email statements</span><Badge tone="positive">Enabled</Badge></p>
                      <p className="flex justify-between py-0.5 text-[11.5px]"><span className="text-slate-500">Marketing</span><Badge tone="neutral">Disabled</Badge></p>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              id: 'membership',
              label: 'Membership Details',
              content: (
                <div className="grid gap-4 pb-4 md:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 p-4">
                    <h3 className="mb-1 text-[12px] font-semibold text-slate-800">Membership record</h3>
                    <InfoRow label="Member ID" value={member.id} mono />
                    <InfoRow label="Membership type" value={`${member.category} Member`} />
                    <InfoRow label="Status" value={<Badge>{member.status}</Badge>} />
                    <InfoRow label="Date joined" value={shortDate(member.joined)} />
                    <InfoRow label="Home branch" value={member.branch} />
                    <InfoRow label="Membership fee" value={<Badge tone="positive">Paid</Badge>} />
                    <InfoRow label="Annual dues" value={<Badge tone="positive">2026 paid</Badge>} />
                    <InfoRow label="Voting eligibility" value={<Badge tone="positive">Eligible</Badge>} />
                  </div>
                  <div className="space-y-3">
                    <div className="rounded-lg border border-slate-200 p-4">
                      <h3 className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-slate-800"><Users size={13} className="text-brand-600" /> Standing & recognitions</h3>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge tone="positive">Good standing</Badge>
                        <Badge tone="info">10-year member</Badge>
                        <Badge tone="violet">Shareholder</Badge>
                        <Badge tone="warning">Borrower</Badge>
                      </div>
                      <p className="mt-2 text-[11px] leading-relaxed text-slate-500">Eligible for dividend, patronage refund and Annual General Assembly voting. Last assembly attendance: {shortDate('2025-01-25')}.</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-4">
                      <h3 className="mb-2 text-[12px] font-semibold text-slate-800">Committee involvement</h3>
                      <p className="text-[11.5px] text-slate-600">Member, Education & Membership Committee</p>
                      <p className="mt-0.5 text-[10.5px] text-slate-400">Appointed 2024 · Term 2024–2026</p>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              id: 'shares',
              label: 'Share Capital',
              content: (
                <div className="pb-4">
                  <div className="mb-3 grid gap-3 sm:grid-cols-3">
                    {[
                      { label: 'Subscribed capital', value: peso(shareAccount?.subscribed ?? 500000), hint: `${shareAccount?.certificates ?? 25} certificates` },
                      { label: 'Paid-up capital', value: peso(sharePaid), hint: 'Live from share records' },
                      { label: 'Dividends earned (2025)', value: peso(dividends), hint: 'Posted Oct 30, 2025' },
                    ].map((s) => (
                      <div key={s.label} className="rounded-lg border border-slate-200 p-3.5">
                        <p className="text-[10.5px] uppercase tracking-wide text-slate-400">{s.label}</p>
                        <p className="num mt-1 text-[17px] font-semibold text-slate-900">{s.value}</p>
                        <p className="text-[10.5px] text-slate-400">{s.hint}</p>
                      </div>
                    ))}
                  </div>
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left text-[12px]">
                      <thead className="table-head"><tr><th className="px-3 py-2">Certificate</th><th className="px-3 py-2">Date issued</th><th className="px-3 py-2 text-right">Amount</th><th className="px-3 py-2">Status</th></tr></thead>
                      <tbody className="divide-y divide-slate-100">
                        {['SC-0001-012', 'SC-0001-011', 'SC-0001-010', 'SC-0001-009', 'SC-0001-008'].map((c, i) => (
                          <tr key={c}><td className="px-3 py-2 font-mono text-[11px] text-slate-600">{c}</td><td className="px-3 py-2 text-slate-500">{shortDate(['2025-11-28', '2025-08-14', '2025-05-02', '2025-01-19', '2024-10-08'][i])}</td><td className="num px-3 py-2 text-right">{peso([10000, 10000, 12000, 8000, 6000][i])}</td><td className="px-3 py-2"><Badge tone="positive">Posted</Badge></td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ),
            },
            {
              id: 'savings',
              label: 'Savings Accounts',
              content: (
                <div className="pb-4">
                  <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {(savings.length ? savings : SAVINGS.slice(0, 2)).map((s) => (
                      <div key={s.id} className="rounded-lg border border-slate-200 p-3.5">
                        <div className="flex items-center justify-between">
                          <p className="text-[10.5px] font-medium uppercase tracking-wide text-slate-400">{s.type}</p>
                          <Badge tone={s.status === 'Active' ? 'positive' : 'warning'}>{s.status}</Badge>
                        </div>
                        <p className="num mt-1 text-[18px] font-semibold text-slate-900">{peso(s.balance)}</p>
                        <p className="font-mono text-[10px] text-slate-400">{s.id}</p>
                        <div className="mt-2 flex items-center justify-between text-[10.5px] text-slate-500"><span>Interest rate</span><span className="font-medium text-slate-700">{s.rate.toFixed(1)}% p.a.</span></div>
                        <div className="mt-1 flex items-center justify-between text-[10.5px] text-slate-500"><span>Opened</span><span>{shortDate(s.opened)}</span></div>
                      </div>
                    ))}
                  </div>
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left text-[12px]">
                      <thead className="table-head"><tr><th className="px-3 py-2">Date</th><th className="px-3 py-2">Reference</th><th className="px-3 py-2">Description</th><th className="px-3 py-2">Source</th><th className="px-3 py-2 text-right">Amount</th></tr></thead>
                      <tbody className="divide-y divide-slate-100">
                        {ledger.filter((t) => t.type.includes('Savings')).map((t) => (
                          <tr key={t.id}><td className="px-3 py-2 text-slate-500">{shortDate(t.date)}</td><td className="px-3 py-2 font-mono text-[10.5px]">{t.ref}</td><td className="px-3 py-2">{t.description}</td><td className="px-3 py-2"><Badge tone={t.source === 'Member Portal' ? 'info' : t.source === 'Consumer Store' ? 'positive' : 'neutral'}>{t.source}</Badge></td><td className={`num px-3 py-2 text-right ${t.amount < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>{peso(t.amount)}</td></tr>
                        ))}
                        {ledger.filter((t) => t.type.includes('Savings')).length === 0 && <tr><td colSpan={5} className="px-3 py-4 text-center text-[11px] text-slate-400">No savings transactions recorded.</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </div>
              ),
            },
            {
              id: 'loans',
              label: 'Loan Accounts',
              content: (
                <div className="pb-4">
                  {(loans.length ? loans : LOANS.slice(0, 2)).slice(0, 2).map((l) => (
                    <div key={l.id} className="mb-3 rounded-lg border border-slate-200 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2"><h3 className="text-[12.5px] font-semibold text-slate-800">{l.product}</h3><Badge>{l.status}</Badge></div>
                          <p className="mt-0.5 font-mono text-[10.5px] text-slate-400">{l.id} · Released {l.released ? shortDate(l.released) : 'not yet'}</p>
                        </div>
                        <Link to={`/loans/applications/${l.id}`} className="text-[11px] font-medium text-brand-600 hover:underline">Open loan details →</Link>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {[
                          ['Principal', peso(l.principal)],
                          ['Outstanding balance', peso(l.balance)],
                          ['Interest rate', `${l.rate}% p.a.`],
                          ['Monthly amortization', peso(l.amortization)],
                        ].map(([a, b]) => (
                          <div key={a}><p className="text-[9.5px] uppercase tracking-wide text-slate-400">{a}</p><p className="num text-[12.5px] font-semibold text-slate-800">{b}</p></div>
                        ))}
                      </div>
                      <div className="mt-3">
                        <div className="mb-1 flex justify-between text-[10px] text-slate-400"><span>Repayment progress</span><span>{Math.round(((l.principal - l.balance) / l.principal) * 100)}%</span></div>
                        <Progress value={((l.principal - l.balance) / l.principal) * 100} />
                      </div>
                    </div>
                  ))}
                  <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/40 px-4 py-3 text-[11.5px] text-slate-500">
                    Member loan history: 6 loans since 2017 · 4 fully paid · no record of loan default.
                  </div>
                </div>
              ),
            },
            {
              id: 'transactions',
              label: 'Transaction History',
              content: (
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full text-left text-[12px]">
                    <thead className="table-head"><tr><th className="px-3 py-2">Date</th><th className="px-3 py-2">Transaction</th><th className="px-3 py-2">Reference</th><th className="px-3 py-2">Source</th><th className="px-3 py-2 text-right">Amount</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {ledger.map((t) => (
                        <tr key={t.id} className="hover:bg-slate-50/60">
                          <td className="px-3 py-2 text-slate-500">{shortDate(t.date)}</td>
                          <td className="px-3 py-2 font-medium text-slate-700">{t.description}</td>
                          <td className="px-3 py-2 font-mono text-[10.5px] text-slate-500">{t.ref}</td>
                          <td className="px-3 py-2"><Badge tone={t.source === 'Member Portal' ? 'info' : t.source === 'Consumer Store' ? 'positive' : 'neutral'}>{t.source}</Badge></td>
                          <td className={`num px-3 py-2 text-right ${t.amount < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>{peso(t.amount)}</td>
                        </tr>
                      ))}
                      {ledger.length === 0 && <tr><td colSpan={5} className="px-3 py-4 text-center text-[11px] text-slate-400">No transactions recorded for this member yet.</td></tr>}
                    </tbody>
                  </table>
                </div>
              ),
            },
            {
              id: 'documents',
              label: 'Documents',
              content: (
                <div className="pb-4">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-[11.5px] text-slate-500">5 documents on file · 1 pending verification</p>
                    <Button size="sm" icon={<Upload size={13} />} onClick={() => toast({ tone: 'info', title: 'Upload document', message: 'File upload is simulated in this demo.' })}>Upload Document</Button>
                  </div>
                  <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                    {documents.map((d) => (
                      <div key={d.name} className="flex items-center gap-3 px-3.5 py-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-50 text-slate-400 ring-1 ring-inset ring-slate-200"><FileText size={14} /></span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12px] font-medium text-slate-700">{d.name}</p>
                          <p className="text-[10px] text-slate-400">{d.type} · {d.size} · Uploaded {shortDate(d.date)}</p>
                        </div>
                        <Badge>{d.status}</Badge>
                        <button className="rounded p-1 text-slate-400 hover:bg-slate-100" onClick={() => toast({ tone: 'info', title: 'Document preview', message: 'PDF preview is simulated.' })}><FileText size={14} /></button>
                      </div>
                    ))}
                  </div>
                </div>
              ),
            },
            {
              id: 'beneficiaries',
              label: 'Beneficiaries',
              content: (
                <div className="grid gap-3 pb-4 sm:grid-cols-3">
                  {beneficiaries.map((b) => (
                    <div key={b.name} className="rounded-lg border border-slate-200 p-3.5">
                      <div className="flex items-center justify-between">
                        <Avatar name={b.name} size="sm" />
                        <Badge>{b.status}</Badge>
                      </div>
                      <p className="mt-2 text-[12.5px] font-semibold text-slate-800">{b.name}</p>
                      <p className="text-[10.5px] text-slate-500">{b.relation} · Born {shortDate(b.birthdate)}</p>
                      <div className="mt-2 flex items-center justify-between text-[10.5px] text-slate-500"><span>Allocation</span><span className="font-semibold text-slate-700">{b.share}%</span></div>
                      <Progress value={b.share} className="mt-1" tone="bg-brand-500" />
                    </div>
                  ))}
                  <button onClick={() => toast({ tone: 'info', title: 'Add beneficiary', message: 'Beneficiary changes require a signed form (demo).' })} className="flex min-h-[130px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 text-[11px] text-slate-400 hover:border-brand-300 hover:text-brand-600">
                    <Plus size={16} /> Add beneficiary
                  </button>
                </div>
              ),
            },
          ]}
        />
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit member profile"
        description="Changes are simulated and not persisted in this demo."
        footer={<><Button onClick={() => setEditOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => { setEditOpen(false); toast({ tone: 'success', title: 'Profile updated (demo)', message: 'No data was saved to a server.' }) }}>Save changes</Button></>}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block"><span className="field-label">Full name</span><input className="field-input" defaultValue={member.name} /></label>
          <label className="block"><span className="field-label">Mobile number</span><input className="field-input" defaultValue={member.phone} /></label>
          <label className="block"><span className="field-label">Email address</span><input className="field-input" defaultValue={member.email} /></label>
          <label className="block"><span className="field-label">Civil status</span><select className="field-input" defaultValue={member.civilStatus}><option>Single</option><option>Married</option><option>Widowed</option><option>Separated</option></select></label>
          <label className="block sm:col-span-2"><span className="field-label">Address</span><input className="field-input" defaultValue={member.address} /></label>
          <label className="block"><span className="field-label">Occupation</span><input className="field-input" defaultValue={member.occupation} /></label>
          <label className="block"><span className="field-label">Branch</span><select className="field-input" defaultValue={member.branch}><option>Main Office</option><option>Branch 2 – Bauang</option><option>Branch 3 – Agoo</option></select></label>
        </div>
      </Modal>
    </div>
  )
}
