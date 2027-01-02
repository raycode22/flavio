import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

const path = '/tools/uuid'
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
function controls(page: Page) {
  const main = page.getByRole('main')
  return {
    generate: main.getByRole('button', { name: 'Generate' }), result: main.getByLabel('Result'),
    copy: main.getByRole('button', { name: 'Copy' }), save: main.getByRole('button', { name: 'Download .txt' }),
    reset: main.getByRole('button', { name: 'Reset' }), alert: main.getByRole('alert'), status: main.getByRole('status'),
  }
}

test('Coding Tools aliases open a fresh UUID generator; native generation stays local', async ({ page, baseURL }) => {
  const requests: string[] = []
  const logs: string[] = []
  page.on('console', entry => logs.push(entry.text()))
  page.on('pageerror', error => logs.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    requests.push(url.href)
    return url.origin === baseURL ? route.continue() : route.abort()
  })
  await page.addInitScript(() => {
    const unexpected = () => console.error('unexpected clipboard access')
    Object.defineProperty(navigator, 'clipboard', { value: {
      read: unexpected, readText: unexpected, write: unexpected, writeText: unexpected,
    } })
    const native = crypto.randomUUID.bind(crypto)
    const calls: string[] = []
    Object.assign(window, { calls })
    Object.defineProperty(crypto, 'randomUUID', { value: () => {
      const id = native()
      calls.push(id)
      return id
    } })
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Coding Tools', exact: true }).click()
  const card = page.getByRole('link', { name: /Available.*UUID generator/ })
  for (const alias of ['GUID', 'random ID']) {
    await page.getByRole('searchbox').fill(alias)
    await expect(card).toBeVisible()
    await expect(page.getByRole('listitem')).toHaveCount(1)
  }
  await card.press('Enter')
  await expect(page).toHaveURL(path)
  await expect(page.getByRole('main')).toBeFocused()
  const { generate, result, reset, copy, save } = controls(page)
  const calls = () => page.evaluate(() => Reflect.get(window, 'calls'))
  await expect(result).toHaveValue('')
  await expect(copy).toBeDisabled()
  await expect(save).toBeDisabled()
  expect(await calls()).toEqual([])
  const before = [...requests]
  await generate.click()
  await expect(result).toHaveValue(uuid)
  const value = await result.inputValue()
  expect(await calls()).toEqual([value])
  const stored = await page.evaluate(async () => JSON.stringify([location.href, history.state, localStorage,
    sessionStorage, document.cookie, await indexedDB.databases(), await caches.keys()]))
  expect(stored).not.toContain(value)
  await reset.click()
  expect(await calls()).toEqual([value])
  await generate.click()
  await expect(result).toHaveValue(uuid)
  expect(await calls()).toEqual([value, await result.inputValue()])
  expect(requests).toEqual(before)
  await page.goBack()
  await expect(page.getByRole('searchbox')).toBeVisible()
  await page.goForward()
  await expect(result).toHaveValue('')
  expect(await calls()).toHaveLength(2)
  await generate.click()
  await page.reload()
  await expect(result).toHaveValue('')
  expect(await calls()).toEqual([])
  expect(requests.every(url => new URL(url).origin === baseURL && !url.includes(value))).toBe(true)
  expect(logs).toEqual([])
})

test('keyboard generation, unavailable capability, retry and reset at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto(path)
  const { generate, result, reset, copy, save, status, alert } = controls(page)
  await page.getByRole('link', { name: 'Back to catalog' }).focus()
  await page.keyboard.press('Tab')
  await expect(generate).toBeFocused()
  await page.keyboard.press('Space')
  await expect(result).toHaveValue(uuid)
  await page.keyboard.press('Tab')
  await expect(result).toBeFocused()
  await page.evaluate(() => { Object.defineProperty(crypto, 'randomUUID', { configurable: true, value: undefined }) })
  await generate.press('Enter')
  await expect(generate).toBeFocused()
  await expect(generate).toHaveAccessibleDescription(/HTTPS/)
  await expect(alert).toContainText('unavailable')
  await expect(result).toHaveValue('')
  await expect(status).toBeEmpty()
  await expect(copy).toBeDisabled()
  await expect(save).toBeDisabled()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await reset.press('Enter')
  await expect(alert).toBeEmpty()
  await expect(generate).toBeFocused()
  await generate.press('Space')
  await expect(alert).toContainText('unavailable')
  await page.evaluate(() => Reflect.deleteProperty(crypto, 'randomUUID'))
  await generate.press('Enter')
  await expect(alert).toBeEmpty()
  await expect(result).toHaveValue(uuid)
  await reset.press('Space')
  await expect(generate).toBeFocused()
  await expect(status).toBeEmpty()
  await expect(result).toHaveValue('')
})

test('explicit copy, manual selection after denial, and exact current UUID download', async ({ page }) => {
  await page.goto(path)
  const { generate, result, copy, save, status } = controls(page)
  await page.evaluate(() => {
    const writes: string[] = []
    Object.assign(window, { writes })
    Object.defineProperty(navigator, 'clipboard', { value: {
      async writeText(text: string) {
        if (writes.length) throw new Error('Denied')
        writes.push(text)
      },
    } })
  })
  await generate.click()
  const first = await result.inputValue()
  await copy.click()
  await expect(status).toHaveText('Result copied.')
  expect(await page.evaluate(() => Reflect.get(window, 'writes'))).toEqual([first])
  await generate.click()
  await expect(result).toHaveValue(uuid)
  const current = await result.inputValue()
  await copy.click()
  await expect(status).toContainText('copy it manually')
  await result.selectText()
  expect(await result.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(current)
  const download = page.waitForEvent('download')
  await save.click()
  const file = await download
  expect(file.suggestedFilename()).toBe('flavio-uuid.txt')
  expect(await readFile(await file.path())).toEqual(Buffer.from(current))
  await page.evaluate(() => { window.dispatchEvent(new Event('pagehide')) })
  await expect(result).toHaveValue('')
  await expect(copy).toBeDisabled()
})
