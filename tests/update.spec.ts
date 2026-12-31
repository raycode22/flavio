import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { expect, test, type Page } from '@playwright/test'

// A real second origin lets Chromium update its worker script without rewriting dist.
async function withHost(run: (host: { url: string; fault: string; newer: boolean }) => Promise<void>) {
  const host = { url: '', fault: '', newer: false }
  const script = readFileSync('dist/sw.js', 'utf8')
  const html = readFileSync('dist/index.html', 'utf8')
  const next = html.replace('<html ', '<html data-release="next" ')
  const hash = (text: string) => createHash('sha256').update(text).digest('hex')
  const changed = script.replace(hash(html), hash(next)).replace(/version = '[a-f0-9]{16}'/, `version = '${hash(next).slice(0, 16)}'`)
  const server = createServer((request, response) => {
    const path = request.url!
    response.setHeader('Cache-Control', 'no-store')
    if (path === '/sw.js') {
      response.setHeader('Content-Type', 'text/javascript')
      if (host.fault === 'quota') response.write(`Cache.prototype.put = () => Promise.reject(new DOMException('Full', 'QuotaExceededError'));\n`)
      response.end(host.newer ? changed : script)
    } else if (path === '/' || path === '/privacy' || path.startsWith('/tools/')) {
      response.setHeader('Content-Type', 'text/html')
      response.end(host.newer ? next : html)
    } else if (host.fault === 'interrupt' && path === '/icon-512.png') {
      response.writeHead(503).end()
    } else if (/^\/(assets\/[\w.-]+\.(js|css)|icon-(192|512)\.png|flavio\.svg|manifest\.webmanifest)$/.test(path)) {
      const types: Record<string, string> = { js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', webmanifest: 'application/manifest+json' }
      response.setHeader('Content-Type', types[path.split('.').pop()!]!)
      response.end(readFileSync(`dist${path}`))
    } else response.writeHead(404).end()
  })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  try {
    const address = server.address()
    if (!address || typeof address === 'string') throw new Error('Missing test port')
    host.url = `http://127.0.0.1:${address.port}`
    await run(host)
  } finally {
    server.close()
    server.closeAllConnections()
  }
}

async function prepare(page: Page) {
  await page.getByRole('button', { name: 'Prepare offline access' }).click()
  await expect(page.getByText(/Offline status: ready/)).toBeVisible()
}

for (const fault of ['interrupt', 'quota']) {
  test(`${fault} during first preparation never reports readiness and allows retry`, async ({ page }) => {
    await withHost(async host => {
      host.fault = fault
      await page.goto(`${host.url}/privacy`)
      await page.getByRole('button', { name: 'Prepare offline access' }).click()
      await expect(page.getByText(/Offline status: incomplete/)).toBeVisible()
      expect(await page.evaluate(() => caches.keys())).toEqual([])
      host.fault = ''
      await prepare(page)
    })
  })
}

test('failed update keeps a usable release; successful update waits for the last editor', async ({ page, context }) => {
  await withHost(async host => {
    await page.goto(`${host.url}/privacy`)
    await prepare(page)
    const old = await page.evaluate(() => caches.keys())
    host.newer = true
    host.fault = 'interrupt'
    await page.getByRole('button', { name: 'Check for updates' }).click()
    await expect(page.getByText(/could not be verified/)).toBeVisible()
    expect(await page.evaluate(() => caches.keys())).toEqual(old)
    await context.setOffline(true)
    await page.reload()
    await expect(page.getByText(/Offline status: ready/)).toBeVisible()
    const editor = await context.newPage()
    await editor.goto(`${host.url}/tools/case-converter`)
    await editor.locator('#source').fill('still editing')
    await editor.locator('.primary').click()
    await context.setOffline(false)
    host.fault = ''
    await page.getByRole('button', { name: 'Check for updates' }).click()
    await expect(page.getByText(/Update available/)).toBeVisible()
    const staged = await page.evaluate(() => caches.keys())
    expect(staged).toHaveLength(2)
    await page.close()
    await context.setOffline(true)
    await expect(editor.locator('#source')).toHaveValue('still editing')
    await expect(editor.locator('#result')).toHaveValue('STILL EDITING')
    expect(await editor.evaluate(async () => (await navigator.serviceWorker.ready).waiting?.state)).toBe('installed')
    await editor.close()
    const reopened = await context.newPage()
    await reopened.goto(`${host.url}/tools/uuid`)
    await expect(reopened.locator('html')).toHaveAttribute('data-release', 'next')
    await reopened.locator('.primary').click()
    await expect(reopened.locator('#result')).not.toHaveValue('')
    await expect.poll(() => reopened.evaluate(() => caches.keys())).toEqual(staged.filter(key => !old.includes(key)))
  })
})
