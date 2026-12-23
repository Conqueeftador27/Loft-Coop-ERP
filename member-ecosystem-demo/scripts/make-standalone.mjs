// Produces a single self-contained HTML file from the Member Ecosystem demo build.
// Usage: vite build && node scripts/make-standalone.mjs
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const dist = path.join(root, 'dist')
const outDir = path.join(root, 'standalone')
const outFile = path.join(outDir, 'index.html')

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('dist/index.html not found. Run "..\\node_modules\\.bin\\vite.cmd build" first.')
  process.exit(1)
}

const resolveAsset = (href) => path.join(dist, href.replace(/^\.?\//, ''))
let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')

// Inline stylesheet(s)
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/g, (_, href) => {
  const css = fs.readFileSync(resolveAsset(href), 'utf8')
  return `<style>\n${css}\n</style>`
})

// Inline the application bundle
html = html.replace(/<script type="module"[^>]*src="([^"]+\.js)"[^>]*><\/script>/g, (_, src) => {
  const js = fs.readFileSync(resolveAsset(src), 'utf8').replace(/<\/script/gi, '<\\/script')
  return `<script type="module">\n${js}\n</script>`
})

// External references that won't exist next to a shared single file
html = html
  .replace(/<link rel="modulepreload"[^>]*>/g, '')
  .replace(/<link rel="icon"[^>]*>/g, '')
  .replace(/<link rel="manifest"[^>]*>/g, '')
  .replace(/<link rel="apple-touch-icon"[^>]*>/g, '')

if (/src="\.?\/assets|href="\.?\/assets/.test(html)) {
  console.error('Standalone build still references external assets. Aborting.')
  process.exit(1)
}

fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(outFile, html)

const externalTags = html.match(/<(?:script|link|img)[^>]+(?:src|href)="(?!#)[^"]+"/g) ?? []
console.log(`Single-file demo written to ${outFile} (${Math.round(fs.statSync(outFile).size / 1024)} KB)`)
console.log(`  inline module scripts: ${(html.match(/<script type="module">/g) ?? []).length}`)
console.log(`  inline style blocks:   ${(html.match(/<style>/g) ?? []).length}`)
console.log(`  external tags:         ${externalTags.length}`)
console.log(`  root element present:  ${html.includes('<div id="root">')}`)
if (externalTags.length > 0) {
  console.error('Unexpected external tags:', externalTags)
  process.exit(1)
}
