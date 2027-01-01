import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

const path = '/tools/text-formatter'

test('dense previews remain selectable and download includes lines beyond the preview', async ({ page }) => {
  await page.goto(path)
  const source = page.getByLabel('Source text')
  const result = page.getByLabel('Result')
  await source.fill(' a \n'.repeat(512) + ' 雪🙂 ')
  await page.getByRole('button', { name: 'Format' }).click()
  await expect(result).toHaveValue('a\n'.repeat(512))
  await expect(result).toHaveAccessibleDescription(/Partial preview/)
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download .txt' }).click()
  expect(await readFile(await (await download).path(), 'utf8')).toBe('a\n'.repeat(512) + '雪🙂')
  await source.fill(' a \n'.repeat(512))
  await expect(result).toHaveValue('')
  await page.getByRole('button', { name: 'Format' }).click()
  await expect(result).not.toHaveAccessibleDescription(/Partial preview/)
  await expect(result).toHaveValue('a\n'.repeat(512))
})

test('aliases open only TXT2 and its shared controls; keyboard formatting exports exact UTF-8', async ({ page }) => {
  const scripts: string[] = []
  page.on('request', request => {
    if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname)
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Text Tools', exact: true }).click()
  const card = page.getByRole('link', { name: /Available.*Text formatter/ })
  for (const term of ['  TrIm  ', 'clean whitespace']) {
    await page.getByRole('searchbox').fill(term)
    await expect(card).toBeVisible()
  }
  expect(scripts).toHaveLength(1)
  await card.press('Enter')
  await expect(page).toHaveURL(path)
  await expect(page.getByRole('main')).toBeFocused()
  expect(scripts.slice(1).sort()).toEqual([
    expect.stringMatching(/^\/assets\/TextFormatter-[\w-]+\.js$/),
    expect.stringMatching(/^\/assets\/[Tt]extTool-[\w-]+\.js$/),
  ])
  const source = page.getByLabel('Source text')
  const result = page.getByLabel('Result')
  const text = '\n a  b \n\n\t雪\t🙂 \n'
  const expected = '\na  b\n\n雪\t🙂\n'
  await source.fill(text)
  await page.keyboard.press('Tab')
  const format = page.getByRole('button', { name: 'Format' })
  await expect(format).toBeFocused()
  await expect(format).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Enter')
  await expect(source).toHaveValue(text)
  await expect(result).toHaveValue(expected)
  const save = page.getByRole('button', { name: 'Download .txt' })
  const download = page.waitForEvent('download')
  await save.click()
  const file = await download
  expect(file.suggestedFilename()).toBe('flavio-formatted.txt')
  expect(await readFile(await file.path())).toEqual(Buffer.from(expected, 'utf8'))
  await source.fill('changed')
  await expect(result).toHaveValue('')
  await expect(save).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Copy' })).toBeDisabled()
})

test('empty source, valid empty output, recovery and reset are distinct at narrow width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 })
  await page.goto(path)
  const source = page.getByLabel('Source text')
  const result = page.getByLabel('Result')
  const format = page.getByRole('button', { name: 'Format' })
  const reset = page.getByRole('button', { name: 'Reset' })
  const status = page.getByRole('main').getByRole('status')
  await format.click()
  await expect(source).toBeFocused()
  await expect(source).toHaveAttribute('aria-invalid', 'true')
  await expect(source).toHaveAccessibleDescription(/enter or paste/i)
  await reset.click()
  await expect(page.getByRole('alert')).toBeEmpty()
  await source.fill(' \t ')
  await format.click()
  await expect(source).toHaveAttribute('aria-invalid', 'false')
  await expect(source).toHaveValue(' \t ')
  await expect(status).toContainText('result is empty')
  await expect(result).toHaveValue('')
  await expect(page.getByRole('button', { name: 'Copy' })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Download .txt' })).toBeDisabled()
  await source.fill(' next ')
  await expect(status).toBeEmpty()
  await format.click()
  await expect(result).toHaveValue('next')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await reset.click()
  await expect(source).toBeFocused()
  await expect(source).toHaveValue('')
  await expect(result).toHaveValue('')
  await expect(status).toBeEmpty()
})

test('formatting stays local, unavailable clipboard preserves selectable text, leaving discards it', async ({ page, baseURL }) => {
  const requests: string[] = []
  const logs: string[] = []
  page.on('console', entry => logs.push(entry.text()))
  page.on('pageerror', error => logs.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    requests.push(url.href)
    return url.origin === baseURL ? route.continue() : route.abort()
  })
  await page.goto(path)
  await expect(page).toHaveTitle('Text formatter · Flavio')
  const source = page.getByLabel('Source text')
  const result = page.getByLabel('Result')
  const marker = 'flavio-txt2-8147'
  const text = `<img src="/${marker}">`
  const initial = [...requests]
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined })
  })
  await source.fill(`  ${text} `)
  await page.getByRole('button', { name: 'Format' }).click()
  await expect(result).toHaveValue(text)
  await expect(page.locator('main img')).toHaveCount(0)
  await page.getByRole('button', { name: 'Copy' }).click()
  await expect(page.getByRole('main').getByRole('status')).toContainText('Could not copy')
  await expect(source).toHaveValue(`  ${text} `)
  await expect(result).not.toBeEditable()
  await result.selectText()
  expect(await result.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(text)
  expect(await page.evaluate(async () => JSON.stringify([location.href, history.state, localStorage, sessionStorage, document.cookie, await indexedDB.databases(), await caches.keys()]))).not.toContain(marker)
  await page.getByRole('link', { name: /Back to catalog/ }).click()
  await expect(page.getByRole('searchbox')).toHaveValue('')
  await page.goBack()
  await expect(source).toHaveValue('')
  await expect(result).toHaveValue('')
  expect(requests).toEqual(initial)
  expect(requests.every(url => new URL(url).origin === baseURL && !url.includes(marker))).toBe(true)
  expect(logs).toEqual([])
})
