import { readFileSync } from 'node:fs'
import vue from '@vitejs/plugin-vue'
import tailwind from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue(), tailwind(), {
    name: 'static-assets',
    generateBundle() {
      // Vite's module inventory doesn't include Tailwind's generated stylesheet.
      this.emitFile({
        type: 'asset', fileName: 'tailwind-license.txt',
        source: readFileSync('node_modules/tailwindcss/LICENSE', 'utf8'),
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        // Missing resources must not fall through to the HTML history fallback.
        if (req.url?.startsWith('/assets/')) req.headers.accept = 'application/octet-stream'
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
