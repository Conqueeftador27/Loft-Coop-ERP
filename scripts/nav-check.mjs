// Navigation system checks: unique links, sections, role visibility,
// multi-role unions, item-level permissions and preference persistence.
import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const checks = []
const failures = []
const assert = (cond, msg) => {
  if (cond) checks.push(msg)
  else failures.push(msg)
}

try {
  const nav = await server.ssrLoadModule('/src/nav.tsx')
  const prefs = await server.ssrLoadModule('/src/lib/navPrefs.ts')

  // Unique links
  const allPaths = nav.NAV_GROUPS.flatMap((g) => g.items.map((i) => i.path))
  assert(new Set(allPaths).size === allPaths.length, 'no duplicate sidebar links across groups')

  // Every group belongs to one of the five sections
  assert(nav.NAV_GROUPS.every((g) => nav.NAV_SECTIONS.some((s) => s.id === nav.sectionOf(g.id).id)), 'every group belongs to a valid section')
  assert(nav.NAV_SECTIONS.length === 5, 'exactly five navigation sections')

  // Super administrator sees all five sections
  const adminSections = new Set(nav.groupsForRoles(['super-admin']).map((g) => nav.sectionOf(g.id).id))
  assert(adminSections.size === 5, 'Super Administrator sees all five sections')

  // Cashier restrictions
  const cashierIds = nav.visibleGroups('cashier').map((g) => g.id)
  assert(cashierIds.includes('retail') && cashierIds.includes('collections'), 'Cashier sees Retail & POS and Collections')
  assert(!cashierIds.includes('accounting') && !cashierIds.includes('hr') && !cashierIds.includes('admin-users') && !cashierIds.includes('admin-system'), 'Cashier does not see finance, HR or system administration')

  // Membership officer
  const membershipIds = nav.visibleGroups('membership').map((g) => g.id)
  assert(membershipIds.includes('membership') && membershipIds.includes('shares') && !membershipIds.includes('loans'), 'Membership Officer sees membership and shares, not loans')

  // Warehouse officer
  const inventoryIds = nav.visibleGroups('inventory').map((g) => g.id)
  assert(inventoryIds.includes('inventory') && inventoryIds.includes('procurement') && inventoryIds.includes('retail') && !inventoryIds.includes('hr'), 'Warehouse Officer sees stock, procurement and store, not HR')

  // Multiple roles: union without duplicates
  const union = nav.accessibleItems(['cashier', 'inventory'])
  const unionPaths = union.map((x) => x.item.path)
  assert(new Set(unionPaths).size === unionPaths.length, 'multi-role navigation contains no duplicates')
  const cashierPaths = new Set(nav.accessibleItems(['cashier']).map((x) => x.item.path))
  const inventoryPaths = new Set(nav.accessibleItems(['inventory']).map((x) => x.item.path))
  assert([...cashierPaths].every((p) => unionPaths.includes(p)) && [...inventoryPaths].every((p) => unionPaths.includes(p)), 'multi-role union contains every item from both roles')
  assert(union.length <= cashierPaths.size + inventoryPaths.size, 'multi-role union adds no phantom items')

  // Item-level permission override
  const loansGroup = nav.NAV_GROUPS.find((g) => g.id === 'loans')
  const approval = loansGroup.items.find((i) => i.path === '/loans/approvals')
  assert(!nav.canAccessItem('accounting', approval, loansGroup), 'item-level role hides Loan Approvals from Accounting')
  assert(nav.canAccessItem('loan-officer', approval, loansGroup), 'Loan Officer can access Loan Approvals')

  // Every role can still reach a home screen
  for (const roleId of ['super-admin', 'gm', 'accounting', 'loan-officer', 'cashier', 'membership', 'inventory', 'board']) {
    assert(nav.visibleGroups(roleId).length > 0, `${roleId} has at least one visible module group`)
  }

  // Favorites / recent / expanded groups persist through the pure helpers
  let p = { favorites: [], recent: [], openGroups: [] }
  p = prefs.toggleFavorite(p, '/loans')
  p = prefs.toggleFavorite(p, '/membership/directory')
  assert(p.favorites.length === 2, 'favorites can be added')
  p = prefs.toggleFavorite(p, '/loans')
  assert(p.favorites.length === 1 && p.favorites[0] === '/membership/directory', 'favorites toggle off')
  p = prefs.pushRecent(p, '/a')
  p = prefs.pushRecent(p, '/b')
  p = prefs.pushRecent(p, '/a')
  assert(p.recent[0] === '/a' && p.recent.length === 2, 'recent list dedupes and keeps the newest first')
  p = prefs.toggleOpenGroup(p, 'loans')
  assert(p.openGroups.includes('loans'), 'group expansion is remembered')

  console.log(checks.map((c) => `PASS  ${c}`).join('\n'))
  if (failures.length) {
    console.log(`\n${failures.length} FAILED:`)
    failures.forEach((f) => console.log(`FAIL  ${f}`))
    process.exitCode = 1
  } else {
    console.log(`\nAll ${checks.length} navigation checks passed`)
  }
} finally {
  await server.close()
}
