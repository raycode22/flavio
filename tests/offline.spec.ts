import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

async function prepare(page: Page) {
  await page.goto('/privacy')
  await page.getByRole('button', { name: 'Prepare offline access' }).click()
  await expect(page.getByText(/Offline status: ready/)).toBeVisible()
}

test('confirmed clear stops another tab’s job, preserves edits and unrelated storage, and permits new setup', async ({ page, context }) => {
  await prepare(page)
  await page.evaluate(() => caches.open('flavio-offline-unrelated').then(() => undefined))
  const editor = await context.newPage()
  await editor.addInitScript(() => {
    Object.defineProperty(window, 'Worker', { value: class {
      postMessage() {}
      terminate() { document.body.dataset.stopped = 'yes' }
    } })
  })
  await editor.goto('/tools/json-formatter')
  await editor.locator('#source').fill('42')
  await editor.locator('.primary').click()
  const clear = page.getByRole('button', { name: 'Clear all Flavio data' })
  page.once('dialog', dialog => dialog.dismiss())
  await clear.click()
  await expect(editor.locator('.primary')).toHaveText('Cancel')
  await expect(page.getByText(/Offline status: ready/)).toBeVisible()
  page.once('dialog', dialog => dialog.accept())
  await clear.click()
  await expect(page.getByText(/Offline resources removed/)).toBeVisible()
  await expect(editor.locator('body')).toHaveAttribute('data-stopped', 'yes')
  await expect(editor.locator('#source')).toHaveValue('42')
  await expect(editor.getByText(/Cancelled/)).toBeVisible()
  expect(await page.evaluate(() => caches.keys())).toEqual(['flavio-offline-unrelated'])
  expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0)
  await editor.close()
  await prepare(page)
})

test('browser connectivity changes do not imply or invalidate local readiness', async ({ page, context }) => {
  await page.goto('/privacy')
  await expect(page.getByText('Browser reports: online.')).toBeVisible()
  await expect(page.getByText(/Offline status: not-prepared/)).toBeVisible()
  await page.getByRole('button', { name: 'Prepare offline access' }).click()
  await expect(page.getByText(/Offline status: ready/)).toBeVisible()
  await context.setOffline(true)
  await expect(page.getByText('Browser reports: offline.')).toBeVisible()
  await expect(page.getByText(/Offline status: ready/)).toBeVisible()
  await context.setOffline(false)
  await expect(page.getByText('Browser reports: online.')).toBeVisible()
})

test.describe('narrow touch controls', () => {
  test.use({ viewport: { width: 320, height: 620 }, hasTouch: true, colorScheme: 'dark' })

  test('offline clipboard denial preserves the full result for download', async ({ page, context }) => {
    const fixtureJson = '["café"]'
    const formattedJson = '[\n  "café"\n]'
    await prepare(page)
    await context.grantPermissions([], { origin: new URL(page.url()).origin })
    await context.setOffline(true)
    await page.goto('/tools/json-formatter')
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
    await page.locator('#source').fill(fixtureJson)
    await page.locator('.primary').tap()
    await expect(page.locator('#result')).toHaveValue(formattedJson)
    await page.getByRole('button', { name: 'Copy' }).tap()
    await expect(page.getByRole('main').getByRole('status')).toContainText('copy it manually')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const saved = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Download .json' }).tap()
    expect(await readFile(await (await saved).path(), 'utf8')).toBe(formattedJson)
    await page.getByRole('button', { name: 'Reset' }).tap()
    await expect(page.locator('#source')).toBeFocused()
  })
})

test('failed cache removal reports incomplete and can be retried', async ({ page }) => {
  await prepare(page)
  await page.evaluate(() => {
    caches.delete = async () => false
  })
  page.once('dialog', dialog => dialog.accept())
  await page.getByRole('button', { name: 'Clear all Flavio data' }).click()
  await expect(page.getByText(/Could not verify removal of offline/)).toBeVisible()
  await expect(page.getByText(/Offline status: incomplete/)).toBeVisible()
  await page.reload()
  page.once('dialog', dialog => dialog.accept())
  await page.getByRole('button', { name: 'Clear all Flavio data' }).click()
  await expect(page.getByText(/Offline resources removed/)).toBeVisible()
  expect(await page.evaluate(() => caches.keys())).toEqual([])
})

const fixtures = [
  ['case-converter', 'Été 42!', 'ÉTÉ 42!'],
  ['text-formatter', '  a  b  \n\n\tc ', 'a  b\n\nc'],
  ['json-formatter', '{"n":9007199254740993,"n":1e3,"s":"a  b"}', '{\n  "n": 9007199254740993,\n  "n": 1e3,\n  "s": "a  b"\n}'],
  ['base64', 'café', 'Y2Fmw6k='],
  ['url-component', 'a+b /é', 'a%2Bb%20%2F%C3%A9'],
  ['uuid', '', /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/],
] as const

test('explicit preparation supports closed-tab offline restart, lazy tools, exports and empty filters', async ({ page, context, baseURL }) => {
  await page.goto('/')
  await expect(page.getByRole('searchbox')).toBeVisible()
  expect(await page.evaluate(() => navigator.serviceWorker.getRegistrations().then(r => r.length))).toBe(0)
  await prepare(page)
  await page.close()
  await context.setOffline(true)
  const tab = await context.newPage()
  const requests: string[] = []
  context.on('request', request => {
    if (!request.url().startsWith('blob:')) requests.push(`${request.method()} ${request.url()}`)
  })
  for (const [slug, input, expected] of fixtures) {
    const response = await tab.goto(`/tools/${slug}`)
    expect(response?.fromServiceWorker()).toBe(true)
    await expect(tab.locator('.primary')).toBeVisible()
    if (input) await tab.locator('#source').fill(input)
    await tab.locator('.primary').click()
    await expect(tab.locator('#result')).toHaveValue(expected)
    const result = await tab.locator('#result').inputValue()
    const pending = tab.waitForEvent('download')
    await tab.getByRole('button', { name: /Download/ }).click()
    expect(await readFile(await (await pending).path(), 'utf8')).toBe(result)
    await tab.getByRole('link', { name: /Back to catalog/ }).click()
    await expect(tab.getByRole('searchbox')).toBeVisible()
  }
  await tab.reload()
  for (const name of ['Image Tools', 'Video and Music/Audio Tools', 'PDF Tools', 'Security Tools', 'QR & Barcode Tools']) {
    await tab.getByRole('button', { name, exact: true }).click()
    await expect(tab.getByText(`No tools available yet in ${name}.`)).toHaveCount(1)
  }
  const paths = await tab.evaluate(async () => (await (await caches.open((await caches.keys())[0]!)).keys()).map(key => key.url))
  expect(paths).toContain(`${baseURL}/`)
  expect(paths.every(url => url.startsWith(`${baseURL}/`) && !new URL(url).search && !url.includes('/tools/'))).toBe(true)
  const allowed = new Set([...paths, ...fixtures.map(([slug]) => `${baseURL}/tools/${slug}`), `${baseURL}/sw.js`].map(url => `GET ${url}`))
  expect(requests.filter(request => !allowed.has(request))).toEqual([])
})

test('the browser parses the local standalone manifest and decodes both installation icons', async ({ page }) => {
  await page.goto('/privacy')
  const session = await page.context().newCDPSession(page)
  const { errors, data } = await session.send('Page.getAppManifest')
  expect(errors).toEqual([])
  const manifest = JSON.parse(data!)
  expect(manifest).toMatchObject({ name: 'Flavio local tools', short_name: 'Flavio', start_url: '/', scope: '/', display: 'standalone' })
  for (const size of [192, 512]) {
    const src = `/icon-${size}.png`
    expect(manifest.icons).toContainEqual(expect.objectContaining({ src, sizes: `${size}x${size}`, type: 'image/png' }))
    expect(await page.evaluate(async url => {
      const icon = new Image()
      icon.src = url
      await icon.decode()
      return [icon.naturalWidth, icon.naturalHeight]
    }, src)).toEqual([size, size])
  }
  await expect(page.getByText(/Installation alone does not prepare/)).toBeVisible()
})

test('eviction and corruption are identified, unaffected tools work, and repair restores only missing resources', async ({ page, context }) => {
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
  await page.goto('/tools/uuid')
  await page.getByRole('button', { name: 'Generate' }).click()
  await expect(page.locator('#result')).not.toHaveValue('')
  await page.goto('/privacy')
  await context.setOffline(false)
  const fetched: string[] = []
  context.on('request', request => {
    if (request.serviceWorker() && request.url().includes('/assets/')) fetched.push(new URL(request.url()).pathname)
  })
  await page.getByRole('button', { name: 'Prepare offline access' }).click()
  await expect(page.getByText(/Offline status: ready/)).toBeVisible()
  expect(fetched.sort()).toEqual(damaged.sort())
})
