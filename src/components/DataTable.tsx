import { ChevronDown, ChevronUp, Download, ExternalLink, Filter, MoreHorizontal, Pencil, Plus, Printer, Search, Trash2, Eye, ArrowUpDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { csvDownload, peso, shortDate } from '../lib/format'
import { Avatar, Badge, Button, ConfirmDialog, Drawer, Dropdown, EmptyState, Field, MenuItem, Modal, Pagination, useToast } from './ui'

export type Row = { id: string; [key: string]: unknown }

export type Column = {
  key: string
  label: string
  type?: 'text' | 'status' | 'money' | 'number' | 'date' | 'member' | 'mono' | 'percent'
  align?: 'left' | 'right' | 'center'
  sortable?: boolean
  render?: (row: Row) => ReactNode
  className?: string
}

export type FormField = {
  name: string
  label: string
  type?: 'text' | 'number' | 'date' | 'select' | 'textarea' | 'checkbox' | 'email' | 'tel'
  options?: string[]
  required?: boolean
  placeholder?: string
  span?: 1 | 2
  defaultValue?: string | number
  hint?: string
}

export type FilterConfig = { key: string; label: string; options: string[] }

export type ExtraAction = { label: string; onClick: (row: Row) => void; danger?: boolean; icon?: ReactNode }

export type TableConfig = {
  columns: Column[]
  rows: Row[]
  filters?: FilterConfig[]
  addLabel?: string
  formFields?: FormField[]
  pageSize?: number
  searchKeys?: string[]
  exportName?: string
  extraActions?: ExtraAction[]
  rowLink?: { label: string; to: (row: Row) => string }
  readOnly?: boolean
  hideAdd?: boolean
  dense?: boolean
}

const cellValue = (row: Row, col: Column) => {
  const raw = row[col.key]
  if (col.render) return col.render(row)
  if (raw === undefined || raw === null || raw === '') return <span className="text-slate-300">—</span>
  switch (col.type) {
    case 'status':
      return <Badge>{String(raw)}</Badge>
    case 'money':
      return <span className="num">{peso(Number(raw))}</span>
    case 'number':
      return <span className="num">{Number(raw).toLocaleString('en-PH')}</span>
    case 'percent':
      return <span className="num">{Number(raw).toFixed(1)}%</span>
    case 'date':
      return <span className="whitespace-nowrap">{shortDate(String(raw))}</span>
    case 'member':
      return (
        <span className="flex items-center gap-2">
          <Avatar name={String(raw)} size="xs" />
          <span className="whitespace-nowrap font-medium text-slate-700">{String(raw)}</span>
        </span>
      )
    case 'mono':
      return <span className="font-mono text-[11.5px] text-slate-600">{String(raw)}</span>
    default:
      return <span className="whitespace-nowrap">{String(raw)}</span>
  }
}

const rawText = (row: Row, col: Column) => {
  const v = row[col.key]
  if (col.type === 'money') return peso(Number(v))
  if (col.type === 'date' && v) return shortDate(String(v))
  return v === undefined || v === null ? '' : String(v)
}

const normalizeRows = (rows: Row[]): Row[] => rows.map((r, i) => (r.id ? r : { ...r, id: `ROW-${i + 1}` }))

export function DataTable({ config }: { config: TableConfig }) {
  const toast = useToast()
  const navigate = useNavigate()
  const [rows, setRows] = useState<Row[]>(() => normalizeRows(config.rows))
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<Record<string, string>>({})
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null)
  const [page, setPage] = useState(1)
  const [addOpen, setAddOpen] = useState(false)
  const [editRow, setEditRow] = useState<Row | null>(null)
  const [viewRow, setViewRow] = useState<Row | null>(null)
  const [deleteRow, setDeleteRow] = useState<Row | null>(null)
  const pageSize = config.pageSize ?? 8

  useEffect(() => {
    setRows(normalizeRows(config.rows))
    setPage(1)
  }, [config.rows])

  const searchKeys = config.searchKeys ?? config.columns.map((c) => c.key)

  const filtered = useMemo(() => {
    let out = rows
    if (query.trim()) {
      const q = query.toLowerCase()
      out = out.filter((r) => searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(q)))
    }
    for (const [key, value] of Object.entries(filters)) {
      if (value) out = out.filter((r) => String(r[key]) === value)
    }
    if (sort) {
      out = [...out].sort((a, b) => {
        const av = a[sort.key]
        const bv = b[sort.key]
        const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av ?? '').localeCompare(String(bv ?? ''))
        return sort.dir === 'asc' ? cmp : -cmp
      })
    }
    return out
  }, [rows, query, filters, sort, searchKeys])

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pages)
  const pageRows = filtered.slice((current - 1) * pageSize, current * pageSize)

  const toggleSort = (key: string) =>
    setSort((s) => (s?.key !== key ? { key, dir: 'asc' } : s.dir === 'asc' ? { key, dir: 'desc' } : null))

  const exportCsv = () => {
    csvDownload(
      `${config.exportName ?? 'export'}.csv`,
      config.columns.filter((c) => !c.render).map((c) => c.label),
      filtered.map((r) => config.columns.filter((c) => !c.render).map((c) => rawText(r, c))),
    )
    toast({ tone: 'success', title: 'Export ready', message: `${filtered.length} records exported to CSV (demo).` })
  }

  const fields = config.formFields ?? config.columns.filter((c) => !c.render && c.type !== 'member').map((c) => ({ name: c.key, label: c.label, type: c.type === 'date' ? 'date' : c.type === 'money' || c.type === 'number' ? 'number' : 'text' }) as FormField)

  const handleSave = (values: Record<string, string>, mode: 'add' | 'edit') => {
    if (mode === 'add') {
      const row: Row = { ...values, id: values.id || `NEW-${String(Date.now()).slice(-5)}` }
      setRows((r) => [row, ...r])
      toast({ tone: 'success', title: `${config.addLabel ?? 'Record'} saved`, message: 'Created in demo mode. Nothing was sent to a server.' })
    } else if (editRow) {
      setRows((r) => r.map((x) => (x.id === editRow.id ? { ...x, ...values } : x)))
      toast({ tone: 'success', title: 'Changes saved', message: 'Record updated in this demo session.' })
    }
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-3.5 py-2.5">
        <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            placeholder="Search records…"
            className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50/60 pl-8 pr-2.5 text-[12.5px] outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-500/10"
          />
        </div>
        {config.filters?.map((f) => (
          <div key={f.key} className="relative">
            <select
              value={filters[f.key] ?? ''}
              onChange={(e) => {
                setFilters((v) => ({ ...v, [f.key]: e.target.value }))
                setPage(1)
              }}
              className="h-8 appearance-none rounded-lg border border-slate-200 bg-white pl-2.5 pr-7 text-[12px] text-slate-600 outline-none hover:border-slate-300 focus:border-brand-400"
            >
              <option value="">{f.label}: All</option>
              {f.options.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
            <ChevronDown size={12} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>
        ))}
        {(query || Object.values(filters).some(Boolean)) && (
          <button
            onClick={() => {
              setQuery('')
              setFilters({})
            }}
            className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[11.5px] text-slate-500 hover:bg-slate-100"
          >
            <Filter size={12} /> Clear
          </button>
        )}
        <div className="ml-auto flex items-center gap-1.5">
          <Button variant="ghost" size="sm" icon={<Download size={13.5} />} onClick={exportCsv} title="Export CSV">
            <span className="hidden sm:inline">Export</span>
          </Button>
          {!config.hideAdd && (
            <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={() => setAddOpen(true)}>
              {config.addLabel ?? 'Add New'}
            </Button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="table-head border-b border-slate-200">
              {config.columns.map((col) => (
                <th key={col.key} className={`whitespace-nowrap px-3.5 py-2 font-semibold ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''} ${col.className ?? ''}`}>
                  {col.sortable === false ? (
                    col.label
                  ) : (
                    <button className="inline-flex items-center gap-1 hover:text-slate-800" onClick={() => toggleSort(col.key)}>
                      {col.label}
                      {sort?.key === col.key ? sort.dir === 'asc' ? <ChevronUp size={11} /> : <ChevronDown size={11} /> : <ArrowUpDown size={10} className="opacity-40" />}
                    </button>
                  )}
                </th>
              ))}
              <th className="w-10 px-2 py-2 text-right font-semibold"> </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pageRows.map((row) => (
              <tr key={row.id} className="group bg-white transition-colors hover:bg-slate-50/70">
                {config.columns.map((col) => (
                  <td key={col.key} className={`px-3.5 ${config.dense ? 'py-1.5' : 'py-2.5'} text-[12.5px] text-slate-600 ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''}`}>
                    {cellValue(row, col)}
                  </td>
                ))}
                <td className="px-2 py-1.5 text-right">
                  <Dropdown
                    width="w-44"
                    trigger={
                      <button className="rounded-md p-1 text-slate-400 opacity-60 transition hover:bg-slate-100 hover:text-slate-700 group-hover:opacity-100" aria-label="Row actions">
                        <MoreHorizontal size={15} />
                      </button>
                    }
                  >
                    {(close) => (
                      <>
                        <MenuItem icon={<Eye size={13} />} onClick={() => { setViewRow(row); close() }}>View details</MenuItem>
                        {config.rowLink && (
                          <MenuItem icon={<ExternalLink size={13} />} onClick={() => { navigate(config.rowLink!.to(row)); close() }}>
                            {config.rowLink.label}
                          </MenuItem>
                        )}
                        {!config.readOnly && <MenuItem icon={<Pencil size={13} />} onClick={() => { setEditRow(row); close() }}>Edit record</MenuItem>}
                        {config.extraActions?.map((a) => (
                          <MenuItem key={a.label} danger={a.danger} icon={a.icon} onClick={() => { a.onClick(row); close() }}>
                            {a.label}
                          </MenuItem>
                        ))}
                        <MenuItem icon={<Printer size={13} />} onClick={() => { toast({ tone: 'info', title: 'Print preview queued', message: 'Document preview is simulated in this demo.' }); close() }}>
                          Print record
                        </MenuItem>
                        {!config.readOnly && (
                          <MenuItem danger icon={<Trash2 size={13} />} onClick={() => { setDeleteRow(row); close() }}>
                            Delete record
                          </MenuItem>
                        )}
                      </>
                    )}
                  </Dropdown>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {pageRows.length === 0 && (
          <EmptyState
            icon={<Search size={18} />}
            title="No matching records"
            message="Try a different search term or clear the active filters."
            action={<Button size="sm" onClick={() => { setQuery(''); setFilters({}) }}>Clear filters</Button>}
          />
        )}
      </div>

      <Pagination page={current} pages={pages} onPage={setPage} total={filtered.length} pageSize={pageSize} />

      <RecordForm
        open={addOpen || !!editRow}
        title={editRow ? 'Edit record' : config.addLabel ?? 'Add new record'}
        fields={fields}
        initial={editRow ?? undefined}
        onClose={() => { setAddOpen(false); setEditRow(null) }}
        onSave={(values) => handleSave(values, editRow ? 'edit' : 'add')}
      />

      <Drawer
        open={!!viewRow}
        onClose={() => setViewRow(null)}
        title={viewRow ? String(viewRow[config.columns[0].key] ?? viewRow.id) : ''}
        subtitle={
          viewRow && (
            <span className="flex items-center gap-2">
              <span className="font-mono text-[11px]">{viewRow.id}</span>
              <Badge>{String(viewRow.status ?? viewRow.approval ?? 'Record')}</Badge>
            </span>
          )
        }
        footer={
          <>
            <Button icon={<Printer size={13} />} onClick={() => toast({ tone: 'info', title: 'Print preview', message: 'A printable record view is simulated in this demo.' })}>Print</Button>
            <Button variant="primary" icon={<Pencil size={13} />} onClick={() => { setEditRow(viewRow); setViewRow(null) }}>Edit record</Button>
          </>
        }
      >
        {viewRow && (
          <div>
            <div className="mb-4 rounded-lg border border-brand-100 bg-brand-50/60 p-3 text-[12px] text-brand-900/80">
              Demo record · This detail view is generated from the sample dataset. No live database is connected.
            </div>
            <dl>
              {config.columns.map((col) => (
                <div key={col.key} className="flex items-start justify-between gap-6 border-b border-slate-100 py-2.5 last:border-0">
                  <dt className="text-[12px] text-slate-500">{col.label}</dt>
                  <dd className="text-right text-[12.5px] font-medium text-slate-800">{cellValue(viewRow, col)}</dd>
                </div>
              ))}
              <div className="flex items-start justify-between gap-6 border-b border-slate-100 py-2.5">
                <dt className="text-[12px] text-slate-500">Record ID</dt>
                <dd className="font-mono text-[11.5px] text-slate-700">{viewRow.id}</dd>
              </div>
            </dl>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={!!deleteRow}
        onClose={() => setDeleteRow(null)}
        onConfirm={() => {
          if (deleteRow) {
            setRows((r) => r.filter((x) => x.id !== deleteRow.id))
            toast({ tone: 'warning', title: 'Record removed', message: 'Deleted from the demo session only.' })
          }
        }}
        title="Delete this record?"
        message={
          <>
            <span className="font-mono text-[12px]">{deleteRow?.id}</span> will be removed from this demo session. In production, deletions are permission-controlled and written to the audit log.
          </>
        }
        confirmLabel="Delete record"
        tone="danger"
      />
    </div>
  )
}

/* ------------------------------ Record form -------------------------------- */

export function RecordForm({ open, title, fields, initial, onClose, onSave, formName }: { open: boolean; title: string; fields: FormField[]; initial?: Row; onClose: () => void; onSave: (values: Record<string, string>) => void; formName?: string }) {
  const [values, setValues] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    const base: Record<string, string> = {}
    fields.forEach((f) => {
      base[f.name] = initial?.[f.name] !== undefined ? String(initial[f.name]) : String(f.defaultValue ?? '')
    })
    setValues(base)
  }, [open, initial, fields])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description="Fields marked with * are required. This is a simulated form."
      size="md"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            onClick={() => {
              onSave(values)
              onClose()
            }}
          >
            Save record
          </Button>
        </>
      }
    >
      <form
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault()
          onSave(values)
          onClose()
        }}
      >
        {fields.map((f) => (
          <div key={f.name} className={f.span === 2 || f.type === 'textarea' ? 'sm:col-span-2' : ''}>
            <Field label={f.label} required={f.required} hint={f.hint}>
              {f.type === 'select' ? (
                <select className="field-input" value={values[f.name] ?? ''} onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}>
                  <option value="">Select {f.label.toLowerCase()}…</option>
                  {f.options?.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              ) : f.type === 'textarea' ? (
                <textarea rows={3} className="field-input resize-none" placeholder={f.placeholder} value={values[f.name] ?? ''} onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))} />
              ) : f.type === 'checkbox' ? (
                <label className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-[12.5px] text-slate-600">
                  <input type="checkbox" checked={values[f.name] === 'true'} onChange={(e) => setValues((v) => ({ ...v, [f.name]: String(e.target.checked) }))} className="accent-brand-600" />
                  {f.placeholder ?? 'Yes'}
                </label>
              ) : (
                <input
                  type={f.type ?? 'text'}
                  required={f.required}
                  placeholder={f.placeholder}
                  className="field-input"
                  value={values[f.name] ?? ''}
                  onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                />
              )}
            </Field>
          </div>
        ))}
        <button type="submit" className="hidden" aria-hidden />
        {formName && <p className="sm:col-span-2 text-[11px] text-slate-400">Form: {formName} · Demo only</p>}
      </form>
    </Modal>
  )
}
