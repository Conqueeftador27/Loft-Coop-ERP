import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { toneBadge, toneDot, statusTone, initials } from '../lib/format'
import type { Tone } from '../lib/format'

/* ---------------------------------- Button --------------------------------- */

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'dark'
  size?: 'xs' | 'sm' | 'md'
  icon?: ReactNode
}

export function Button({ variant = 'secondary', size = 'sm', icon, className = '', children, ...rest }: ButtonProps) {
  const variants: Record<string, string> = {
    primary: 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm border border-brand-700/40',
    dark: 'bg-navy-900 text-white hover:bg-navy-800 border border-navy-900',
    secondary: 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 shadow-[0_1px_1px_rgba(16,24,40,0.04)]',
    ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 border border-transparent',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 border border-rose-700/40',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700 border border-emerald-700/40',
  }
  const sizes: Record<string, string> = {
    xs: 'h-7 px-2 text-[11.5px] gap-1 rounded-md',
    sm: 'h-8.5 px-3 text-[12.5px] gap-1.5 rounded-lg',
    md: 'h-10 px-4 text-sm gap-2 rounded-lg',
  }
  return (
    <button
      type="button"
      className={`inline-flex shrink-0 items-center justify-center font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}

/* ---------------------------------- Badge ---------------------------------- */

export function Badge({ children, tone, dot = false, className = '' }: { children: ReactNode; tone?: Tone; dot?: boolean; className?: string }) {
  const t = tone ?? statusTone(String(children))
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${toneBadge[t]} ${className}`}>
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${toneDot[t]}`} />}
      {children}
    </span>
  )
}

/* ---------------------------------- Avatar --------------------------------- */

const avatarTones = [
  'bg-brand-100 text-brand-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-violet-100 text-violet-700',
  'bg-rose-100 text-rose-700',
  'bg-sky-100 text-sky-700',
]

export function Avatar({ name, size = 'md', className = '' }: { name: string; size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'; className?: string }) {
  const sizes = { xs: 'h-6 w-6 text-[9px]', sm: 'h-8 w-8 text-[10.5px]', md: 'h-9 w-9 text-xs', lg: 'h-12 w-12 text-sm', xl: 'h-16 w-16 text-lg' }
  const tone = avatarTones[name.length % avatarTones.length]
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-wide ${sizes[size]} ${tone} ${className}`}>
      {initials(name)}
    </span>
  )
}

/* ---------------------------------- Modal ---------------------------------- */

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
}) {
  const panelRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const panel = panelRef.current
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? [])
    const first = focusables()[0]
    if (first) first.focus()
    else panel?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onCloseRef.current()
      }
      if (e.key === 'Tab') {
        const items = focusables()
        if (items.length === 0) return
        const firstEl = items[0]
        const lastEl = items[items.length - 1]
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault()
          lastEl.focus()
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault()
          firstEl.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      previous?.focus?.()
    }
  }, [open])

  if (!open) return null
  const sizes = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl', xl: 'max-w-6xl', full: 'max-w-[95vw]' }
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto p-4 pt-[6vh] sm:p-6 sm:pt-[8vh]">
      <div className="fixed inset-0 bg-navy-950/50 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div ref={panelRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined} className={`relative w-full ${sizes[size]} rounded-xl border border-slate-200 bg-white shadow-pop outline-none`}>
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="text-[15px] font-semibold text-slate-900">{title}</h3>
            {description && <p className="mt-0.5 text-[12.5px] text-slate-500">{description}</p>}
          </div>
          <button onClick={onClose} className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600" aria-label="Close">
            <X size={16} />
          </button>
        </div>
        {children && <div className="max-h-[68vh] overflow-y-auto px-5 py-4">{children}</div>}
        {footer && <div className="flex items-center justify-end gap-2 rounded-b-xl border-t border-slate-200 bg-slate-50/70 px-5 py-3">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

/* ---------------------------------- Drawer --------------------------------- */

export function Drawer({ open, onClose, title, subtitle, children, footer, width = 'md' }: { open: boolean; onClose: () => void; title: ReactNode; subtitle?: ReactNode; children: ReactNode; footer?: ReactNode; width?: 'md' | 'lg' }) {
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-[100]">
      <div className="absolute inset-0 bg-navy-950/40 backdrop-blur-[1px]" onClick={onClose} aria-hidden />
      <div role="dialog" aria-modal="true" className={`absolute inset-y-0 right-0 flex w-full flex-col bg-white shadow-pop ${width === 'lg' ? 'max-w-2xl' : 'max-w-xl'}`}>
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="text-[15px] font-semibold text-slate-900">{title}</h3>
            {subtitle && <div className="mt-0.5 text-[12.5px] text-slate-500">{subtitle}</div>}
          </div>
          <button onClick={onClose} className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Close">
            <X size={16} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50/70 px-5 py-3">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

/* ---------------------------------- Tabs ----------------------------------- */

export type TabItem = { id: string; label: string; content: ReactNode; count?: number }

export function Tabs({ tabs, defaultId, onChange, compact = false }: { tabs: TabItem[]; defaultId?: string; onChange?: (id: string) => void; compact?: boolean }) {
  const [active, setActive] = useState(defaultId ?? tabs[0]?.id)
  const current = tabs.find((t) => t.id === active) ?? tabs[0]
  return (
    <div>
      <div className={`flex gap-0 overflow-x-auto border-b border-slate-200 ${compact ? '' : 'mb-4'}`} role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={active === tab.id}
            onClick={() => {
              setActive(tab.id)
              onChange?.(tab.id)
            }}
            className={`relative whitespace-nowrap px-3.5 py-2.5 text-[12.5px] font-medium transition ${
              active === tab.id ? 'text-brand-700 after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-brand-600' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.label}
            {tab.count !== undefined && <span className="ml-1.5 rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">{tab.count}</span>}
          </button>
        ))}
      </div>
      <div role="tabpanel">{current?.content}</div>
    </div>
  )
}

/* --------------------------------- Dropdown -------------------------------- */

export function Dropdown({ trigger, children, align = 'right', width = 'w-52' }: { trigger: ReactNode; children: ReactNode | ((close: () => void) => ReactNode); align?: 'left' | 'right'; width?: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  return (
    <div className="relative" ref={ref}>
      <div onClick={() => setOpen((o) => !o)}>{trigger}</div>
      {open && (
        <div className={`absolute z-50 mt-1.5 ${align === 'right' ? 'right-0' : 'left-0'} ${width} overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-pop`}>
          {typeof children === 'function' ? children(() => setOpen(false)) : children}
        </div>
      )}
    </div>
  )
}

export function MenuItem({ children, onClick, danger = false, icon }: { children: ReactNode; onClick?: () => void; danger?: boolean; icon?: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12.5px] transition hover:bg-slate-50 ${danger ? 'text-rose-600' : 'text-slate-700'}`}
    >
      {icon && <span className="text-slate-400">{icon}</span>}
      {children}
    </button>
  )
}

/* ---------------------------------- Toast ---------------------------------- */

type Toast = { id: number; title: string; message?: string; tone: 'success' | 'info' | 'warning' | 'error' }
const ToastCtx = createContext<(t: Omit<Toast, 'id'>) => void>(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const push = useCallback((t: Omit<Toast, 'id'>) => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { ...t, id }])
    window.setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 4200)
  }, [])
  const icons = { success: '✓', info: 'i', warning: '!', error: '×' }
  const tones = {
    success: 'bg-emerald-500',
    info: 'bg-sky-500',
    warning: 'bg-amber-500',
    error: 'bg-rose-500',
  }
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[200] flex w-[340px] flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-pop">
            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ${tones[t.tone]}`}>{icons[t.tone]}</span>
            <div className="min-w-0">
              <p className="text-[12.5px] font-semibold text-slate-900">{t.title}</p>
              {t.message && <p className="mt-0.5 text-[11.5px] leading-snug text-slate-500">{t.message}</p>}
            </div>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

/* ---------------------------------- Misc ----------------------------------- */

export function Progress({ value, tone = 'bg-brand-600', className = '' }: { value: number; tone?: string; className?: string }) {
  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full bg-slate-100 ${className}`}>
      <div className={`h-full rounded-full ${tone}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

export function EmptyState({ icon, title, message, action }: { icon?: ReactNode; title: string; message?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      {icon && <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400">{icon}</div>}
      <p className="text-sm font-medium text-slate-700">{title}</p>
      {message && <p className="mt-1 max-w-sm text-[12.5px] text-slate-500">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Pagination({ page, pages, onPage, total, pageSize = 8 }: { page: number; pages: number; onPage: (p: number) => void; total: number; pageSize?: number }) {
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(total, page * pageSize)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3">
      <p className="text-[11.5px] text-slate-500">
        Showing <span className="font-medium text-slate-700">{start}–{end}</span> of <span className="font-medium text-slate-700">{total}</span> records
      </p>
      <div className="flex items-center gap-1">
        <button disabled={page === 1} onClick={() => onPage(page - 1)} className="h-7 rounded-md border border-slate-200 px-2 text-[11.5px] text-slate-600 disabled:opacity-40 hover:bg-slate-50">
          Prev
        </button>
        {Array.from({ length: Math.min(pages, 5) }, (_, i) => {
          const p = Math.max(1, Math.min(pages - 4, page - 2)) + i
          if (p > pages) return null
          return (
            <button
              key={p}
              onClick={() => onPage(p)}
              className={`h-7 min-w-7 rounded-md px-2 text-[11.5px] ${p === page ? 'bg-brand-600 font-medium text-white' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
            >
              {p}
            </button>
          )
        })}
        <button disabled={page === pages} onClick={() => onPage(page + 1)} className="h-7 rounded-md border border-slate-200 px-2 text-[11.5px] text-slate-600 disabled:opacity-40 hover:bg-slate-50">
          Next
        </button>
      </div>
    </div>
  )
}

export function KpiCard({ label, value, delta, trend = 'up', hint, icon, tone = 'default' }: { label: string; value: string; delta?: string; trend?: 'up' | 'down' | 'flat'; hint?: string; icon?: ReactNode; tone?: 'default' | 'positive' | 'warning' | 'danger' | 'info' | 'neutral' }) {
  const toneRing = {
    default: 'bg-brand-50 text-brand-600',
    positive: 'bg-emerald-50 text-emerald-600',
    warning: 'bg-amber-50 text-amber-600',
    danger: 'bg-rose-50 text-rose-600',
    info: 'bg-sky-50 text-sky-600',
    neutral: 'bg-slate-100 text-slate-500',
  }[tone]
  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11.5px] font-medium tracking-wide text-slate-500">{label}</p>
        {icon && <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${toneRing}`}>{icon}</span>}
      </div>
      <p className="num mt-1.5 text-[21px] font-semibold leading-tight text-slate-900">{value}</p>
      <div className="mt-1 flex items-center gap-1.5">
        {delta && (
          <span className={`inline-flex items-center gap-0.5 text-[11px] font-semibold ${trend === 'down' ? 'text-rose-600' : trend === 'flat' ? 'text-slate-500' : 'text-emerald-600'}`}>
            {trend === 'down' ? '▼' : trend === 'flat' ? '•' : '▲'} {delta}
          </span>
        )}
        {hint && <span className="truncate text-[11px] text-slate-400">{hint}</span>}
      </div>
    </div>
  )
}

export function SectionTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h2 className="text-[13.5px] font-semibold text-slate-900">{title}</h2>
        {subtitle && <p className="mt-0.5 text-[11.5px] text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function Field({ label, children, hint, required }: { label: string; children: ReactNode; hint?: string; required?: boolean }) {
  return (
    <label className="block">
      <span className="field-label">
        {label} {required && <span className="text-rose-500">*</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-slate-400">{hint}</span>}
    </label>
  )
}

export function InfoRow({ label, value, mono = false }: { label: string; value: ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 py-2 last:border-0">
      <span className="text-[12px] text-slate-500">{label}</span>
      <span className={`text-right text-[12.5px] font-medium text-slate-800 ${mono ? 'font-mono text-[11.5px]' : ''}`}>{value}</span>
    </div>
  )
}

export function DemoTag({ label = 'DEMO' }: { label?: string }) {
  return <span className="inline-flex items-center rounded border border-amber-300/60 bg-amber-50 px-1.5 py-px text-[9.5px] font-bold tracking-wider text-amber-700">{label}</span>
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', tone = 'primary' }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; message: ReactNode; confirmLabel?: string; tone?: 'primary' | 'danger' | 'success' }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant={tone}
            onClick={() => {
              onConfirm()
              onClose()
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="text-[13px] leading-relaxed text-slate-600">{message}</div>
    </Modal>
  )
}
