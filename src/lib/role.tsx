import type { ReactNode } from 'react'
import { createContext, useContext, useMemo, useState } from 'react'
import { DEMO_ROLES } from '../data/demo'

type RoleContextValue = {
  roleId: string
  role: (typeof DEMO_ROLES)[number]
  setRoleId: (id: string) => void
}

const RoleCtx = createContext<RoleContextValue | null>(null)

export function RoleProvider({ children }: { children: ReactNode }) {
  const [roleId, setRoleId] = useState('super-admin')
  const value = useMemo(() => {
    const role = DEMO_ROLES.find((r) => r.id === roleId) ?? DEMO_ROLES[0]
    return { roleId, role, setRoleId }
  }, [roleId])
  return <RoleCtx.Provider value={value}>{children}</RoleCtx.Provider>
}

export function useRole() {
  const ctx = useContext(RoleCtx)
  if (!ctx) throw new Error('useRole must be used inside RoleProvider')
  return ctx
}
