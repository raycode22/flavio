import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { expect, test, type Page } from '@playwright/test'

// A real second origin lets us change releases and observe worker requests across engines.
async function withHost(run: (host: { url: string; fault: string; newer: boolean; assets: string[] }) => Promise<void>) {
  const host = { url: '', fault: '', newer: false, assets: [] as string[] }
  const script = readFileSync('dist/sw.js', 'utf8')
  const html = readFileSync('dist/index.html', 'utf8')
  const entry = html.match(/\/assets\/index-[\w-]+\.css/)![0]
  const next = html.replace('<html ', '<html data-release="next" ').replace(entry, '/assets/next.css')
  const hash = (text: string) => createHash('sha256').update(text).digest('hex')
  const original = script.match(/^const build = (.+), version = /)![1]!
  const inventory = original.replace(hash(html), hash(next)).replace(entry, '/assets/next.css')
  const changed = script.replace(original, inventory).replace(/version = '[a-f0-9]{16}'/, `version = '${hash(inventory).slice(0, 16)}'`)
  const server = createServer((request, response) => {
    const path = request.url!
    if (path.startsWith('/assets/')) host.assets.push(path)
    response.setHeader('Cache-Control', 'no-store')
    if (path === '/sw.js') {
      response.setHeader('Content-Type', 'text/javascript')
      if (host.fault === 'quota') response.write(`Cache.prototype.put = () => Promise.reject(new DOMException('Full', 'QuotaExceededError'));\n`)
      response.end(host.newer ? changed : script)
    } else if (path === '/' || path === '/privacy' || path.startsWith('/tools/')) {
      response.setHeader('Content-Type', 'text/html')
      response.end(host.newer ? next : html)
    } else if (host.fault === 'stall' && path === '/icon-512.png' && request.headers['sec-fetch-dest'] === 'empty') {
      host.fault = 'pending'
      response.on('close', () => { host.fault = '' })
    } else if (host.fault === 'interrupt' && path === '/icon-512.png') {
      response.writeHead(503).end()
    } else if (/^\/(assets\/[\w.-]+\.(js|css)|icon-(192|512)\.png|flavio\.svg|manifest\.webmanifest|(?:fluent-license|third-party-licenses|tailwind-license|vite-license)\.txt)$/.test(path)) {
      const types: Record<string, string> = { js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', webmanifest: 'application/manifest+json', txt: 'text/plain' }
      response.setHeader('Content-Type', types[path.split('.').pop()!]!)
      response.end(readFileSync(`dist${path === '/assets/next.css' ? entry : path}`))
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

test('eviction and corruption are identified, unaffected tools work, and repair restores only missing resources', async ({ page, context }) => {
  await withHost(async host => {
    await page.goto(`${host.url}/privacy`)
    await prepare(page)
    const damaged = await page.evaluate(async () => {
      const cache = await caches.open((await caches.keys())[0]!)
      const urls = (await cache.keys()).map(r => new URL(r.url).pathname)
      const missing = urls.find(url => /CaseConverter-.*\.js$/.test(url))!
      const corrupt = urls.find(url => /TextFormatter-.*\.js$/.test(url))!
      await cache.delete(missing)
      await cache.put(corrupt, new Response('changed', { headers: { 'Content-Type': 'text/javascript' } }))
      return [missing, corrupt]
    })
    await context.setOffline(true)
    await page.reload()
    await expect(page.getByText(/Offline status: incomplete/)).toBeVisible()
    for (const path of damaged) await expect(page.getByText(/Missing or changed/)).toContainText(path)
    await page.goto(`${host.url}/tools/uuid`)
    await page.getByRole('button', { name: 'Generate' }).click()
    await expect(page.locator('#result')).not.toHaveValue('')
    await page.goto(`${host.url}/privacy`)
    await expect(page.getByText(/Offline status: incomplete/)).toBeVisible()
    host.assets.length = 0
    await context.setOffline(false)
    await prepare(page)
    expect(host.assets.sort()).toEqual(damaged.sort())
  })
})

test('clear from a second tab aborts in-flight installation and resets both views', async ({ page, context }) => {
  await withHost(async host => {
    await page.goto(`${host.url}/privacy`)
    const second = await context.newPage()
    await second.goto(`${host.url}/privacy`)
    host.fault = 'stall'
    await page.getByRole('button', { name: 'Prepare offline access' }).click()
    await expect.poll(() => host.fault).toBe('pending')
    second.once('dialog', dialog => dialog.accept())
    await second.getByRole('button', { name: 'Clear all Flavio data' }).click()
    await expect.poll(() => host.fault).toBe('')
    await expect(second.getByText(/Offline resources removed/)).toBeVisible()
    await expect(page.getByText(/Offline status: not-prepared/)).toBeVisible()
    expect(await page.evaluate(() => caches.keys())).toEqual([])
    await prepare(page)
  })
})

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

test('damage after staging boots the previous build offline until repair and a new startup', async ({ page, context }) => {
  await withHost(async host => {
    await page.goto(`${host.url}/privacy`)
    await prepare(page)
    const old = await page.evaluate(() => caches.keys())
    host.newer = true
    await page.getByRole('button', { name: 'Check for updates' }).click()
    await expect(page.getByText(/Update available/)).toBeVisible()
    const candidate = await page.evaluate(async names => {
      const key = (await caches.keys()).find(name => !names.includes(name))!
      const cache = await caches.open(key)
      await cache.delete('/assets/next.css')
      return key
    }, old)
    await context.setOffline(true)
    await page.close()
    const tab = await context.newPage()
    await tab.goto(`${host.url}/privacy`)
    await expect(tab.locator('html')).not.toHaveAttribute('data-release', 'next')
    await expect(tab.getByText(/Offline status: incomplete/)).toBeVisible()
    await expect(tab.getByText(/Missing or changed/)).toContainText('/assets/next.css')
    await tab.goto(`${host.url}/tools/case-converter`)
    await tab.locator('#source').fill('retained')
    await tab.locator('.primary').click()
    await expect(tab.locator('#result')).toHaveValue('RETAINED')
    await tab.goto(`${host.url}/privacy`)
    await context.setOffline(false)
    await prepare(tab)
    expect(await tab.evaluate(() => caches.keys())).toHaveLength(2)
    await context.setOffline(true)
    await tab.reload()
    await expect(tab.locator('html')).toHaveAttribute('data-release', 'next')
    await expect(tab.getByText(/Offline status: ready/)).toBeVisible()
    await expect.poll(() => tab.evaluate(() => caches.keys())).toEqual([candidate])
  })
})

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
    await expect(editor.getByText(/Update available/)).toBeVisible()
    const staged = await page.evaluate(() => caches.keys())
    expect(staged).toHaveLength(2)
    await page.close()
    await context.setOffline(true)
    await expect(editor.locator('#source')).toHaveValue('still editing')
    await expect(editor.locator('#result')).toHaveValue('STILL EDITING')
    expect(await editor.evaluate(async () => (await navigator.serviceWorker.ready).waiting?.state)).toBe('installed')
    await editor.close()
    const reopened = await context.newPage()
    await reopened.addInitScript(() => {
      Object.defineProperty(PerformanceNavigationTiming.prototype, 'workerStart', { get: () => 0 })
    })
    await reopened.goto(`${host.url}/tools/uuid`)
    await expect(reopened.locator('html')).toHaveAttribute('data-release', 'next')
    await reopened.locator('.primary').click()
    await expect(reopened.locator('#result')).not.toHaveValue('')
    await expect.poll(() => reopened.evaluate(() => caches.keys())).toEqual(staged.filter(key => !old.includes(key)))
  })
})
