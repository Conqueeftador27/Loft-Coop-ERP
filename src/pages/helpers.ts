import type { Column, Row, TableConfig } from '../components/DataTable'
import type { KpiDef, PageConfig, ReportConfig } from '../components/ModulePage'
import type { Member } from '../data/demo'

export const page = (group: string, path: string, title: string, description: string, rest: Omit<Partial<PageConfig>, 'path' | 'title' | 'description' | 'group'> = {}): PageConfig => ({
  group,
  path,
  title,
  description,
  ...rest,
})

export const kpi = (label: string, value: string, delta?: string, hint?: string, tone?: KpiDef['tone'], trend?: KpiDef['trend']): KpiDef => ({
  label,
  value,
  delta,
  hint,
  tone,
  trend,
})

export const col = {
  id: (label = 'Reference'): Column => ({ key: 'id', label, type: 'mono' }),
  text: (key: string, label: string, opts: Partial<Column> = {}): Column => ({ key, label, ...opts }),
  status: (key = 'status', label = 'Status'): Column => ({ key, label, type: 'status' }),
  member: (key = 'member', label = 'Member'): Column => ({ key, label, type: 'member' }),
  money: (key: string, label: string): Column => ({ key, label, type: 'money', align: 'right' }),
  number: (key: string, label: string): Column => ({ key, label, type: 'number', align: 'right' }),
  date: (key: string, label: string): Column => ({ key, label, type: 'date' }),
  percent: (key: string, label: string): Column => ({ key, label, type: 'percent', align: 'right' }),
}

export const table = (columns: Column[], rows: Row[], extra: Partial<TableConfig> = {}): TableConfig => ({ columns, rows, ...extra })

export const statusFilter = (...options: string[]) => ({ key: 'status', label: 'Status', options })
export const branchFilter = (key = 'branch') => ({ key, label: 'Branch', options: ['Main Office', 'Branch 2 – Bauang', 'Branch 3 – Agoo'] })

export const memberRows = (members: Member[]): Row[] =>
  members.map((m) => ({
    id: m.id,
    member: m.name,
    phone: m.phone,
    email: m.email,
    branch: m.branch,
    category: m.category,
    joined: m.joined,
    share: m.shareCapital,
    savings: m.savings,
    loans: m.loans,
    status: m.status,
    address: m.address,
    birthdate: m.birthdate,
    occupation: m.occupation,
    tin: m.tin,
  }))

export const report = (title: string, columns: ReportConfig['columns'], rows: ReportConfig['rows'], extra: Partial<ReportConfig> = {}): ReportConfig => ({
  title,
  columns,
  rows,
  ...extra,
})

export const moneyCol = (label: string): ReportConfig['columns'][number] => ({ label, align: 'right', type: 'money' })
export const numCol = (label: string): ReportConfig['columns'][number] => ({ label, align: 'right', type: 'number' })
export const textCol = (label: string): ReportConfig['columns'][number] => ({ label })

/** Fill every missing key on a row with a dash so tables never show blanks. */
export const cleanRows = (rows: Row[], keys: string[]): Row[] =>
  rows.map((r) => {
    const out: Row = { ...r }
    keys.forEach((k) => {
      if (out[k] === undefined || out[k] === null || out[k] === '') out[k] = '—'
    })
    return out
  })
