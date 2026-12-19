// Report filtering engine.
// Hybrid strategy:
//   1. Rows that carry a branch or date dimension are filtered directly.
//   2. Everything else is scaled deterministically from the real branch/period
//      dataset and stamped as a "demo allocation" on the document.
// Financial statements stay internally balanced because one factor is applied
// to every numeric row (and totals follow the same factor).

import type { ChartSpec } from '../components/Charts'
import type { Row, TableConfig } from '../components/DataTable'
import type { KpiDef, ReportConfig } from '../components/ModulePage'
import { BRANCHES } from '../data/demo'

export type FilterState = { period: string; branch: string }

export const DEFAULT_FILTERS: FilterState = { period: '2025-12', branch: 'ALL' }

export const PERIOD_OPTIONS = [
  { value: '2025-12', label: 'December 2025', factor: 1 },
  { value: '2025-11', label: 'November 2025', factor: 0.97 },
  { value: '2025-10', label: 'October 2025', factor: 0.94 },
  { value: '2025-Q4', label: '4th Quarter 2025', factor: 1.02 },
  { value: '2025-FY', label: 'Fiscal Year 2025', factor: 1 },
]

export const BRANCH_OPTIONS = [
  { value: 'ALL', label: 'All branches' },
  { value: 'MAIN', label: 'Main Office – San Fernando City' },
  { value: 'BR2', label: 'Branch 2 – Bauang' },
  { value: 'BR3', label: 'Branch 3 – Agoo' },
]

export const periodLabel = (v: string) => PERIOD_OPTIONS.find((p) => p.value === v)?.label ?? v
export const branchLabel = (v: string) => BRANCH_OPTIONS.find((b) => b.value === v)?.label ?? v
export const periodFactor = (v: string) => PERIOD_OPTIONS.find((p) => p.value === v)?.factor ?? 1

type Metric = 'members' | 'savings' | 'loans' | 'general'

const metricFor = (title: string): Metric => {
  const t = title.toLowerCase()
  if (/loan|credit|delinquen|past due|aging|collect/.test(t)) return 'loans'
  if (/saving|deposit/.test(t)) return 'savings'
  if (/member|dividend|share|capital|patronage/.test(t)) return 'members'
  return 'general'
}

const share = (code: string, key: 'members' | 'savings' | 'loans') => {
  const b = BRANCHES.find((x) => x.code === code)
  const total = BRANCHES.reduce((s, x) => s + x[key], 0)
  return b && total ? b[key] / total : 1
}

export function branchFactor(code: string, title: string): number {
  if (code === 'ALL') return 1
  const metric = metricFor(title)
  if (metric === 'general') return (share(code, 'members') + share(code, 'savings') + share(code, 'loans')) / 3
  return share(code, metric)
}

export const combinedFactor = (filters: FilterState, title: string) => periodFactor(filters.period) * branchFactor(filters.branch, title)

/* ------------------------------ row dimensions ----------------------------- */

type Cell = string | number
const MONTH_INDEX: Record<string, string> = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12' }

const rowBranch = (row: Cell[]): string | null => {
  for (const cell of row) {
    if (typeof cell !== 'string') continue
    const b = BRANCHES.find((x) => cell.includes(x.name))
    if (b) return b.code
  }
  return null
}

const rowMonth = (row: Cell[]): string | null => {
  for (const cell of row) {
    if (typeof cell !== 'string') continue
    const iso = cell.match(/^(20\d{2})-(\d{2})/)
    if (iso) return `${iso[1]}-${iso[2]}`
    const named = cell.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},?\s+(20\d{2})/i)
    if (named) return `${named[2]}-${MONTH_INDEX[named[1].slice(0, 3).toLowerCase()]}`
  }
  return null
}

const filterRows = (rows: Cell[][], filters: FilterState) => {
  let out = rows
  let branchHandled = false
  let monthHandled = false

  if (filters.branch !== 'ALL') {
    const found = out.map(rowBranch).filter((x): x is string => Boolean(x))
    const unique = new Set(found)
    if (unique.size > 1 || (unique.size === 1 && [...unique][0] === filters.branch)) {
      const kept = out.filter((r) => {
        const b = rowBranch(r)
        return b === null || b === filters.branch
      })
      if (kept.length > 0 && kept.length < out.length) {
        out = kept
        branchHandled = true
      } else if (unique.size === 1 && [...unique][0] === filters.branch) {
        branchHandled = true
      }
    }
  }

  if (/^20\d{2}-\d{2}$/.test(filters.period)) {
    const months = out.map(rowMonth).filter((x): x is string => Boolean(x))
    if (new Set(months).size > 1) {
      const kept = out.filter((r) => {
        const m = rowMonth(r)
        return m === null || m === filters.period
      })
      if (kept.length > 0 && kept.length < out.length) {
        out = kept
        monthHandled = true
      }
    }
  }

  return { rows: out, branchHandled, monthHandled }
}

/* --------------------------------- scaling -------------------------------- */

const round2 = (n: number) => Math.round(n * 100) / 100

const scaleRows = (rows: Cell[][], factor: number, columns: ReportConfig['columns']): Cell[][] =>
  rows.map((row) =>
    row.map((v, j) => {
      if (typeof v !== 'number') return v
      const t = columns[j]?.type
      if (t === 'money' || t === 'number') return round2(v * factor)
      return v
    }),
  )

const sumCol = (rows: Cell[][], j: number) => rows.reduce((s, r) => s + (typeof r[j] === 'number' ? (r[j] as number) : 0), 0)

/* ------------------------------- main filter ------------------------------ */

export type ReportFilterResult = { report: ReportConfig; factor: number; active: boolean; scaled: boolean; dimensionFiltered: boolean }

export function filterReport(report: ReportConfig, filters: FilterState): ReportFilterResult {
  const active = filters.period !== DEFAULT_FILTERS.period || filters.branch !== 'ALL'
  const { rows: filteredRows, branchHandled, monthHandled } = filterRows(report.rows, filters)
  const factor = (branchHandled ? 1 : branchFactor(filters.branch, report.title)) * (monthHandled ? 1 : periodFactor(filters.period))
  const scaled = Math.abs(factor - 1) > 0.0001
  const dimensionFiltered = filteredRows.length !== report.rows.length
  const rows = scaled ? scaleRows(filteredRows, factor, report.columns) : filteredRows

  const totals = report.totals?.map((v, j) => {
    if (typeof v !== 'number') return v
    const origSum = sumCol(report.rows, j)
    const filteredSum = sumCol(filteredRows, j)
    if (origSum !== 0 && Math.abs(origSum - v) <= Math.max(1, Math.abs(v) * 0.01)) return round2(filteredSum * factor)
    return round2(v * factor)
  })

  const sections = report.sections?.map((s) => ({
    ...s,
    rows: scaled ? scaleRows(s.rows, factor, report.columns) : s.rows,
    total: s.total?.map((v) => (typeof v === 'number' ? round2(v * factor) : v)),
  }))

  const existingLabels = new Set((report.meta ?? []).map((m) => m.label))
  const meta = [
    ...(report.meta ?? []).filter((m) => !['Report period', 'Branch', 'View'].includes(m.label)),
    ...(existingLabels.has('Report period') ? [] : [{ label: 'Report period', value: periodLabel(filters.period) }]),
    ...(existingLabels.has('Branch') ? [] : [{ label: 'Branch', value: branchLabel(filters.branch) }]),
    ...(scaled ? [{ label: 'View', value: 'Demo allocation' }] : []),
  ]

  const notes = scaled || dimensionFiltered
    ? [
        ...(report.notes ?? []),
        'Filtered view generated from the demo dataset. Branch/period figures may be a demo allocation and are not official accounting records.',
      ]
    : report.notes

  return {
    report: {
      ...report,
      rows,
      totals,
      sections,
      meta,
      notes,
      period: active ? `${report.period ? `${report.period} · ` : ''}${periodLabel(filters.period)}${filters.branch !== 'ALL' ? ` · ${branchLabel(filters.branch)}` : ''}` : report.period,
    },
    factor,
    active,
    scaled,
    dimensionFiltered,
  }
}

export function sliceChartByPeriod(chart: ChartSpec, period: string): ChartSpec {
  const monthMatch = period.match(/^20\d{2}-(\d{2})$/)
  if (!monthMatch) return chart
  const maxMonth = Number(monthMatch[1])
  const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
  if (!chart.data.some((d) => typeof d.month === 'string')) return chart
  const data = chart.data.filter((d) => {
    const idx = months.indexOf(String(d.month).slice(0, 3).toLowerCase())
    return idx === -1 || idx + 1 <= maxMonth
  })
  if (data.length === chart.data.length) return chart
  return { ...chart, data, subtitle: chart.subtitle ? `${chart.subtitle} · as of ${periodLabel(period)}` : `As of ${periodLabel(period)}` }
}

/* ----------------------------- other surfaces ----------------------------- */

export function scaleKpi(kpi: KpiDef, factor: number): KpiDef {
  if (Math.abs(factor - 1) < 0.0001) return kpi
  const value = kpi.value
  const pesoMatch = value.match(/^₱([\d,]+(?:\.\d+)?)([KMB]?)$/)
  if (pesoMatch) {
    const mult = pesoMatch[2] === 'B' ? 1e9 : pesoMatch[2] === 'M' ? 1e6 : pesoMatch[2] === 'K' ? 1e3 : 1
    const n = parseFloat(pesoMatch[1].replace(/,/g, '')) * mult * factor
    const next = pesoMatch[2] ? `₱${(n / mult).toFixed(2)}${pesoMatch[2]}` : new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(n)
    return { ...kpi, value: next }
  }
  if (/^[\d,]+$/.test(value)) return { ...kpi, value: Math.round(parseFloat(value.replace(/,/g, '')) * factor).toLocaleString('en-PH') }
  return kpi
}

export function scaleChart(chart: ChartSpec, factor: number): ChartSpec {
  if (Math.abs(factor - 1) < 0.0001) return chart
  const skip = (key: string) => /rate|percent|efficiency|margin|par\b|ratio|score|days/i.test(key)
  return {
    ...chart,
    data: chart.data.map((d) => {
      const out = { ...d }
      chart.series.forEach((s) => {
        if (typeof out[s.key] === 'number' && !skip(s.key)) out[s.key] = +((out[s.key] as number) * factor).toFixed(2)
      })
      return out
    }),
  }
}

export function filterTable(config: TableConfig, filters: FilterState): TableConfig {
  let rows: Row[] = config.rows
  if (filters.branch !== 'ALL') {
    const short = (BRANCHES.find((b) => b.code === filters.branch)?.name ?? '').split(' – ')[0]
    const values = new Set(rows.map((r) => r.branch).filter((v) => v !== undefined).map(String))
    if (values.size > 1) {
      const kept = rows.filter((r) => r.branch === undefined || String(r.branch).includes(short))
      if (kept.length > 0) rows = kept
    }
  }
  if (/^20\d{2}-\d{2}$/.test(filters.period)) {
    const dateKey = ['date', 'applied', 'released', 'joined', 'submitted', 'opened', 'issued'].find((k) => rows.some((r) => typeof r[k] === 'string' && /^20\d{2}-\d{2}/.test(String(r[k]))))
    if (dateKey) {
      const months = new Set(rows.map((r) => String(r[dateKey]).slice(0, 7)).filter((m) => /^20\d{2}-\d{2}$/.test(m)))
      if (months.size > 1) {
        const kept = rows.filter((r) => String(r[dateKey]).slice(0, 7) === filters.period)
        if (kept.length > 0) rows = kept
      }
    }
  }
  return rows === config.rows ? config : { ...config, rows }
}

export const filterSummary = (filters: FilterState): string[] => {
  const out: string[] = []
  if (filters.period !== DEFAULT_FILTERS.period) out.push(periodLabel(filters.period))
  if (filters.branch !== 'ALL') out.push(branchLabel(filters.branch))
  return out
}
