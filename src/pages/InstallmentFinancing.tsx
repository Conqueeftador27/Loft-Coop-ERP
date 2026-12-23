import { ArrowRight, CheckCircle2, ClipboardCheck, CreditCard, PackageCheck, Plus, Store, Wallet } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DataTable } from '../components/DataTable'
import { PageHeader } from '../components/ModulePage'
import { Badge, Button, Field, KpiCard, Modal, Progress, Tabs, useToast } from '../components/ui'
import { peso, shortDate } from '../lib/format'
import { installmentItem, useDemo } from '../store/demoStore'
import type { InstallmentApplication, InstallmentItem } from '../store/demoStore'

type Flow = { app: InstallmentApplication; kind: 'approve' | 'reject' | 'release' | 'pay' }

export function InstallmentFinancing() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const navigate = useNavigate()
  const [flow, setFlow] = useState<Flow | null>(null)
  const [payAmount, setPayAmount] = useState('')
  const [itemOpen, setItemOpen] = useState(false)
  const [iName, setIName] = useState('')
  const [iBrand, setIBrand] = useState('')
  const [iCategory, setICategory] = useState<InstallmentItem['category']>('Appliances')
  const [iPrice, setIPrice] = useState('')
  const [iTerm, setITerm] = useState('12')
  const [iStock, setIStock] = useState('5')

  const apps = state.installmentApps
  const pending = apps.filter((a) => a.status === 'Submitted')
  const approved = apps.filter((a) => a.status === 'Approved')
  const active = apps.filter((a) => a.status === 'Active')
  const receivables = active.reduce((s, a) => s + a.balance, 0)
  const itemName = (id: string) => installmentItem(state, id)?.name ?? 'Item'
  const memberName = (id: string) => state.members.find((m) => m.id === id)?.name ?? 'Member'

  const execute = () => {
    if (!flow) return
    if (flow.kind === 'approve') {
      dispatch({ type: 'APPROVE_INSTALLMENT', appId: flow.app.id, decision: 'Approved', approver: 'Rebecca V. Tolentino' })
      toast({ tone: 'success', title: 'Application approved', message: 'It is now ready for unit release.' })
    } else if (flow.kind === 'reject') {
      dispatch({ type: 'APPROVE_INSTALLMENT', appId: flow.app.id, decision: 'Rejected', approver: 'Rebecca V. Tolentino', remarks: 'Declined in demo review' })
      toast({ tone: 'warning', title: 'Application rejected', message: 'The member has been notified (demo).' })
    } else if (flow.kind === 'release') {
      dispatch({ type: 'RELEASE_INSTALLMENT', appId: flow.app.id, user: 'Rebecca V. Tolentino' })
      toast({ tone: 'success', title: 'Unit released', message: 'Stock decreased, receivable booked and journal posted.' })
    } else {
      const amount = Number(payAmount) || 0
      dispatch({ type: 'PAY_INSTALLMENT', appId: flow.app.id, amount, orNo: `OR-${450200 + state.ledger.length}`, method: 'Cash' })
      toast({ tone: 'success', title: 'Installment payment posted', message: `${peso(amount)} received · interest and principal allocated.` })
    }
    setFlow(null)
    setPayAmount('')
  }

  return (
    <div>
      <PageHeader
        title="Installment Financing"
        description="In-house installment purchases (appliances, electronics, motorcycles, gadgets) for members, from application to contract and collection."
        badge={<Badge tone="positive" dot>Shared with Member Portal</Badge>}
        meta={<><span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">Loan Management</span><span>·</span><span>Main Office, San Fernando City</span><span>·</span><span>{apps.length} applications</span></>}
        actions={<><Button size="sm" icon={<Plus size={13} />} onClick={() => setItemOpen(true)}>Add Item</Button><Button size="sm" variant="primary" icon={<Store size={13} />} onClick={() => navigate('/member-portal')}>Open Member Portal</Button></>}
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-5">
        <KpiCard label="Applications" value={String(apps.length)} hint="All statuses" icon={<ClipboardCheck size={14} />} tone="default" />
        <KpiCard label="For review" value={String(pending.length)} hint="Awaiting approval" icon={<ClipboardCheck size={14} />} tone="warning" />
        <KpiCard label="Awaiting release" value={String(approved.length)} hint="Approved · not yet booked" icon={<PackageCheck size={14} />} tone="info" />
        <KpiCard label="Active contracts" value={String(active.length)} hint="Booked receivables" icon={<CreditCard size={14} />} tone="positive" />
        <KpiCard label="Receivables" value={peso(receivables, { compact: true })} hint="Outstanding balance" icon={<Wallet size={14} />} tone="default" />
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-brand-100 bg-brand-50/50 px-4 py-2 text-[10.5px] text-brand-900/80">
        <CheckCircle2 size={13} className="text-brand-600" />
        <span className="flex items-center gap-1">Member Portal <ArrowRight size={10} /> ERP approval <ArrowRight size={10} /> Unit release <ArrowRight size={10} /> Receivable + journal <ArrowRight size={10} /> Collections</span>
      </div>

      <Tabs
        tabs={[
          {
            id: 'apps',
            label: 'Applications',
            count: apps.length,
            content: (
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11px]">
                    <thead className="table-head"><tr><th className="px-3 py-1.5">Application</th><th className="px-3 py-1.5">Member</th><th className="px-3 py-1.5">Item</th><th className="px-3 py-1.5 text-right">Financed</th><th className="px-3 py-1.5">Term</th><th className="px-3 py-1.5 text-right">Monthly</th><th className="px-3 py-1.5">Applied</th><th className="px-3 py-1.5">Status</th><th className="px-3 py-1.5 text-right">Action</th></tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {apps.map((a) => (
                        <tr key={a.id} className="hover:bg-slate-50/60">
                          <td className="px-3 py-1.5 font-mono text-[9.5px] text-slate-500">{a.id}{a.contractNo && <span className="block text-[8.5px] text-slate-400">{a.contractNo}</span>}</td>
                          <td className="px-3 py-1.5 text-slate-600">{memberName(a.memberId)}</td>
                          <td className="px-3 py-1.5 text-slate-600">{itemName(a.itemId)}</td>
                          <td className="num px-3 py-1.5 text-right">{peso(a.principal)}</td>
                          <td className="px-3 py-1.5 text-slate-500">{a.term} mo</td>
                          <td className="num px-3 py-1.5 text-right">{peso(a.monthlyAmortization)}</td>
                          <td className="px-3 py-1.5 text-slate-400">{shortDate(a.appliedAt)}</td>
                          <td className="px-3 py-1.5"><Badge>{a.status}</Badge></td>
                          <td className="px-3 py-1.5 text-right">
                            {a.status === 'Submitted' && <span className="flex justify-end gap-1"><Button size="xs" onClick={() => setFlow({ app: a, kind: 'reject' })}>Reject</Button><Button size="xs" variant="success" onClick={() => setFlow({ app: a, kind: 'approve' })}>Approve</Button></span>}
                            {a.status === 'Approved' && <Button size="xs" variant="primary" onClick={() => setFlow({ app: a, kind: 'release' })}>Release unit</Button>}
                            {a.status === 'Active' && <Button size="xs" onClick={() => { setFlow({ app: a, kind: 'pay' }); setPayAmount(String(a.monthlyAmortization)) }}>Post payment</Button>}
                            {(a.status === 'Rejected' || a.status === 'Fully Paid') && <span className="text-[9.5px] text-slate-300">—</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ),
          },
          {
            id: 'catalog',
            label: 'Item catalog',
            count: state.installmentItems.length,
            content: (
              <DataTable
                config={{
                  columns: [
                    { key: 'code', label: 'Item ID', type: 'mono' },
                    { key: 'name', label: 'Item' },
                    { key: 'brand', label: 'Brand' },
                    { key: 'category', label: 'Category' },
                    { key: 'cashPrice', label: 'Cash price', type: 'money', align: 'right' },
                    { key: 'downPaymentPct', label: 'Down payment %', type: 'percent', align: 'right' },
                    { key: 'rate', label: 'Interest %', type: 'percent', align: 'right' },
                    { key: 'maxTerm', label: 'Max term', type: 'number', align: 'right' },
                    { key: 'stock', label: 'Stock', type: 'number', align: 'right' },
                    { key: 'warehouse', label: 'Warehouse' },
                    { key: 'status', label: 'Status', type: 'status' },
                  ],
                  rows: state.installmentItems.map((i) => ({ ...i, code: i.id })),
                  hideAdd: true,
                  readOnly: true,
                  pageSize: 10,
                  filters: [
                    { key: 'category', label: 'Category', options: ['Appliances', 'Electronics', 'Motorcycles', 'Gadgets', 'Furniture'] },
                    { key: 'status', label: 'Status', options: ['Available', 'Out of Stock'] },
                  ],
                  exportName: 'installment-item-catalog',
                }}
              />
            ),
          },
          {
            id: 'contracts',
            label: 'Contracts & receivables',
            count: active.length,
            content: (
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {active.map((a) => {
                  const paid = a.term * a.monthlyAmortization
                  return (
                    <div key={a.id} className="card p-4">
                      <div className="flex items-start justify-between"><div><p className="text-[11.5px] font-semibold text-slate-800">{itemName(a.itemId)}</p><p className="font-mono text-[9px] text-slate-400">{a.contractNo}</p></div><Badge tone="positive">{a.status}</Badge></div>
                      <p className="mt-1 text-[10px] text-slate-500">{memberName(a.memberId)}</p>
                      <div className="mt-2 grid grid-cols-2 gap-2 text-[10px]">
                        <div><p className="text-[8.5px] uppercase tracking-wide text-slate-400">Balance</p><p className="num font-semibold text-slate-700">{peso(a.balance)}</p></div>
                        <div><p className="text-[8.5px] uppercase tracking-wide text-slate-400">Monthly</p><p className="num font-semibold text-slate-700">{peso(a.monthlyAmortization)}</p></div>
                        <div><p className="text-[8.5px] uppercase tracking-wide text-slate-400">Paid to date</p><p className="num font-semibold text-slate-700">{peso(a.paidToDate)}</p></div>
                        <div><p className="text-[8.5px] uppercase tracking-wide text-slate-400">Term</p><p className="font-semibold text-slate-700">{a.term} months</p></div>
                      </div>
                      <div className="mt-2"><Progress value={Math.min(100, (a.paidToDate / (paid || 1)) * 100)} /></div>
                      <div className="mt-2 flex gap-1.5"><Button size="xs" onClick={() => { setFlow({ app: a, kind: 'pay' }); setPayAmount(String(a.monthlyAmortization)) }}>Post payment</Button><Button size="xs" icon={<Wallet size={10} />} onClick={() => navigate('/member-portal')}>View member</Button></div>
                    </div>
                  )
                })}
                {active.length === 0 && <p className="col-span-full rounded-xl border border-dashed border-slate-300 py-10 text-center text-[11px] text-slate-400">No active contracts.</p>}
              </div>
            ),
          },
        ]}
      />

      <Modal
        open={!!flow}
        onClose={() => setFlow(null)}
        title={flow?.kind === 'approve' ? 'Approve installment application?' : flow?.kind === 'reject' ? 'Reject installment application?' : flow?.kind === 'release' ? 'Release unit to member?' : 'Post installment payment'}
        description={flow ? `${flow.app.id} · ${memberName(flow.app.memberId)} · ${itemName(flow.app.itemId)}` : undefined}
        size="sm"
        footer={<><Button onClick={() => setFlow(null)}>Cancel</Button><Button variant={flow?.kind === 'reject' ? 'danger' : 'primary'} onClick={execute}>{flow?.kind === 'approve' ? 'Approve' : flow?.kind === 'reject' ? 'Reject' : flow?.kind === 'release' ? 'Release unit' : 'Post payment'}</Button></>}
      >
        {flow && (
          <div className="space-y-3 text-[11px] text-slate-600">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="flex justify-between"><span className="text-slate-500">Member</span><span className="font-medium">{memberName(flow.app.memberId)}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Item</span><span className="font-medium">{itemName(flow.app.itemId)}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Cash price</span><span className="num">{peso(installmentItem(state, flow.app.itemId)?.cashPrice ?? 0)}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Down payment</span><span className="num">{peso(flow.app.downPayment)}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Financed</span><span className="num font-medium">{peso(flow.app.principal)}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Monthly ({flow.app.term} mo)</span><span className="num">{peso(flow.app.monthlyAmortization)}</span></p>
              {flow.kind === 'pay' && <p className="flex justify-between"><span className="text-slate-500">Current balance</span><span className="num font-medium">{peso(flow.app.balance)}</span></p>}
            </div>
            {flow.kind === 'pay' && <Field label="Amount received (₱)"><input className="field-input num" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} /></Field>}
            {flow.kind === 'release' && <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[10px] text-amber-800">Releasing will deduct one unit from stock, book an installment receivable and post a balanced journal entry. This can only happen once.</p>}
            {flow.kind === 'reject' && <p className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-[10px] text-rose-700">The member will see the rejected status in the Member Portal.</p>}
          </div>
        )}
      </Modal>

      <Modal
        open={itemOpen}
        onClose={() => setItemOpen(false)}
        title="Add installment item"
        description="New catalog items become available in the Member Hub Installment Shop."
        size="md"
        footer={<><Button onClick={() => setItemOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => { if (!iName.trim() || (Number(iPrice) || 0) <= 0) { toast({ tone: 'error', title: 'Complete the item', message: 'Name and cash price are required.' }); return } dispatch({ type: 'ADD_INSTALLMENT_ITEM', item: { name: iName, brand: iBrand || 'Loft Select', category: iCategory, cashPrice: Number(iPrice) || 0, downPaymentPct: 20, rate: 12, maxTerm: Number(iTerm) || 12, stock: Number(iStock) || 0, warehouse: 'Main Warehouse', specs: 'Added from the ERP demo', status: 'Available' } }); toast({ tone: 'success', title: 'Item added', message: 'Visible in the Member Hub installment shop (demo).' }); setItemOpen(false); setIName(''); setIPrice('') }}>Add item</Button></>}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Item name" required><input className="field-input" value={iName} onChange={(e) => setIName(e.target.value)} placeholder="e.g. Air Conditioner 1HP" /></Field></div>
          <Field label="Brand"><input className="field-input" value={iBrand} onChange={(e) => setIBrand(e.target.value)} placeholder="e.g. Carrier" /></Field>
          <Field label="Category"><select className="field-input" value={iCategory} onChange={(e) => setICategory(e.target.value as InstallmentItem['category'])}>{['Appliances', 'Electronics', 'Motorcycles', 'Gadgets', 'Furniture'].map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Cash price (₱)" required><input className="field-input num" value={iPrice} onChange={(e) => setIPrice(e.target.value)} /></Field>
          <Field label="Maximum term (months)"><select className="field-input" value={iTerm} onChange={(e) => setITerm(e.target.value)}>{[6, 12, 18, 24, 36].map((t) => <option key={t}>{t}</option>)}</select></Field>
          <Field label="Stock quantity"><input className="field-input num" value={iStock} onChange={(e) => setIStock(e.target.value)} /></Field>
        </div>
        <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[10px] text-amber-800">DEMO: 20% down payment and 12% interest are applied by default. No real unit is released.</p>
      </Modal>
    </div>
  )
}
