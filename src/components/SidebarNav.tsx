import { ChevronDown, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { loadNavPrefs, saveNavPrefs, toggleOpenGroup } from '../lib/navPrefs'
import { useRole } from '../lib/role'
import { NAV_SECTIONS, sectionOf, visibleGroups } from '../nav'

export function SidebarNav({ collapsed, onNavigate, onExpandRequest }: { collapsed: boolean; onNavigate?: () => void; onExpandRequest?: () => void }) {
  const { role, roleId } = useRole()
  const location = useLocation()
  const [prefs, setPrefs] = useState(() => loadNavPrefs(roleId))

  useEffect(() => {
    setPrefs(loadNavPrefs(roleId))
  }, [roleId])

  const groups = visibleGroups(roleId)
  const activeGroupId = groups.find((g) => g.items.some((i) => i.path === location.pathname))?.id

  // Automatically expand the group that contains the active page.
  useEffect(() => {
    if (!activeGroupId) return
    setPrefs((p) => {
      if (p.openGroups.includes(activeGroupId)) return p
      const next = { ...p, openGroups: [...p.openGroups, activeGroupId] }
      saveNavPrefs(roleId, next)
      return next
    })
  }, [activeGroupId, roleId])

  const toggle = (id: string) =>
    setPrefs((p) => {
      const next = toggleOpenGroup(p, id)
      saveNavPrefs(roleId, next)
      return next
    })

  return (
    <div className="flex h-full flex-col bg-navy-900 text-slate-300">
      <div className={`flex items-center gap-2.5 border-b border-white/8 px-4 ${collapsed ? 'justify-center py-4' : 'py-4'}`}>
        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-700 text-[15px] font-black text-white shadow-inner">
          L
          <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-navy-900" />
        </div>
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[14.5px] font-bold tracking-tight text-white">LOFT COOP</span>
              <span className="rounded bg-brand-500/25 px-1 py-px text-[9px] font-bold tracking-wider text-brand-200">ERP</span>
            </div>
            <p className="truncate text-[9.5px] uppercase tracking-[0.12em] text-slate-400">Multi-Purpose Cooperative</p>
          </div>
        )}
      </div>

      {!collapsed && (
        <div className="mx-3 mt-3 rounded-lg border border-white/8 bg-white/[0.04] px-3 py-2">
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-400">Signed in as</p>
          <p className="mt-0.5 truncate text-[11.5px] font-medium text-slate-200">{role.person}</p>
          <p className="truncate text-[9px] text-slate-400">{role.name} · Main Office</p>
        </div>
      )}

      <nav className="nav-scroll mt-2 flex-1 overflow-y-auto overflow-x-hidden px-2 pb-4">
        {NAV_SECTIONS.map((section) => {
          const sectionGroups = groups.filter((g) => sectionOf(g.id).id === section.id)
          if (sectionGroups.length === 0) return null
          return (
            <div key={section.id} className="mb-1">
              {collapsed ? (
                <div className="mx-2 my-2 h-px bg-white/8 first:mt-1" />
              ) : (
                <p className="px-2.5 pb-1 pt-2.5 text-[8px] font-bold uppercase tracking-[0.18em] text-slate-500">{section.label}</p>
              )}
              {sectionGroups.map((group) => {
                const Icon = group.icon
                const isOpen = prefs.openGroups.includes(group.id)
                const groupActive = group.items.some((i) => i.path === location.pathname)
                return (
                  <div key={group.id} className="mb-0.5">
                    <button
                      onClick={() => {
                        if (collapsed) {
                          onExpandRequest?.()
                          if (!isOpen) toggle(group.id)
                          return
                        }
                        toggle(group.id)
                      }}
                      title={collapsed ? group.label : undefined}
                      aria-expanded={collapsed ? undefined : isOpen}
                      className={`group/btn relative flex w-full items-center gap-2.5 rounded-md px-2.5 py-[7px] text-[12px] font-medium transition ${groupActive ? 'text-white' : 'text-slate-300/85 hover:bg-white/5 hover:text-white'} ${collapsed ? 'justify-center' : ''}`}
                    >
                      <Icon size={15.5} className={groupActive ? 'text-brand-300' : 'text-slate-400 group-hover/btn:text-slate-200'} />
                      {collapsed ? (
                        <span className="pointer-events-none absolute left-[48px] top-1/2 z-50 hidden -translate-y-1/2 whitespace-nowrap rounded-md bg-slate-700 px-2 py-1 text-[10px] font-medium text-white shadow-lg group-hover/btn:block">{group.label}</span>
                      ) : (
                        <>
                          <span className="flex-1 truncate text-left">{group.label}</span>
                          <span className="rounded bg-white/5 px-1 text-[8.5px] text-slate-500">{group.items.length}</span>
                          <ChevronDown size={12} className={`text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </>
                      )}
                    </button>
                    {!collapsed && isOpen && (
                      <div className="mb-1 mt-0.5 space-y-px pl-[29px] pr-1">
                        {group.items.map((item) => {
                          const isActive = location.pathname === item.path
                          return (
                            <Link
                              key={item.path}
                              to={item.path}
                              onClick={onNavigate}
                              className={`flex items-center gap-2 rounded-md py-[5.5px] pl-2.5 pr-2 text-[11.5px] transition ${
                                isActive ? 'bg-brand-500/20 font-medium text-white shadow-[inset_2px_0_0_0_var(--color-brand-400)]' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                              }`}
                            >
                              <span className="flex-1 truncate">{item.label}</span>
                              {item.badge && <span className="rounded-full bg-amber-400/15 px-1.5 text-[9px] font-semibold text-amber-300">{item.badge}</span>}
                            </Link>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )
        })}
      </nav>

      <div className={`border-t border-white/8 ${collapsed ? 'px-2 py-3' : 'px-3 py-3'}`}>
        {!collapsed ? (
          <div className="rounded-lg bg-gradient-to-br from-brand-600/25 to-transparent p-3 ring-1 ring-inset ring-white/8">
            <div className="flex items-center gap-1.5">
              <Sparkles size={12} className="text-amber-300" />
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">Demo Mode</span>
            </div>
            <p className="mt-1 text-[10px] leading-snug text-slate-400">Presentation build with sample data. No live transactions.</p>
            <p className="mt-2 text-[9px] text-slate-500">v1.0 · The Loft I.T. Solutions</p>
          </div>
        ) : (
          <div className="flex justify-center" title="Demo mode">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400/15 text-amber-300"><Sparkles size={12} /></span>
          </div>
        )}
      </div>
    </div>
  )
}
