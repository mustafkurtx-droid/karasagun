import { build } from 'vite'
import { readFile, writeFile, mkdir } from 'node:fs/promises'

// Keep the normal, cacheable Vite build intact. The review copy also works on file://.
const results = await build({
  configFile: false,
  build: {
    write: false,
    lib: { entry: 'src/main.ts', name: 'Karasagun', formats: ['iife'] },
  },
})
const assets = [results].flat().flatMap((r) => r.output)
const code = assets.find((a) => a.type === 'chunk').code
const css = assets.find((a) => a.fileName.endsWith('.css')).source
const template = await readFile('index.html', 'utf8')
const html = template
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace(
    /<script[^>]+src="\/src\/main.ts"[^>]*><\/script>/,
    () => '<script>' + code.replaceAll('</script', '<\\/script') + '</script>',
  )
if (html.includes('src="/src/') || !html.includes(code.slice(0, 90)))
  throw new Error('Taşınabilir paket doğrulanamadı.')
await mkdir('dist', { recursive: true })
await writeFile('dist/KARASAGUN.html', html)
