// Verifies the report filter engine: defaults, branch/period factors,
// dimension filtering and balanced totals.
import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const failures = []
const checks = []
const assert = (cond, msg) => {
  if (cond) checks.push(msg)
  else failures.push(msg)
}

try {
  const rf = await server.ssrLoadModule('/src/lib/reportFilters.ts')
  const reg = await server.ssrLoadModule('/src/pages/registry.ts')
  const pages = reg.MODULE_PAGES.filter((p) => p.report)

  const tb = pages.find((p) => p.path === '/accounting/trial-balance')
  assert(Boolean(tb), 'trial balance report page exists')

  // 1. Default filters leave the document untouched
  const def = rf.filterReport(tb.report, rf.DEFAULT_FILTERS)
  assert(def.factor === 1, 'default filter factor is 1')
  assert(JSON.stringify(def.report.rows) === JSON.stringify(tb.report.rows), 'default filters do not change rows')

  // 2. Branch filter scales the document
  const br2 = rf.filterReport(tb.report, { period: '2025-12', branch: 'BR2' })
  assert(br2.factor > 0.1 && br2.factor < 0.4, `BR2 factor is a branch share (got ${br2.factor.toFixed(4)})`)
  assert(br2.scaled, 'BR2 view is flagged as a demo allocation')
  assert(br2.report.rows[0][2] !== tb.report.rows[0][2], 'BR2 view changes monetary values')
  assert(br2.report.meta.some((m) => m.label === 'Branch' && m.value.includes('Bauang')), 'BR2 meta names the branch')
  assert(br2.report.notes.some((n) => n.toLowerCase().includes('demo allocation')), 'BR2 view adds the allocation note')

  // 3. Trial balance stays balanced under a branch filter
  const debit = br2.report.totals[2]
  const credit = br2.report.totals[3]
  assert(Math.abs(debit - credit) < 0.01, `trial balance stays balanced (${debit} vs ${credit})`)

  // 4. Period filter
  const nov = rf.filterReport(tb.report, { period: '2025-11', branch: 'ALL' })
  assert(Math.abs(nov.factor - 0.97) < 0.0001, `November factor is 0.97 (got ${nov.factor})`)
  assert(nov.report.meta.some((m) => m.label === 'Report period' && m.value.includes('November')), 'period meta names the month')
  assert(nov.report.period.includes('November 2025'), 'document period line includes the month')

  // 5. Dimension filtering when rows actually carry several branch names
  const branchNames = ['Main Office', 'Branch 2', 'Branch 3']
  const branchesInRow = (r) => branchNames.filter((b) => r.some((c) => typeof c === 'string' && c.includes(b)))
  const dimPage = pages.find((p) => new Set(p.report.rows.flatMap(branchesInRow)).size > 1)
  if (dimPage) {
    const dim = rf.filterReport(dimPage.report, { period: '2025-12', branch: 'BR2' })
    assert(dim.dimensionFiltered, `branch rows filtered on ${dimPage.path}`)
    assert(dim.report.rows.length < dimPage.report.rows.length, `row count drops on ${dimPage.path}`)
    const keptBranches = new Set(dim.report.rows.flatMap(branchesInRow))
    assert(!keptBranches.has('Main Office') && !keptBranches.has('Branch 3'), `other branches removed on ${dimPage.path}`)
  } else {
    checks.push('no multi-branch report found (skipped)')
  }

  // 6. KPI / chart / table helpers
  const kpi = rf.scaleKpi({ label: 'Portfolio', value: '₱42.00M' }, 0.25)
  assert(kpi.value === '₱10.50M', `KPI peso scaling (got ${kpi.value})`)
  const pctKpi = rf.scaleKpi({ label: 'PAR', value: '5.95%' }, 0.25)
  assert(pctKpi.value === '5.95%', 'KPI percentages are not scaled')
  const chart = rf.scaleChart({ type: 'bar', title: 'x', data: [{ m: 'Jan', value: 100, rate: 5 }], series: [{ key: 'value', label: 'v' }, { key: 'rate', label: 'r' }] }, 0.5)
  assert(chart.data[0].value === 50 && chart.data[0].rate === 5, 'chart values scale but rates do not')

  const table = {
    columns: [{ key: 'branch', label: 'Branch' }],
    rows: [
      { id: '1', branch: 'Main Office' },
      { id: '2', branch: 'Branch 2 – Bauang' },
      { id: '3', branch: 'Branch 3 – Agoo' },
    ],
  }
  const filtered = rf.filterTable(table, { period: '2025-12', branch: 'BR2' })
  assert(filtered.rows.length === 1 && filtered.rows[0].branch.includes('Bauang'), 'table rows filter by branch')

  console.log(checks.map((c) => `PASS  ${c}`).join('\n'))
  if (failures.length) {
    console.log(`\n${failures.length} FAILED:`)
    failures.forEach((f) => console.log(`FAIL  ${f}`))
    process.exitCode = 1
  } else {
    console.log(`\nAll ${checks.length} filter checks passed`)
  }
} finally {
  await server.close()
}
