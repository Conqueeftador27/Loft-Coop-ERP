import { CalendarDays, CheckCircle2, ChevronDown, ClipboardCheck, Download, FileBarChart2, PackageX, Printer, Receipt, ShieldCheck, Wallet2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { COOP } from '../data/demo'
import { csvDownload, longDate, peso, shortDate } from '../lib/format'
import { BRANCH_OPTIONS, DEFAULT_FILTERS, PERIOD_OPTIONS, filterReport, filterSummary, filterTable, scaleChart, scaleKpi } from '../lib/reportFilters'
import type { FilterState } from '../lib/reportFilters'
import type { ChartSpec } from './Charts'
import { ChartCard } from './Charts'
import type { Row, TableConfig } from './DataTable'
import { DataTable } from './DataTable'
import { Badge, Button, ConfirmDialog, DemoTag, Field, KpiCard, Modal, Tabs, useToast } from './ui'

export type KpiDef = { label: string; value: string; delta?: string; trend?: 'up' | 'down' | 'flat'; hint?: string; tone?: 'default' | 'positive' | 'warning' | 'danger' | 'info' | 'neutral' }

export type PanelDef = {
  title: string
  subtitle?: string
  icon?: 'calendar' | 'check' | 'alert' | 'clock' | 'stock' | 'shield'
  items: { title: string; meta?: string; badge?: string; tone?: 'positive' | 'warning' | 'danger' | 'info' | 'neutral' }[]
  footer?: string
}

export type ReportColumn = { label: string; align?: 'left' | 'right' | 'center'; type?: 'money' | 'number' | 'text' | 'date'; bold?: boolean; indent?: number }

export type ReportConfig = {
  title: string
  subtitle?: string
  period?: string
  meta?: { label: string; value: string }[]
  columns: ReportColumn[]
  rows: (string | number)[][]
  totals?: (string | number)[]
  sections?: { heading: string; rows: (string | number)[][]; total?: (string | number)[] }[]
  notes?: string[]
  signatures?: string[]
}

export type PageConfig = {
  path: string
  title: string
  description: string
  group: string
  kpis?: KpiDef[]
  charts?: ChartSpec[]
  table?: TableConfig
  tabs?: { label: string; table?: TableConfig; content?: ReactNode }[]
  report?: ReportConfig
  panels?: PanelDef[]
  extra?: ReactNode
  notice?: ReactNode
  actions?: ('payment' | 'approve' | 'report' | 'print' | 'new')[]
}

/* ------------------------------- Page header ------------------------------- */

export function PageHeader({ title, description, actions, badge, meta }: { title: string; description?: string; actions?: ReactNode; badge?: ReactNode; meta?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-[19px] font-semibold tracking-[-0.01em] text-slate-900">{title}</h1>
          {badge}
        </div>
        {description && <p className="mt-0.5 max-w-3xl text-[12.5px] leading-relaxed text-slate-500">{description}</p>}
        {meta && <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10.5px] text-slate-400">{meta}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-1.5">{actions}</div>}
    </div>
  )
}

/* -------------------------------- KPI grid --------------------------------- */

const kpiCols: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-2 md:grid-cols-3',
  4: 'grid-cols-2 xl:grid-cols-4',
  5: 'grid-cols-2 md:grid-cols-3 xl:grid-cols-5',
  6: 'grid-cols-2 md:grid-cols-3 xl:grid-cols-6',
}

function KpiGrid({ kpis }: { kpis: KpiDef[] }) {
  return (
    <div className={`mb-4 grid gap-2.5 ${kpiCols[Math.min(kpis.length, 6)] ?? kpiCols[5]}`}>
      {kpis.map((k) => (
        <KpiCard key={k.label} {...k} />
      ))}
    </div>
  )
}

/* --------------------------------- Panels ---------------------------------- */

const panelIcons = { calendar: CalendarDays, check: CheckCircle2, alert: PackageX, clock: ShieldCheck, stock: PackageX, shield: ShieldCheck }

function PanelCard({ panel }: { panel: PanelDef }) {
  const Icon = panelIcons[panel.icon ?? 'check']
  return (
    <div className="card flex flex-col p-4">
      <div className="mb-2.5 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[12.5px] font-semibold text-slate-900">{panel.title}</h3>
          {panel.subtitle && <p className="mt-0.5 text-[10.5px] text-slate-500">{panel.subtitle}</p>}
        </div>
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-50 text-slate-400 ring-1 ring-inset ring-slate-200">
          <Icon size={12} />
        </span>
      </div>
      <div className="flex-1 divide-y divide-slate-50">
        {panel.items.map((item, i) => (
          <div key={i} className="flex items-start justify-between gap-3 py-2 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <p className="truncate text-[11.5px] font-medium text-slate-700">{item.title}</p>
              {item.meta && <p className="mt-0.5 text-[10px] text-slate-400">{item.meta}</p>}
            </div>
            {item.badge && <Badge tone={item.tone}>{item.badge}</Badge>}
          </div>
        ))}
      </div>
      {panel.footer && <button className="mt-2.5 border-t border-slate-100 pt-2 text-left text-[10.5px] font-medium text-brand-600 hover:underline">{panel.footer}</button>}
    </div>
  )
}

/* ------------------------------- Report view ------------------------------- */

function ReportDocument({ report, compact = false }: { report: ReportConfig; compact?: boolean }) {
  const renderValue = (v: string | number, col: ReportColumn) => {
    if (typeof v === 'number') {
      if (col.type === 'money') return peso(v)
      return v.toLocaleString('en-PH', { minimumFractionDigits: col.type === 'number' ? 2 : 0, maximumFractionDigits: 2 })
    }
    return v
  }
  return (
    <div className={`print-doc bg-white ${compact ? '' : 'px-6 py-5 sm:px-10 sm:py-7'}`}>
      <div className="flex items-start justify-between gap-4 border-b-2 border-navy-900 pb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-[16px] font-black text-white">L</div>
          <div>
            <p className="text-[12px] font-bold tracking-wide text-navy-900">{COOP.name}</p>
            <p className="text-[9.5px] text-slate-500">{COOP.address}</p>
            <p className="text-[9.5px] text-slate-500">TIN {COOP.tin} · Registration No. {COOP.regNo}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-400">Demo document</p>
          <p className="text-[9.5px] text-slate-400">{shortDate('2025-12-31')}</p>
        </div>
      </div>

      <div className="mt-4 text-center">
        <h2 className="text-[14px] font-bold uppercase tracking-[0.08em] text-slate-900">{report.title}</h2>
        {report.subtitle && <p className="mt-0.5 text-[10.5px] text-slate-500">{report.subtitle}</p>}
        {report.period && <p className="mt-0.5 text-[10px] font-medium text-slate-600">{report.period}</p>}
      </div>

      {report.meta && (
        <div className="mt-3 flex flex-wrap justify-between gap-x-8 gap-y-1 border-y border-slate-200 bg-slate-50/60 px-3 py-1.5 text-[9.5px] text-slate-500">
          {report.meta.map((m) => (
            <span key={m.label}>
              {m.label}: <span className="font-medium text-slate-700">{m.value}</span>
            </span>
          ))}
        </div>
      )}

      <table className="mt-3 w-full border-collapse text-[10.5px]">
        <thead>
          <tr className="border-b border-slate-300 text-[9px] uppercase tracking-wide text-slate-500">
            {report.columns.map((c) => (
              <th key={c.label} className={`py-1.5 font-semibold ${c.align === 'right' ? 'text-right' : c.align === 'center' ? 'text-center' : 'text-left'}`}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {report.rows.map((row, i) => (
            <tr key={i} className="border-b border-slate-100">
              {row.map((v, j) => {
                const col = report.columns[j] ?? { label: '' }
                return (
                  <td key={j} className={`py-[5px] ${col.align === 'right' ? 'text-right num' : col.align === 'center' ? 'text-center' : ''} ${col.bold ? 'font-semibold' : ''} ${col.type === 'money' || col.type === 'number' ? 'num' : ''} text-slate-700`}>
                    <span style={{ paddingLeft: col.indent ? col.indent * 12 : 0 }}>{renderValue(v, col)}</span>
                  </td>
                )
              })}
            </tr>
          ))}
          {report.totals && (
            <tr className="border-y-2 border-navy-900/70 bg-slate-50 font-semibold text-slate-900">
              {report.totals.map((v, j) => {
                const col = report.columns[j] ?? { label: '' }
                return (
                  <td key={j} className={`py-1.5 ${col.align === 'right' ? 'text-right num' : ''}`}>
                    {renderValue(v, col)}
                  </td>
                )
              })}
            </tr>
          )}
        </tbody>
      </table>

      {report.sections?.map((s) => (
        <div key={s.heading} className="mt-4">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-slate-700">{s.heading}</p>
          <table className="w-full border-collapse text-[10.5px]">
            <tbody>
              {s.rows.map((row, i) => (
                <tr key={i} className="border-b border-slate-100">
                  {row.map((v, j) => {
                    const col = report.columns[j] ?? { label: '' }
                    return (
                      <td key={j} className={`py-[4px] text-slate-700 ${col.align === 'right' ? 'text-right num' : ''}`}>
                        {renderValue(v, col)}
                      </td>
                    )
                  })}
                </tr>
              ))}
              {s.total && (
                <tr className="border-b border-slate-300 font-semibold text-slate-900">
                  {s.total.map((v, j) => (
                    <td key={j} className="py-[5px] text-right num">{typeof v === 'number' ? peso(v) : v}</td>
                  ))}
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ))}

      {report.notes && (
        <div className="mt-4 border-t border-slate-200 pt-2">
          <p className="text-[8.5px] font-semibold uppercase tracking-wide text-slate-400">Notes</p>
          {report.notes.map((n) => (
            <p key={n} className="mt-0.5 text-[9px] leading-relaxed text-slate-500">• {n}</p>
          ))}
        </div>
      )}

      {report.signatures && (
        <div className="mt-6 grid grid-cols-3 gap-6">
          {report.signatures.map((s) => (
            <div key={s}>
              <div className="border-t border-slate-400 pt-1 text-center">
                <p className="text-[9px] font-medium text-slate-700">{s}</p>
                <p className="text-[8px] text-slate-400">Prepared / reviewed by</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="mt-4 text-center text-[8px] uppercase tracking-wider text-slate-300">Demo document · Not an official BIR document or audited financial statement</p>
    </div>
  )
}

/* ------------------------------ Payment modal ------------------------------ */

function PaymentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast()
  const [step, setStep] = useState<'form' | 'receipt'>('form')
  const [amount, setAmount] = useState('6643.81')
  const [member, setMember] = useState('Maria Elena B. Dela Cruz')
  const [method, setMethod] = useState('Cash')
  return (
    <Modal
      open={open}
      onClose={() => {
        onClose()
        setTimeout(() => setStep('form'), 200)
      }}
      title={step === 'form' ? 'Process payment' : 'Payment receipt'}
      description={step === 'form' ? 'Post a loan or savings payment. Simulated in demo mode.' : 'Demo receipt · no funds were moved.'}
      size="sm"
      footer={
        step === 'form' ? (
          <>
            <Button onClick={onClose}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                setStep('receipt')
                toast({ tone: 'success', title: 'Payment posted (demo)', message: 'Official receipt OR-448205 generated.' })
              }}
            >
              Post payment
            </Button>
          </>
        ) : (
          <>
            <Button icon={<Printer size={13} />} onClick={() => toast({ tone: 'info', title: 'Print preview', message: 'Receipt printing is simulated.' })}>Print</Button>
            <Button variant="primary" onClick={() => { onClose(); setTimeout(() => setStep('form'), 200) }}>Done</Button>
          </>
        )
      }
    >
      {step === 'form' ? (
        <div className="space-y-3">
          <Field label="Member / payer">
            <select className="field-input" value={member} onChange={(e) => setMember(e.target.value)}>
              {['Maria Elena B. Dela Cruz', 'Juan P. Santos', 'Ana Marie C. Rosario', 'Emmanuel D. Padilla', 'Teresita Q. Abad'].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Amount (₱)">
              <input className="field-input num" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </Field>
            <Field label="Payment method">
              <select className="field-input" value={method} onChange={(e) => setMethod(e.target.value)}>
                {['Cash', 'Check', 'Bank transfer', 'GCash (demo)'].map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Apply to">
            <select className="field-input">
              <option>Loan payment · LN-2025-0418</option>
              <option>Regular savings · SA-0001-018</option>
              <option>Share capital · SC-0001</option>
            </select>
          </Field>
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
            <span className="font-semibold">DEMO OPERATION.</span> No payment gateway is connected; the receipt is a visual simulation.
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-slate-300 p-4 font-mono text-[11px] leading-relaxed text-slate-700">
          <div className="text-center">
            <p className="font-sans text-[12px] font-bold">{COOP.name}</p>
            <p className="text-[9px] text-slate-500">{COOP.location}</p>
            <p className="mt-1 text-[10px] font-semibold tracking-widest">OFFICIAL RECEIPT (DEMO)</p>
          </div>
          <div className="my-2 border-t border-dashed border-slate-300" />
          <p>OR No.: OR-448205</p>
          <p>Date: {longDate('2025-12-05')}</p>
          <p>Received from: {member}</p>
          <p>Method: {method}</p>
          <p className="mt-1 text-[13px] font-bold">Amount: {peso(Number(amount) || 0)}</p>
          <p className="text-[9px] text-slate-500">For: Loan payment · LN-2025-0418</p>
          <div className="my-2 border-t border-dashed border-slate-300" />
          <p className="text-[9px]">Received by: Marlon T. Cabrera · Cashier</p>
          <p className="mt-2 text-center text-[8px] text-slate-400">DEMO RECEIPT · NOT VALID FOR TAX PURPOSES</p>
        </div>
      )}
    </Modal>
  )
}

/* -------------------------------- Module page ------------------------------ */

export function ModulePage({ config }: { config: PageConfig }) {
  const toast = useToast()
  const [payOpen, setPayOpen] = useState(false)
  const [approveOpen, setApproveOpen] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const actions = config.actions ?? []
  const hasReport = !!config.report

  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo<FilterState>(
    () => ({
      period: searchParams.get('period') ?? DEFAULT_FILTERS.period,
      branch: searchParams.get('branch') ?? DEFAULT_FILTERS.branch,
    }),
    [searchParams],
  )
  const [draft, setDraft] = useState<FilterState>(filters)
  useEffect(() => setDraft(filters), [filters])

  const filteredReport = useMemo(() => (config.report ? filterReport(config.report, filters) : null), [config.report, filters])
  const factor = filteredReport?.factor ?? 1
  const viewKpis = useMemo(() => config.kpis?.map((k) => scaleKpi(k, factor)), [config.kpis, factor])
  const viewCharts = useMemo(() => config.charts?.map((c) => scaleChart(c, factor)), [config.charts, factor])
  const viewTable = useMemo(() => (config.table ? filterTable(config.table, filters) : undefined), [config.table, filters])
  const viewTabs = useMemo(
    () => config.tabs?.map((t) => ({ ...t, table: t.table ? filterTable(t.table, filters) : undefined })),
    [config.tabs, filters],
  )
  const activeChips = filterSummary(filters)

  const updateFilter = (patch: Partial<FilterState>) => {
    const next = { ...draft, ...patch }
    setDraft(next)
    const params = new URLSearchParams(searchParams)
    if (next.period !== DEFAULT_FILTERS.period) params.set('period', next.period)
    else params.delete('period')
    if (next.branch !== 'ALL') params.set('branch', next.branch)
    else params.delete('branch')
    setSearchParams(params, { replace: true })
  }

  const resetFilters = () => {
    setDraft(DEFAULT_FILTERS)
    const next = new URLSearchParams(searchParams)
    next.delete('period')
    next.delete('branch')
    setSearchParams(next, { replace: true })
  }

  return (
    <div>
      <PageHeader
        title={config.title}
        description={config.description}
        badge={<DemoTag />}
        meta={
          <>
            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">{config.group}</span>
            <span>·</span>
            <span>Main Office, San Fernando City</span>
            <span>·</span>
            <span>As of Dec 19, 2026</span>
          </>
        }
        actions={
          <>
            {actions.includes('payment') && (
              <Button variant="primary" size="sm" icon={<Wallet2 size={13.5} />} onClick={() => setPayOpen(true)}>Process Payment</Button>
            )}
            {actions.includes('approve') && (
              <Button variant="primary" size="sm" icon={<ClipboardCheck size={13.5} />} onClick={() => setApproveOpen(true)}>Approve Request</Button>
            )}
            {actions.includes('report') && hasReport && (
              <Button size="sm" icon={<FileBarChart2 size={13.5} />} onClick={() => setPreviewOpen(true)}>Generate Report</Button>
            )}
            {actions.includes('print') && hasReport && (
              <Button size="sm" icon={<Printer size={13.5} />} onClick={() => setPreviewOpen(true)}>Print Preview</Button>
            )}
            {actions.includes('new') && config.table && (
              <Button variant="primary" size="sm" onClick={() => toast({ tone: 'info', title: 'Use the table toolbar', message: 'Click “Add New” inside the table to open the record form.' })}>New Record</Button>
            )}
          </>
        }
      />

      {config.notice && <div className="mb-4">{config.notice}</div>}
      {viewKpis && <KpiGrid kpis={viewKpis} />}

      {viewCharts && viewCharts.length > 0 && (
        <div className={`mb-4 grid gap-3 ${viewCharts.length === 1 ? '' : 'lg:grid-cols-2'}`}>
          {viewCharts.map((c) => (
            <ChartCard key={c.title} spec={c} />
          ))}
        </div>
      )}

      {config.report && filteredReport && (
        <div className="card mb-4 overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50/60 px-3.5 py-2.5">
            <span className="text-[11px] font-semibold text-slate-600">Report filters</span>
            <select value={draft.period} onChange={(e) => updateFilter({ period: e.target.value })} className="h-7 rounded-md border border-slate-200 bg-white px-2 text-[11px] text-slate-600 outline-none focus:border-brand-400">
              {PERIOD_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <select value={draft.branch} onChange={(e) => updateFilter({ branch: e.target.value })} className="h-7 max-w-[210px] rounded-md border border-slate-200 bg-white px-2 text-[11px] text-slate-600 outline-none focus:border-brand-400">
              {BRANCH_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-medium text-emerald-700"><span className="h-1 w-1 rounded-full bg-emerald-500" /> Live</span>
            <Button size="xs" variant="ghost" onClick={resetFilters} disabled={activeChips.length === 0}>Reset</Button>
            <div className="ml-auto flex gap-1.5">
              <Button size="xs" icon={<Download size={12} />} onClick={() => {
                const rep = filteredReport.report
                csvDownload(
                  `${rep.title.replace(/\W+/g, '-').toLowerCase()}-${filters.branch.toLowerCase()}-${filters.period}.csv`,
                  rep.columns.map((c) => c.label),
                  rep.rows.map((r) => r.map(String)),
                )
                toast({ tone: 'success', title: 'CSV exported', message: 'The filtered report view was exported.' })
              }}>CSV</Button>
              <Button size="xs" icon={<Printer size={12} />} onClick={() => setPreviewOpen(true)}>Print</Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 px-3.5 py-1.5 text-[10px]">
            <span className="text-slate-400">View:</span>
            {activeChips.length === 0 ? (
              <span className="text-slate-400">Consolidated · default period</span>
            ) : (
              activeChips.map((chip) => (
                <span key={chip} className="rounded-full border border-brand-200 bg-brand-50 px-2 py-0.5 font-medium text-brand-700">{chip}</span>
              ))
            )}
            {filteredReport.scaled && <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-medium text-amber-700">demo allocation</span>}
            {filteredReport.dimensionFiltered && <span className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 font-medium text-sky-700">rows filtered</span>}
            <span className="ml-auto text-slate-400">Applies to document · print preview · CSV</span>
          </div>
          <div className="overflow-x-auto">
            <ReportDocument report={filteredReport.report} />
          </div>
        </div>
      )}

      {config.tabs && (
        <Tabs
          tabs={(viewTabs ?? config.tabs).map((t) => ({
            id: t.label,
            label: t.label,
            content: t.table ? <DataTable config={t.table} /> : t.content,
          }))}
        />
      )}

      {config.table && !config.tabs && <DataTable config={viewTable ?? config.table} />}

      {config.panels && config.panels.length > 0 && (
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {config.panels.map((p) => (
            <PanelCard key={p.title} panel={p} />
          ))}
        </div>
      )}

      {config.extra}

      <PaymentModal open={payOpen} onClose={() => setPayOpen(false)} />

      <ConfirmDialog
        open={approveOpen}
        onClose={() => setApproveOpen(false)}
        onConfirm={() => toast({ tone: 'success', title: 'Request approved (demo)', message: 'The approval was recorded with your demo identity.' })}
        title="Approve this request?"
        confirmLabel="Approve request"
        tone="success"
        message={
          <div className="space-y-2">
            <p>You are about to approve the highest-priority pending request in this queue.</p>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-[12px]">
              <p className="flex justify-between"><span className="text-slate-500">Reference</span><span className="font-mono">AP-1042</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Type</span><span className="font-medium">Loan Application</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Amount</span><span className="num font-medium">{peso(220000)}</span></p>
              <p className="flex justify-between"><span className="text-slate-500">Requester</span><span>Jocelyn R. Fernandez</span></p>
            </div>
            <p className="text-[11px] text-slate-400">This is a simulated workflow action. A real approval would notify the next approver.</p>
          </div>
        }
      />

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Print preview"
        description="Formal document preview · Demo"
        size="lg"
        footer={
          <>
            <Button onClick={() => setPreviewOpen(false)}>Close</Button>
            <Button
              variant="primary"
              icon={<Printer size={13} />}
              onClick={() => {
                toast({ tone: 'success', title: 'Print dialog (demo)', message: 'The document preview was sent to the printer simulation.' })
                setPreviewOpen(false)
              }}
            >
              Print document
            </Button>
          </>
        }
      >
        <div className="print-area rounded-md border border-slate-200 shadow-sm">
          {filteredReport ? <ReportDocument report={filteredReport.report} compact /> : <p className="p-6 text-sm text-slate-500">No printable report configured for this screen.</p>}
        </div>
      </Modal>
    </div>
  )
}

/* ----------------------------- Small helpers ------------------------------ */

export function MiniStat({ label, value, tone = 'text-slate-900' }: { label: string; value: string; tone?: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wide text-slate-400">{label}</p>
      <p className={`num text-[15px] font-semibold ${tone}`}>{value}</p>
    </div>
  )
}

export function FilterChip({ children, active = false }: { children: ReactNode; active?: boolean }) {
  return <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] ${active ? 'border-brand-200 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-500'}`}>{children}</span>
}

export function TableActionBar({ children }: { children: ReactNode }) {
  return <div className="mb-2 flex flex-wrap items-center gap-2">{children}</div>
}

export function PeriodSelect() {
  return (
    <div className="relative">
      <select className="h-8 appearance-none rounded-lg border border-slate-200 bg-white pl-2.5 pr-7 text-[12px] text-slate-600">
        <option>December 2025</option>
        <option>November 2025</option>
        <option>Q4 2025</option>
        <option>FY 2025</option>
      </select>
      <ChevronDown size={12} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400" />
    </div>
  )
}

export function ReceiptIcon() {
  return <Receipt size={14} />
}

export type { Row }
