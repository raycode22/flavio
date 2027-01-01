import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

const path = '/tools/case-converter'

test('case expansion never splits a preview emoji or shortens the copied result', async ({ page }) => {
  await page.goto(path)
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: (text: string) => { document.body.dataset.copied = text } },
  }))
  const text = 'ß'.repeat(16383) + 'x🙂end'
  await page.getByLabel('Source text').fill(text)
  await page.getByRole('button', { name: 'Convert' }).click()
  await expect(page.getByLabel('Result')).toHaveValue('SS'.repeat(16383) + 'X')
  await expect(page.getByLabel('Result')).toHaveAccessibleDescription(/Partial preview/)
  await page.getByRole('button', { name: 'Copy' }).click()
  expect(await page.evaluate(() => document.body.dataset.copied)).toBe(text.toUpperCase())
})

test('discovery loads only TXT1; keyboard conversion invalidates stale results and downloads UTF-8', async ({ page }) => {
  const scripts: string[] = []
  page.on('request', request => {
    if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname)
  })
  await page.goto('/')
  await expect(page.getByRole('link', { name: /Available/ })).toHaveCount(6)
  await expect(page.getByRole('link', { name: /Upcoming/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Text Tools', exact: true }).click()
  const card = page.getByRole('link', { name: /Available.*Case converter/ })
  for (const term of ['Case converter', 'uppercase', 'lowercase']) {
    await page.getByRole('searchbox').fill(term)
    await expect(card).toBeVisible()
  }
  expect(scripts).toHaveLength(1)
  await card.press('Enter')
  await expect(page).toHaveURL(path)
  const main = page.getByRole('main')
  await expect(main).toBeFocused()
  expect(scripts.slice(1).sort()).toEqual([
    expect.stringMatching(/^\/assets\/CaseConverter-[\w-]+\.js$/),
    expect.stringMatching(/^\/assets\/[Tt]extTool-[\w-]+\.js$/),
  ])
  const source = page.getByLabel('Source text')
  const result = page.getByLabel('Result')
  const copy = page.getByRole('button', { name: 'Copy' })
  const save = page.getByRole('button', { name: 'Download .txt' })
  const convert = page.getByRole('button', { name: 'Convert' })
  await source.fill('Été 42!')
  await expect(result).toHaveValue('')
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Uppercase')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(convert).toBeFocused()
  await expect(convert).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Enter')
  await expect(result).toHaveValue('ÉTÉ 42!')
  await expect(source).toHaveValue('Été 42!')
  await page.getByLabel('Uppercase').press('ArrowRight')
  await expect(page.getByLabel('Lowercase')).toBeChecked()
  await expect(result).toHaveValue('')
  await expect(copy).toBeDisabled()
  await convert.click()
  await expect(result).toHaveValue('été 42!')
  await source.fill('  ÉTÉ 42!\n\tÖ 🙂 ')
  await expect(result).toHaveValue('')
  await expect(save).toBeDisabled()
  await convert.click()
  const expected = '  été 42!\n\tö 🙂 '
  await expect(result).toHaveValue(expected)
  const downloaded = page.waitForEvent('download')
  await save.click()
  const file = await downloaded
  expect(file.suggestedFilename()).toMatch(/\.txt$/)
  expect(await readFile(await file.path())).toEqual(Buffer.from(expected, 'utf8'))
})

test('copy is explicit; denial and missing clipboard leave selectable output', async ({ page }) => {
  const writes: string[] = []
  const reads: string[] = []
  await page.exposeFunction('writeResult', (text: string) => { writes.push(text) })
  await page.exposeFunction('readAttempt', () => { reads.push('read') })
  await page.addInitScript(() => {
    const api = window as Window & { writeResult?: (text: string) => Promise<void>; readAttempt?: () => void }
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      read: api.readAttempt, readText: api.readAttempt, writeText: api.writeResult,
    } })
  })
  await page.goto(path)
  await page.getByLabel('Source text').fill('Été 42!')
  await page.getByRole('button', { name: 'Convert' }).click()
  expect(writes).toEqual([])
  const copy = page.getByRole('button', { name: 'Copy' })
  const status = page.getByRole('main').getByRole('status')
  await copy.click()
  await expect(status).toHaveText('Result copied.')
  expect(writes).toEqual(['ÉTÉ 42!'])
  for (const denied of [true, false]) {
    await page.evaluate(blocked => Object.defineProperty(navigator, 'clipboard', {
      configurable: true, value: blocked ? { writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')) } : undefined,
    }), denied)
    await copy.click()
    await expect(status).toContainText('Could not copy')
    const result = page.getByLabel('Result')
    await expect(result).not.toBeEditable()
    await result.selectText()
    expect(await result.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe('ÉTÉ 42!')
  }
  expect(reads).toEqual([])
})

test('invalid input can be corrected and reset preserves preferences', async ({ page }) => {
  await page.goto(path)
  await page.getByRole('combobox').selectOption('dark')
  const source = page.getByLabel('Source text')
  const result = page.getByLabel('Result')
  const convert = page.getByRole('button', { name: 'Convert' })
  const reset = page.getByRole('button', { name: 'Reset' })
  await page.getByLabel('Lowercase').check()
  await source.fill('  \n ')
  await convert.click()
  await expect(source).toBeFocused()
  await expect(source).toHaveAccessibleDescription(/Enter text/)
  await expect(source).toHaveValue('  \n ')
  await expect(page.getByRole('alert')).toContainText('Enter text')
  await source.fill('ABC')
  await convert.click()
  await expect(result).toHaveValue('abc')
  await reset.click()
  await expect(source).toBeFocused()
  await expect(source).toHaveValue('')
  await expect(result).toHaveValue('')
  await expect(page.getByLabel('Uppercase')).toBeChecked()
  await expect(page.getByRole('main').getByRole('status')).toBeEmpty()
  await convert.click()
  await expect(source).toHaveAttribute('aria-invalid', 'true')
  await reset.click()
  await expect(page.getByRole('alert')).toBeEmpty()
  expect(await page.evaluate(() => localStorage.getItem('civit:theme'))).toBe('dark')
})

test('literal text stays local and is discarded on history navigation and reload', async ({ page, baseURL }) => {
  const logs: string[] = []
  const requests: string[] = []
  page.on('console', message => logs.push(message.text()))
  page.on('pageerror', error => logs.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    requests.push(url.href)
    return url.origin === baseURL ? route.continue() : route.abort()
  })
  await page.goto(path)
  const source = page.getByLabel('Source text')
  const result = page.getByLabel('Result')
  const marker = 'flavio-txt1-7931'
  const text = `<img src="/${marker}"><b>é</b>`
  const checkPrivacy = async () => {
    const snapshot = await page.evaluate(async () => ({
      state: JSON.stringify([location.href, history.state, localStorage, sessionStorage, document.cookie]),
      databases: await indexedDB.databases(), caches: await caches.keys(),
    }))
    expect(snapshot.state.toLowerCase()).not.toContain(marker)
    expect(snapshot.databases).toEqual([])
    expect(snapshot.caches).toEqual([])
  }
  await expect(source).toBeVisible()
  const initial = [...requests]
  await source.fill(text)
  await page.getByRole('button', { name: 'Convert' }).click()
  await expect(result).toHaveValue(text.toUpperCase())
  await expect(page.locator('main img, main b')).toHaveCount(0)
  await checkPrivacy()
  await page.getByRole('link', { name: /Back to catalog/ }).click()
  await expect(page.getByRole('searchbox')).toBeVisible()
  await checkPrivacy()
  await page.goBack()
  await expect(source).toHaveValue('')
  await expect(result).toHaveValue('')
  await checkPrivacy()
  await page.goForward()
  await expect(page.getByRole('searchbox')).toBeVisible()
  expect(requests).toEqual(initial)
  await page.goBack()
  await source.fill(text)
  await page.getByRole('button', { name: 'Convert' }).click()
  await page.reload()
  await expect(source).toHaveValue('')
  await expect(result).toHaveValue('')
  await checkPrivacy()
  expect(requests.every(url => new URL(url).origin === baseURL && !url.toLowerCase().includes(marker))).toBe(true)
  expect(logs).toEqual([])
})

test('storage denial does not block conversion and a failed download preserves the result', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Denied', 'SecurityError') } })
    URL.createObjectURL = () => { throw new Error('Unavailable') }
  })
  await page.goto(path)
  await page.getByLabel('Source text').fill('literal')
  await page.getByRole('button', { name: 'Convert' }).click()
  await page.getByRole('button', { name: 'Download .txt' }).click()
  await expect(page.getByRole('main').getByRole('status')).toContainText('Could not start the download')
  await expect(page.getByLabel('Result')).toHaveValue('LITERAL')
})
