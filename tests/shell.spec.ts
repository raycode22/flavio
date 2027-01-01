import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { tools } from '../src/catalog'

test('the static distribution serves runtime, stylesheet and injected helper notices', async ({ request }) => {
  const notices = await (await request.get('/third-party-licenses.txt')).text()
  for (const name of ['@vue/reactivity', '@vue/runtime-core', '@vue/runtime-dom', '@vue/shared', 'vue-router']) {
    const license = await readFile(`node_modules/${name}/LICENSE`, 'utf8')
    expect(notices).toContain(license.trim())
    expect(notices).toContain(`## ${name} - `)
  }
  const css = await request.get('/tailwind-license.txt')
  expect(await css.text()).toBe(await readFile('node_modules/tailwindcss/LICENSE', 'utf8'))
  const helper = await request.get('/vite-license.txt')
  const core = await readFile('node_modules/vite/LICENSE.md', 'utf8')
  const notice = await helper.text()
  expect(notice).toContain('Copyright (c) 2019-present, VoidZero Inc. and Vite contributors')
  expect(notice.trim()).toBe(core.split('\n# Licenses of bundled dependencies')[0]?.trim())
})

test('keyboard discovery, recovery and a local-only production shell', async ({ page, baseURL }) => {
  const requests: string[] = []
  const logs: string[] = []
  page.on('console', entry => logs.push(entry.text()))
  page.on('pageerror', error => logs.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    requests.push(url.href)
    return url.origin === baseURL ? route.continue() : route.abort()
  })
  await page.goto('/')
  const search = page.getByRole('searchbox')
  await expect(search).toHaveAccessibleName('Search tools')
  await page.keyboard.press('Tab')
  const skip = page.getByText('Skip to content')
  await expect(skip).toBeFocused()
  await expect(skip).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(search).toBeFocused()
  await expect(page.locator('.brand img')).toHaveJSProperty('naturalWidth', 40)
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/flavio.svg')
  expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain('system-ui')
  const initial = [...requests]
  const marker = 'flavio-private-9042'
  await search.fill(`<img src="/${marker}">`)
  await expect(page.getByText('No matching tools')).toBeVisible()
  expect(requests).toEqual(initial)
  expect(await page.evaluate(async () => JSON.stringify([location.href, history.state, localStorage, sessionStorage, await caches.keys(), await indexedDB.databases()]))).not.toContain(marker)
  await page.getByRole('button', { name: 'Clear search and filters' }).click()
  await expect(search).toBeFocused()
  await expect(page.getByRole('listitem')).toHaveCount(tools.length)
  await search.fill('GUID')
  await expect(page.getByRole('listitem')).toHaveCount(1)
  expect(requests).toEqual(initial)
  expect(initial.filter(url => url.endsWith('.js'))).toHaveLength(1)
  await page.getByRole('link', { name: /UUID generator/ }).press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  const additions = requests.slice(initial.length)
  expect(additions).toHaveLength(3)
  expect(additions).toEqual(expect.arrayContaining([
    expect.stringMatching(/\/assets\/UuidGenerator-[\w-]+\.js$/),
    expect.stringMatching(/\/assets\/textTool-[\w-]+\.js$/),
    expect.stringMatching(/\/assets\/textTool-[\w-]+\.css$/),
  ]))
  await page.goBack()
  await expect(search).toHaveValue('')
  await page.getByRole('navigation', { name: 'Main' }).getByText('Privacy & data').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy & data')
  expect(requests.every(url => new URL(url).origin === baseURL)).toBe(true)
  expect(requests).toEqual([...initial, ...additions])
  expect(logs).toEqual([])
})

test('catalog links, direct loads, refresh and unknown addresses are recoverable', async ({ page, request }) => {
  await page.goto('/')
  for (const tool of tools) {
    await page.getByRole('link', { name: new RegExp(tool.name) }).click()
    await expect(page).toHaveURL(tool.route)
    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(tool.name)
    await expect(page.getByLabel('Result', { exact: true })).toHaveValue('')
    await expect(page.getByRole('button', { name: 'Copy' })).toBeDisabled()
    await page.getByText('← Back to catalog').click()
  }
  await page.goto('/tools/missing')
  await expect(page.getByRole('heading')).toHaveText('Page not found')
  await page.getByText('← Back to catalog').click()
  await expect(page.getByRole('searchbox')).toBeVisible()
  expect((await request.get('/assets/missing.js')).status()).toBe(404)
})

test('narrow navigation, category filter and reflow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'Menu' })
  await menu.press('Enter')
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await menu.click()
  const text = page.getByRole('button', { name: 'Text Tools', exact: true })
  await text.press('Space')
  await expect(text).toBeFocused()
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('listitem')).toHaveCount(2)
  await menu.click()
  await page.getByRole('navigation', { name: 'Main' }).getByText('Privacy & data').click()
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  for (const path of ['/privacy', '/', '/tools/json-formatter', '/unknown']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
})

test('theme follows the system, persists an override and clears only owned data', async ({ page }) => {
  await page.goto('/privacy')
  const theme = page.getByRole('combobox', { name: 'Theme' })
  await expect(theme).toHaveValue('system')
  await page.emulateMedia({ colorScheme: 'light' })
  const light = await page.locator('body').evaluate(el => getComputedStyle(el).color)
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('body')).not.toHaveCSS('color', light)
  await theme.selectOption('light')
  await page.reload()
  await expect(theme).toHaveValue('light')
  await expect(page.locator('body')).toHaveCSS('color', light)
  await page.evaluate(() => localStorage.setItem('other', 'untouched'))
  page.once('dialog', dialog => dialog.dismiss())
  await page.getByText('Reset preferences').click()
  await expect(theme).toHaveValue('light')
  page.once('dialog', dialog => dialog.accept())
  await page.getByText('Clear all Flavio data').click()
  await expect(theme).toHaveValue('system')
  expect(await page.evaluate(() => ({ ...localStorage }))).toEqual({ other: 'untouched' })
})

test('Flavio restores a legacy dark preference and clears only its own key', async ({ page, context, baseURL }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', entry => { if (entry.type() === 'error') errors.push(entry.text()) })
  await page.emulateMedia({ colorScheme: 'light' })
  await context.setStorageState({
    cookies: [],
    origins: [{ origin: new URL(baseURL!).origin, localStorage: [{ name: 'civit:theme', value: 'dark' }] }],
  })
  await page.goto('/privacy')
  const theme = page.getByRole('combobox', { name: 'Theme' })
  await expect(theme).toHaveValue('dark')
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')

  await page.evaluate(() => localStorage.setItem('other', 'untouched'))
  page.once('dialog', dialog => dialog.accept())
  await page.getByRole('button', { name: 'Clear all Flavio data' }).click()
  await expect(theme).toHaveValue('system')
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
  expect(await page.evaluate(() => ({ ...localStorage }))).toEqual({ other: 'untouched' })
  expect(errors).toEqual([])
})

test('denied storage leaves controls usable and never reports successful deletion', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new DOMException('Denied', 'SecurityError') },
  }))
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/privacy')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('combobox').selectOption('light')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('combobox').selectOption('dark')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  page.once('dialog', dialog => dialog.accept())
  await page.getByText('Clear all Flavio data').click()
  await expect(page.getByRole('status')).toContainText('Could not clear')
  await page.getByText('← Back to catalog').click()
  await page.getByRole('searchbox').fill('guid')
  await expect(page.getByRole('listitem')).toHaveCount(1)
})


test('a silent deletion failure keeps the original preference and reports uncertainty', async ({ page }) => {
  await page.goto('/privacy')
  await page.getByRole('combobox').selectOption('dark')
  await page.evaluate(() => { Storage.prototype.removeItem = () => undefined })
  page.once('dialog', dialog => dialog.accept())
  await page.getByText('Reset preferences').click()
  await expect(page.getByRole('status')).toContainText('Could not verify removal')
  await page.reload()
  await expect(page.getByRole('combobox')).toHaveValue('dark')
})

test('category order, placement and empty filters stay local and preserve the query', async ({ page }) => {
  await page.goto('/')
  const group = page.getByRole('group', { name: 'Categories' })
  const buttons = group.getByRole('button')
  const labels = ['All tools', 'Image Tools', 'Video and Music/Audio Tools', 'Text Tools',
    'PDF Tools', 'Coding Tools', 'Security Tools', 'QR & Barcode Tools']
  await expect(buttons).toHaveCount(labels.length)
  for (const [index, label] of labels.entries()) {
    await expect(buttons.nth(index)).toHaveAccessibleName(label)
  }
  await expect(group.locator('.count')).toHaveText(['6', '0', '0', '2', '0', '4', '0', '0'])
  const main = page.getByRole('main')
  const search = page.getByRole('searchbox')
  const requests: string[] = []
  page.on('request', request => requests.push(request.url()))
  const historyLength = await page.evaluate(() => history.length)
  await search.fill('minify')
  for (const label of labels.filter(name => !['All tools', 'Text Tools', 'Coding Tools'].includes(name))) {
    const button = group.getByRole('button', { name: label, exact: true })
    await button.press('Enter')
    await expect(button).toBeFocused()
    await expect(group.getByRole('button', { pressed: true })).toHaveAccessibleName(label)
    await expect(main.getByRole('heading', { level: 2 })).toHaveText(label)
    await expect(main.getByRole('heading', { level: 3 })).toHaveText('No tools available yet')
    await expect(main.getByRole('status')).toContainText(label)
    await expect(main.getByRole('listitem')).toHaveCount(0)
    await expect(search).toHaveValue('minify')
  }
  await group.getByRole('button', { name: 'Coding Tools' }).click()
  const names = main.getByRole('heading', { level: 3 })
  await expect(names).toHaveText(['JSON Formatter and Validator'])
  await search.clear()
  await expect(names).toHaveText(['JSON Formatter and Validator', 'Base64 text', 'URL component', 'UUID generator'])
  await group.getByRole('button', { name: 'Text Tools' }).click()
  await expect(names).toHaveText(['Case converter', 'Text formatter'])
  await group.getByRole('button', { name: 'Image Tools' }).click()
  await main.getByRole('button', { name: 'Clear search and filters' }).click()
  await expect(search).toBeFocused()
  await expect(main.getByRole('listitem')).toHaveCount(6)
  expect(await page.evaluate(() => history.length)).toBe(historyLength)
  expect(requests).toEqual([])
})

test('category sidebar combines with search and opens a category from another page', async ({ page }) => {
  await page.goto('/')
  const sidebar = page.getByRole('complementary', { name: 'Browse tools' })
  const coding = sidebar.getByRole('button', { name: 'Coding Tools' })
  const search = page.getByRole('searchbox')
  await expect(sidebar.getByRole('link')).toHaveCount(0)
  await search.fill('  TrIm  ')
  await expect(page.getByRole('link', { name: /Text formatter/ })).toBeVisible()
  await coding.press('Space')
  await expect(coding).toHaveAttribute('aria-pressed', 'true')
  await expect(search).toHaveValue('  TrIm  ')
  await expect(page.getByRole('heading', { name: 'No matching tools' })).toBeVisible()
  await page.getByRole('button', { name: 'Clear search and filters' }).click()
  await expect(sidebar.getByRole('button', { name: 'All tools' })).toHaveAttribute('aria-pressed', 'true')
  await expect(search).toBeFocused()
  await page.getByRole('link', { name: /Case converter/ }).click()
  await coding.click()
  await expect(page.getByRole('main')).toBeFocused()
  await expect(page.getByRole('heading', { name: 'Coding Tools' })).toBeVisible()
  await expect(page.getByRole('listitem')).toHaveCount(4)
  await page.setViewportSize({ width: 320, height: 680 })
  await expect(coding).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('listitem')).toHaveCount(4)
})

test('long names reflow with enlarged text and reduced motion removes card movement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const card = page.getByRole('link', { name: /Case converter/ })
  await card.hover()
  await expect(card).toHaveCSS('transition-duration', '0s')
  await expect(card.locator('.category span').last()).toHaveCSS('transform', 'none')
  const title = page.getByRole('heading', { level: 3 }).first()
  await title.evaluate(el => { el.textContent = 'Long tool name ' + 'unbroken'.repeat(12) })
  for (const width of [1280, 640, 320]) {
    await page.setViewportSize({ width, height: 720 })
    for (const size of ['100%', '200%']) {
      await page.evaluate(value => { document.documentElement.style.fontSize = value }, size)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px, ${size}`).toBe(true)
      // Firefox includes font overhang in scrollHeight even when the last line is fully visible.
      const fits = await title.evaluate(el => {
        const range = document.createRange()
        range.selectNodeContents(el)
        const text = range.getBoundingClientRect()
        const description = el.nextElementSibling!.getBoundingClientRect()
        return el.scrollWidth <= el.clientWidth && text.bottom <= description.top &&
          (getComputedStyle(el).overflowY === 'visible' || el.scrollHeight <= el.clientHeight)
      })
      expect(fits, `${width}px, ${size}`).toBe(true)
    }
  }
})

test('Back and Forward restore destinations without restoring catalog filters', async ({ page }) => {
  await page.goto('/')
  const search = page.getByRole('searchbox')
  const coding = page.getByRole('button', { name: 'Coding Tools' })
  await coding.click()
  await search.fill('  JSON formatter  ')
  await expect(page.getByRole('main').getByRole('status')).toHaveText('1 tool')
  await page.getByRole('link', { name: /Available.*JSON Formatter/ }).click()
  await expect(page).toHaveURL('/tools/json-formatter')
  await page.goBack()
  await expect(page).toHaveURL('/')
  await expect(search).toHaveValue('')
  await expect(page.getByRole('button', { name: 'All tools' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('listitem')).toHaveCount(tools.length)
  await page.goForward()
  await expect(page).toHaveURL('/tools/json-formatter')
  await expect(page).toHaveTitle('JSON Formatter and Validator · Flavio')
  await expect(page.getByRole('main')).toBeFocused()
  await page.getByRole('link', { name: 'Back to catalog' }).click()
  await expect(search).toHaveValue('')
  await expect(page.getByRole('main')).toBeFocused()
})

test('failed lazy navigation preserves search and offers fresh retry or another tool', async ({ page }) => {
  await page.route('**/assets/CaseConverter-*.js', route => route.abort())
  await page.goto('/')
  const search = page.getByRole('searchbox')
  await search.fill('uppercase')
  await page.getByRole('link', { name: /Case converter/ }).click()
  await expect(page.getByRole('alert')).toContainText('could not load')
  await expect(search).toHaveValue('uppercase')
  await search.fill('GUID')
  await page.getByRole('link', { name: /UUID generator/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('UUID generator')
  await expect(page.getByText('Retry with a fresh page')).toHaveCount(0)
  await page.goto('/tools/case-converter')
  await expect(search).toBeVisible()
  await page.unroute('**/assets/CaseConverter-*.js')
  await page.getByRole('link', { name: 'Retry with a fresh page' }).press('Enter')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Case converter')
  await expect(page.locator('#source')).toBeEditable()
})
