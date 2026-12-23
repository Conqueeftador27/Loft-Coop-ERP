import { Coins, Plus } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '../components/ModulePage'
import { Badge, Button, Field, KpiCard, Modal, useToast } from '../components/ui'
import { peso } from '../lib/format'
import { useDemo } from '../store/demoStore'
import type { LoanProduct } from '../store/demoStore'

const EMPTY = { name: '', rate: '12', term: '24', min: '10000', max: '500000', status: 'Active' }

export function LoanProductsLive() {
  const { state, dispatch } = useDemo()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [edit, setEdit] = useState<LoanProduct | null>(null)
  const [form, setForm] = useState(EMPTY)
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))

  const openNew = () => {
    setEdit(null)
    setForm(EMPTY)
    setOpen(true)
  }
  const openEdit = (p: LoanProduct) => {
    setEdit(p)
    setForm({ name: p.name, rate: String(p.rate), term: String(p.term), min: String(p.min), max: String(p.max), status: p.status })
    setOpen(true)
  }

  const save = () => {
    if (!form.name.trim()) {
      toast({ tone: 'error', title: 'Product name required' })
      return
    }
    const payload = { name: form.name, rate: Number(form.rate) || 0, term: Number(form.term) || 0, min: Number(form.min) || 0, max: Number(form.max) || 0 }
    if (edit) {
      dispatch({ type: 'UPDATE_LOAN_PRODUCT', code: edit.code, patch: { ...payload, status: form.status } })
      toast({ tone: 'success', title: 'Loan product updated', message: `${form.name} · ${payload.rate}% · ${payload.term} months` })
    } else {
      dispatch({ type: 'ADD_LOAN_PRODUCT', product: payload })
      toast({ tone: 'success', title: 'Loan product created', message: 'It is now available in member loan forms (demo).' })
    }
    setOpen(false)
  }

  const active = state.loanProducts.filter((p) => p.status === 'Active').length
  const portfolio = state.loanProducts.reduce((s, p) => s + p.portfolio, 0)

  return (
    <div>
      <PageHeader
        title="Loan Products"
        description="Loan types, rates and terms offered to members. Changes apply to the Member Portal loan forms."
        badge={<Badge tone="positive" dot>Shared with Member Portal</Badge>}
        meta={<><span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">Loan Management</span><span>·</span><span>{state.loanProducts.length} products</span></>}
        actions={<Button size="sm" variant="primary" icon={<Plus size={13} />} onClick={openNew}>New Loan Product</Button>}
      />

      <div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        <KpiCard label="Loan products" value={String(state.loanProducts.length)} hint={`${active} active`} icon={<Coins size={14} />} tone="default" />
        <KpiCard label="Average rate" value={`${(state.loanProducts.reduce((s, p) => s + p.rate, 0) / (state.loanProducts.length || 1)).toFixed(1)}%`} hint="Weighted by product" icon={<Coins size={14} />} tone="info" />
        <KpiCard label="Portfolio" value={peso(portfolio, { compact: true })} hint="Across products" icon={<Coins size={14} />} tone="positive" />
        <KpiCard label="Loan accounts" value={String(state.loanProducts.reduce((s, p) => s + p.count, 0))} hint="Demo counts" icon={<Coins size={14} />} tone="default" />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-left text-[11px]">
          <thead className="table-head"><tr><th className="px-4 py-1.5">Code</th><th className="px-3 py-1.5">Loan product</th><th className="px-3 py-1.5 text-right">Rate</th><th className="px-3 py-1.5 text-right">Term</th><th className="px-3 py-1.5 text-right">Minimum</th><th className="px-3 py-1.5 text-right">Maximum</th><th className="px-3 py-1.5 text-right">Accounts</th><th className="px-3 py-1.5 text-right">Portfolio</th><th className="px-3 py-1.5">Status</th><th className="px-3 py-1.5 text-right">Action</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {state.loanProducts.map((p) => (
              <tr key={p.code} className="hover:bg-slate-50/60">
                <td className="px-4 py-2 font-mono text-[9.5px] text-slate-500">{p.code}</td>
                <td className="px-3 py-2 font-medium text-slate-700">{p.name}</td>
                <td className="num px-3 py-2 text-right">{p.rate}%</td>
                <td className="num px-3 py-2 text-right">{p.term} mo</td>
                <td className="num px-3 py-2 text-right">{peso(p.min)}</td>
                <td className="num px-3 py-2 text-right">{peso(p.max)}</td>
                <td className="num px-3 py-2 text-right">{p.count}</td>
                <td className="num px-3 py-2 text-right">{peso(p.portfolio, { compact: true })}</td>
                <td className="px-3 py-2"><Badge tone={p.status === 'Active' ? 'positive' : 'neutral'}>{p.status}</Badge></td>
                <td className="px-3 py-2 text-right"><Button size="xs" onClick={() => openEdit(p)}>Edit</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={edit ? 'Edit loan product' : 'New loan product'} description="Rates and limits are demo values." size="md" footer={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" onClick={save}>{edit ? 'Save changes' : 'Create product'}</Button></>}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2"><Field label="Product name" required><input className="field-input" value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Education Loan" /></Field></div>
          <Field label="Interest rate (% p.a.)"><input className="field-input num" value={form.rate} onChange={(e) => set({ rate: e.target.value })} /></Field>
          <Field label="Maximum term (months)"><input className="field-input num" value={form.term} onChange={(e) => set({ term: e.target.value })} /></Field>
          <Field label="Minimum amount (₱)"><input className="field-input num" value={form.min} onChange={(e) => set({ min: e.target.value })} /></Field>
          <Field label="Maximum amount (₱)"><input className="field-input num" value={form.max} onChange={(e) => set({ max: e.target.value })} /></Field>
          {edit && <Field label="Status"><select className="field-input" value={form.status} onChange={(e) => set({ status: e.target.value })}><option>Active</option><option>Inactive</option></select></Field>}
        </div>
        <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[10px] text-amber-800">DEMO: products are stored in the shared demo dataset. Inactive products are hidden from member loan forms.</p>
      </Modal>
    </div>
  )
}
