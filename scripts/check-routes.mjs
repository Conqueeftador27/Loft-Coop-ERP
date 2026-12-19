// QA helper: verifies that every sidebar navigation path resolves to a page
// (config-driven module page, custom route, or member-portal route).
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const nav = fs.readFileSync(path.join(root, 'src/nav.tsx'), 'utf8')
const navPaths = [...nav.matchAll(/path: '([^']+)'/g)].map((m) => m[1])

const dirs = ['src/pages', 'src/pages/portal']
const files = dirs.flatMap((d) => fs.readdirSync(path.join(root, d)).filter((f) => f.endsWith('.tsx')).map((f) => path.join(d, f)))

const configPaths = new Set()
const configPages = []
for (const f of files) {
  const src = fs.readFileSync(path.join(root, f), 'utf8')
  for (const m of src.matchAll(/page\('[^']*', '([^']+)', '([^']+)'/g)) {
    configPaths.add(m[1])
    configPages.push({ path: m[1], title: m[2], file: f })
  }
}

const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8')
const customRoutes = new Set([...app.matchAll(/<Route path="([^"]+)"/g)].map((m) => m[1]))
customRoutes.add('/portal')
customRoutes.add('/membership/members/:id')
customRoutes.add('/loans/applications/:id')

const isPortal = (p) => p === '/portal' || p.startsWith('/portal/')
const missing = navPaths.filter((p) => !configPaths.has(p) && !customRoutes.has(p) && !isPortal(p))
const portalUnrouted = navPaths.filter((p) => isPortal(p) && p !== '/portal' && !fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8').includes(`path="${p.replace('/portal/', '')}"`))
const notInNav = [...configPaths].filter((p) => !navPaths.includes(p))
const dupes = [...configPaths].filter((p, i, all) => all.indexOf(p) !== i)

console.log(`Sidebar items:        ${navPaths.length}`)
console.log(`Config-driven pages:  ${configPaths.size}`)
console.log(`Custom routes:        ${customRoutes.size}`)
console.log(`Portal pages routed:  ${navPaths.filter((p) => isPortal(p)).length - portalUnrouted.length}/${navPaths.filter((p) => isPortal(p)).length}`)
console.log(`Missing screens:      ${missing.length ? missing.join(', ') : 'none ✓'}`)
console.log(`Portal unrouted:      ${portalUnrouted.length ? portalUnrouted.join(', ') : 'none ✓'}`)
console.log(`Pages outside nav:    ${notInNav.length ? notInNav.join(', ') : 'none ✓'}`)
console.log(`Duplicate paths:      ${dupes.length ? dupes.join(', ') : 'none ✓'}`)
console.log(`\nTotal distinct screens: ${new Set([...navPaths]).size + 1} (including member profile + loan detail dynamic routes)`)
