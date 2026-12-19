// Runs scripts/smoke-entry.tsx through Vite's SSR pipeline.
import { createServer } from 'vite'

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
})

try {
  const mod = await server.ssrLoadModule('/scripts/smoke-entry.tsx')
  const results = await mod.run()
  const failed = results.filter((r) => !r.ok)
  for (const r of failed) {
    console.log(`FAIL  ${r.name}${r.error ? `\n        ${r.error.split('\n')[0]}` : ''}`)
  }
  console.log(`\n${results.length - failed.length}/${results.length} screens rendered successfully`)
  process.exitCode = failed.length ? 1 : 0
} finally {
  await server.close()
}
