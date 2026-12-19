export const peso = (value: number, opts?: { compact?: boolean; decimals?: boolean }) => {
  if (opts?.compact) {
    const abs = Math.abs(value)
    if (abs >= 1_000_000_000) return `₱${(value / 1_000_000_000).toFixed(2)}B`
    if (abs >= 1_000_000) return `₱${(value / 1_000_000).toFixed(2)}M`
    if (abs >= 1_000) return `₱${(value / 1_000).toFixed(0)}K`
  }
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: opts?.decimals === false ? 0 : 2,
    maximumFractionDigits: opts?.decimals === false ? 0 : 2,
  }).format(value)
}

export const num = (value: number, decimals = 0) =>
  new Intl.NumberFormat('en-PH', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value)

export const pct = (value: number, decimals = 1) => `${value.toFixed(decimals)}%`

export const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })

export const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

export const initials = (name: string) =>
  name
    .replace(/(^|\s)([A-Z])\./g, ' $2')
    .split(' ')
    .filter((p) => p && !p.includes('.'))
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()

export type Tone = 'positive' | 'warning' | 'danger' | 'info' | 'neutral' | 'violet'

const toneMap: Record<string, Tone> = {}
const add = (tone: Tone, words: string[]) => words.forEach((w) => (toneMap[w.toLowerCase()] = tone))

add('positive', [
  'active', 'approved', 'released', 'completed', 'paid', 'reconciled', 'balanced', 'in stock', 'present',
  'accredited', 'open', 'passed', 'cleared', 'resolved', 'closed (audited)', 'good standing', 'fully paid',
  'posted', 'verified', 'compliant', 'operational', 'available', 'regular', 'elected', 'delivered',
])
add('warning', [
  'pending', 'for review', 'in review', 'processing', 'draft', 'scheduled', 'low stock', 'on leave',
  'partially paid', 'for approval', 'in progress', 'due', 'warning', 'probationary', 'under maintenance',
  'partially delivered', 'waiting', 'for evaluation', 'renewal', 'restructured',
])
add('danger', [
  'overdue', 'past due', 'rejected', 'denied', 'failed', 'out of stock', 'absent', 'suspended',
  'delinquent', 'critical', 'expired', 'cancelled', 'disposed', 'non-compliant', 'with findings',
])
add('info', [
  'new', 'submitted', 'in transit', 'reserved', 'for disbursement', 'evaluated', 'recommended', 'ongoing',
  'initiated', 'regular savings', 'special savings', 'time deposit', 'board member',
])
add('violet', ['time deposit', 'special savings', 'super administrator', 'withdrawal', 'vote', 'resolution'])

export const statusTone = (status: string): Tone => toneMap[status.toLowerCase()] ?? 'neutral'

export const toneBadge: Record<Tone, string> = {
  positive: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  warning: 'bg-amber-50 text-amber-700 ring-amber-600/25',
  danger: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  info: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  neutral: 'bg-slate-100 text-slate-600 ring-slate-500/15',
  violet: 'bg-violet-50 text-violet-700 ring-violet-600/20',
}

export const toneDot: Record<Tone, string> = {
  positive: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-rose-500',
  info: 'bg-sky-500',
  neutral: 'bg-slate-400',
  violet: 'bg-violet-500',
}

export const csvDownload = (filename: string, headers: string[], rows: (string | number)[][]) => {
  const escape = (value: string | number) => {
    const s = String(value)
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const content = [headers, ...rows].map((r) => r.map(escape).join(',')).join('\r\n')
  const blob = new Blob([`\uFEFF${content}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
