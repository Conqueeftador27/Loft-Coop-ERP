import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { peso } from '../lib/format'

export const CHART_COLORS = ['#2557d8', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#f43f5e', '#64748b']

export type Series = { key: string; label: string; color?: string }
export type ChartSpec = {
  type: 'area' | 'bar' | 'line' | 'pie' | 'donut'
  title: string
  subtitle?: string
  data: Record<string, unknown>[]
  xKey?: string
  series: Series[]
  height?: number
  currency?: boolean
  stacked?: boolean
  legend?: boolean
}

const fmtAxis = (v: number, currency?: boolean) => {
  if (currency) {
    if (Math.abs(v) >= 1_000_000) return `₱${(v / 1_000_000).toFixed(0)}M`
    if (Math.abs(v) >= 1_000) return `₱${(v / 1_000).toFixed(0)}K`
  }
  return `${v}`
}

export function ChartCard({ spec, className = '' }: { spec: ChartSpec; className?: string }) {
  const height = spec.height ?? 220
  return (
    <div className={`card p-4 ${className}`}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[13px] font-semibold text-slate-900">{spec.title}</h3>
          {spec.subtitle && <p className="mt-0.5 text-[11px] text-slate-500">{spec.subtitle}</p>}
        </div>
        <span className="rounded-md bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-400 ring-1 ring-inset ring-slate-200">DEMO DATA</span>
      </div>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          {spec.type === 'pie' || spec.type === 'donut' ? (
            <PieChart>
              <Pie data={spec.data} dataKey={spec.series[0].key} nameKey={spec.xKey ?? 'name'} innerRadius={spec.type === 'donut' ? '58%' : 0} outerRadius="82%" paddingAngle={2} strokeWidth={1}>
                {spec.data.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => (spec.currency ? peso(Number(v)) : String(v))} contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e4e9f1' }} />
              {spec.legend !== false && <Legend wrapperStyle={{ fontSize: 11 }} />}
            </PieChart>
          ) : spec.type === 'bar' ? (
            <BarChart data={spec.data} margin={{ top: 4, right: 4, left: -8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef1f6" />
              <XAxis dataKey={spec.xKey ?? 'month'} tick={{ fontSize: 10.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => fmtAxis(Number(v), spec.currency)} width={52} />
              <Tooltip formatter={(v) => (spec.currency ? peso(Number(v)) : String(v))} contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e4e9f1' }} cursor={{ fill: '#f8fafc' }} />
              {spec.legend && <Legend wrapperStyle={{ fontSize: 11 }} />}
              {spec.series.map((s, i) => (
                <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color ?? CHART_COLORS[i % CHART_COLORS.length]} radius={[3, 3, 0, 0]} stackId={spec.stacked ? 'a' : undefined} maxBarSize={34} />
              ))}
            </BarChart>
          ) : spec.type === 'line' ? (
            <LineChart data={spec.data} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef1f6" />
              <XAxis dataKey={spec.xKey ?? 'month'} tick={{ fontSize: 10.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => fmtAxis(Number(v), spec.currency)} width={52} />
              <Tooltip formatter={(v) => (spec.currency ? peso(Number(v)) : String(v))} contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e4e9f1' }} />
              {spec.legend && <Legend wrapperStyle={{ fontSize: 11 }} />}
              {spec.series.map((s, i) => (
                <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color ?? CHART_COLORS[i % CHART_COLORS.length]} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
              ))}
            </LineChart>
          ) : (
            <AreaChart data={spec.data} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
              <defs>
                {spec.series.map((s, i) => {
                  const color = s.color ?? CHART_COLORS[i % CHART_COLORS.length]
                  return (
                    <linearGradient key={s.key} id={`grad-${spec.title.replace(/\W/g, '')}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={color} stopOpacity={0.22} />
                      <stop offset="100%" stopColor={color} stopOpacity={0.02} />
                    </linearGradient>
                  )
                })}
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eef1f6" />
              <XAxis dataKey={spec.xKey ?? 'month'} tick={{ fontSize: 10.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => fmtAxis(Number(v), spec.currency)} width={52} />
              <Tooltip formatter={(v) => (spec.currency ? peso(Number(v)) : String(v))} contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e4e9f1' }} />
              {spec.legend && <Legend wrapperStyle={{ fontSize: 11 }} />}
              {spec.series.map((s, i) => {
                const color = s.color ?? CHART_COLORS[i % CHART_COLORS.length]
                return <Area key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={color} strokeWidth={2} fill={`url(#grad-${spec.title.replace(/\W/g, '')}-${s.key})`} stackId={spec.stacked ? 'a' : undefined} />
              })}
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
      {spec.type !== 'pie' && spec.type !== 'donut' && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {spec.series.map((s, i) => (
            <span key={s.key} className="inline-flex items-center gap-1.5 text-[10.5px] text-slate-500">
              <span className="h-2 w-2 rounded-sm" style={{ background: s.color ?? CHART_COLORS[i % CHART_COLORS.length] }} />
              {s.label}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
