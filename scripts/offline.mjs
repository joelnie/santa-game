import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { build } from 'vite'

// Local file URLs cannot import module chunks. Bundle once without the web
// build's vendor split, and put all scripts, styles and fonts in one document.
const { output } = await build({
  configFile: false,
  build: { write: false, assetsInlineLimit: Infinity, modulePreload: false },
})
const script = output.find(asset => asset.type === 'chunk')
const style = output.find(asset => asset.fileName.endsWith('.css'))
const page = output.find(asset => asset.fileName === 'index.html')
if (!script || !style || !page || output.length !== 3) throw new Error('Unexpected offline assets')

const licenses = await Promise.all(['three', '@fontsource/lilita-one', '@fontsource/nunito']
  .map(name => readFile(`node_modules/${name}/LICENSE`, 'utf8')))
const html = page.source
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${style.source}</style>`)
  .replace(/<script type="module"[^>]*><\/script>/, () => `<script type="module">${script.code}</script>`)
  .replace('</body>', () => `<!--\n${licenses.join('\n')}\n-->\n</body>`)
if (html.includes('src="/assets/') || html.includes('href="/assets/')) throw new Error('External assets remain')
await mkdir('dist', { recursive: true })
await writeFile('dist/Santas-Snowball-Run.html', html)
