import { expect, test } from '@playwright/test'
import { tools } from '../src/catalog'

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
  await expect(search).toHaveAccessibleName('Search upcoming tools')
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
  await search.fill('PRETTY PRINT')
  await page.getByRole('link', { name: /JSON formatter/ }).press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  await page.goBack()
  await expect(search).toHaveValue('')
  await page.getByRole('navigation', { name: 'Main' }).getByText('Privacy & data').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy & data')
  expect(requests.every(url => new URL(url).origin === baseURL)).toBe(true)
  expect(requests).toEqual(initial)
  expect(logs).toEqual([])
})

test('preview links, direct loads, refresh and unknown addresses are recoverable', async ({ page, request }) => {
  await page.goto('/')
  for (const tool of tools) {
    await page.getByRole('link', { name: new RegExp(tool.name) }).click()
    await expect(page).toHaveURL(tool.route)
    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(tool.name)
    await expect(page.getByText(/not available in the preview/)).toBeVisible()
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
  const text = page.getByRole('button', { name: 'Text', exact: true })
  await text.press('Space')
  await expect(text).toBeFocused()
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('listitem')).toHaveCount(2)
  await menu.click()
  await page.getByRole('navigation', { name: 'Main' }).getByText('Privacy & data').click()
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  for (const path of ['/privacy', '/', '/tools/json', '/unknown']) {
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

test('category sidebar combines with search and opens a category from another page', async ({ page }) => {
  await page.goto('/')
  const sidebar = page.getByRole('complementary', { name: 'Browse tools' })
  const developer = sidebar.getByRole('button', { name: 'Developer' })
  const search = page.getByRole('searchbox')
  await expect(sidebar.getByRole('button')).toHaveCount(3)
  await expect(sidebar.getByRole('link')).toHaveCount(0)
  await search.fill('trim')
  await developer.press('Space')
  await expect(developer).toHaveAttribute('aria-pressed', 'true')
  await expect(search).toHaveValue('trim')
  await expect(page.getByRole('heading', { name: 'No matching tools' })).toBeVisible()
  await page.getByRole('button', { name: 'Clear search and filters' }).click()
  await expect(sidebar.getByRole('button', { name: 'All tools' })).toHaveAttribute('aria-pressed', 'true')
  await expect(search).toBeFocused()
  await page.getByRole('link', { name: /Case converter/ }).click()
  await developer.click()
  await expect(page.getByRole('main')).toBeFocused()
  await expect(page.getByRole('heading', { name: 'Developer' })).toBeVisible()
  await expect(page.getByRole('listitem')).toHaveCount(4)
  await page.setViewportSize({ width: 320, height: 680 })
  await expect(developer).toHaveAttribute('aria-pressed', 'true')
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
