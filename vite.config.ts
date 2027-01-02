import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import tailwind from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue(), tailwind(), {
    name: 'static-assets',
    generateBundle() {
      // The module inventory omits Vite's injected preload helper and Tailwind CSS.
      const viteLicense = readFileSync('node_modules/vite/LICENSE.md', 'utf8')
      const boundary = viteLicense.indexOf('# Licenses of bundled dependencies')
      if (boundary < 1) throw new Error('Review the Vite core license before distribution')
      this.emitFile({
        type: 'asset', fileName: 'vite-license.txt',
        source: viteLicense.slice(0, boundary).trimEnd() + '\n',
      })
      this.emitFile({
        type: 'asset', fileName: 'tailwind-license.txt',
        source: readFileSync('node_modules/tailwindcss/LICENSE', 'utf8'),
      })
    },
    async writeBundle({ dir }) {
      if (!dir) throw new Error('Offline inventory requires a build directory')
      // Load with Node after bundling so config loading never follows Vue lazy imports.
      const { tools }: typeof import('./src/catalog') = await import(pathToFileURL(resolve('src/catalog.ts')).href)
      type Entry = { url: string; revision: string; type: string }
      const entries: Entry[] = []
      const add = (url: string, file: string, type: string) => {
        const bytes = readFileSync(file)
        entries.push({ url, revision: createHash('sha256').update(bytes).digest('hex'), type })
      }
      add('/', join(dir, 'index.html'), 'text/html')
      for (const fileName of readdirSync(join(dir, 'assets')).filter(name => !name.startsWith('ToolPreview-') && /\.(?:js|css)$/.test(name))) {
        add(`/assets/${fileName}`, join(dir, 'assets', fileName), fileName.endsWith('.css') ? 'text/css' : 'javascript')
      }
      const publicResources = [
        ['/flavio.svg', 'image/svg+xml'],
        ['/icon-192.png', 'image/png'],
        ['/icon-512.png', 'image/png'],
        ['/manifest.webmanifest', 'application/manifest+json'],
        ['/fluent-license.txt', 'text/plain'],
        ['/third-party-licenses.txt', 'text/plain'],
        ['/tailwind-license.txt', 'text/plain'],
        ['/vite-license.txt', 'text/plain'],
      ] as const
      for (const [url, type] of publicResources) add(url, join(dir, url), type)
      entries.sort((a, b) => a.url < b.url ? -1 : a.url > b.url ? 1 : 0)
      const routes = ['/', '/privacy', ...tools.map(tool => tool.route)]
      const worker = readFileSync('src/distribution.js', 'utf8')
      const workerRevision = createHash('sha256').update(worker).digest('hex')
      const inventory = JSON.stringify({ entries, routes, workerRevision })
      const version = createHash('sha256').update(inventory).digest('hex').slice(0, 16)
      writeFileSync(join(dir, 'sw.js'), `const build = ${inventory}, version = '${version}'\n${worker}`)
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        // Missing resources must not fall through to the HTML history fallback.
        const path = req.url?.split('?')[0] ?? ''
        if (path.startsWith('/assets/') || /\.(?:js|css|webmanifest|svg|png|txt)$/i.test(path)) {
          req.headers.accept = 'application/octet-stream'
        }
        next()
      })
    },
  }],
  build: { modulePreload: { polyfill: false }, license: { fileName: 'third-party-licenses.txt' } },
  preview: {
    headers: {
      'Content-Security-Policy': "default-src 'self'; base-uri 'none'; object-src 'none'; form-action 'none'; frame-ancestors 'none'",
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    },
  },
  test: { include: ['tests/**/*.test.ts'] },
})
