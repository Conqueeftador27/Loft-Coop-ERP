// Produces a single self-contained HTML file from the Vite build output.
// Usage: npm run build && node scripts/make-standalone.mjs
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const dist = path.join(root, 'dist-standalone')
const outDir = path.join(root, 'standalone')
const outFile = path.join(outDir, 'index.html')

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('dist-standalone/index.html not found. Run "npm run build:standalone" first.')
  process.exit(1)
}

let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')

// Inline stylesheet(s)
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/g, (_, href) => {
  const css = fs.readFileSync(path.join(dist, href.replace(/^\//, '')), 'utf8')
  return `<style>\n${css}\n</style>`
})

// Inline the application bundle (single chunk, no dynamic imports)
html = html.replace(/<script type="module"[^>]*src="([^"]+\.js)"[^>]*><\/script>/g, (_, src) => {
  const js = fs.readFileSync(path.join(dist, src.replace(/^\//, '')), 'utf8').replace(/<\/script/gi, '<\\/script')
  return `<script type="module">\n${js}\n</script>`
})

// These point at files that won't exist next to a shared single file (PWA features need HTTPS/localhost)
html = html
  .replace(/<link rel="modulepreload"[^>]*>/g, '')
  .replace(/<link rel="icon"[^>]*>/g, '')
  .replace(/<link rel="manifest"[^>]*>/g, '')
  .replace(/<link rel="apple-touch-icon"[^>]*>/g, '')

if (/src="\/assets|href="\/assets/.test(html)) {
  console.error('Standalone build still references external assets. Aborting.')
  process.exit(1)
}

fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(outFile, html)
const kb = Math.round(fs.statSync(outFile).size / 1024)

// Verification summary
const externalTags = html.match(/<(?:script|link|img)[^>]+(?:src|href)="(?!#)[^"]+"/g) ?? []
console.log(`Standalone demo written to ${outFile} (${kb} KB)`)
console.log(`  inline module scripts: ${(html.match(/<script type="module">/g) ?? []).length}`)
console.log(`  inline style blocks:   ${(html.match(/<style>/g) ?? []).length}`)
console.log(`  external tags:         ${externalTags.length}`)
console.log(`  root element present:  ${html.includes('<div id="root">')}`)
if (externalTags.length > 0) {
  console.error('Unexpected external tags:', externalTags)
  process.exit(1)
}
