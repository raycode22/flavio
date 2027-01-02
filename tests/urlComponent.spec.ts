import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

const path = '/tools/url-component'
function controls(page: Page) {
  return {
    source: page.getByLabel('Source text'), result: page.getByLabel('Result', { exact: true }),
    run: page.getByRole('button', { name: 'Convert' }), reset: page.getByRole('button', { name: 'Reset' }),
    copy: page.getByRole('button', { name: 'Copy' }), save: page.getByRole('button', { name: 'Download .txt' }),
    encode: page.getByLabel('Encode'), decode: page.getByLabel('Decode'),
    status: page.getByRole('main').getByRole('status'),
  }
}

test('Coding Tools aliases load only DEV3 and shared controls; decoded addresses remain private text', async ({ page, baseURL }) => {
  const requests: string[] = []
  const logs: string[] = []
  page.on('console', entry => logs.push(entry.text()))
  page.on('pageerror', error => logs.push(error.message))
  await page.addInitScript(() => {
    const read = () => console.error('unexpected clipboard read')
    Object.defineProperty(navigator, 'clipboard', { value: { read, readText: read } })
  })
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    requests.push(url.href)
    return url.origin === baseURL ? route.continue() : route.abort()
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Coding Tools', exact: true }).click()
  const card = page.getByRole('link', { name: /Available.*URL component/ })
  for (const alias of [' PeRcEnT EnCoDe ', 'decode']) {
    await page.getByRole('searchbox').fill(alias)
    await expect(card).toBeVisible()
  }
  const scripts = () => requests.filter(url => url.endsWith('.js'))
  expect(scripts()).toHaveLength(1)
  await card.press('Enter')
  await expect(page).toHaveURL(path)
  await expect(page.getByRole('main')).toBeFocused()
  const { source, result, run, decode } = controls(page)
  await expect(source).toBeVisible()
  expect(scripts().slice(1)).toEqual(expect.arrayContaining([
    expect.stringMatching(/\/UrlComponent-[\w-]+\.js$/),
    expect.stringMatching(/\/[Tt]extTool-[\w-]+\.js$/),
  ]))
  expect(scripts()).toHaveLength(3)
  const before = [...requests]
  const marker = 'flavio-private-url-731'
  const address = `https://example.invalid/${marker}?a=雪+b`
  const encoded = encodeURIComponent(address)
  await source.fill(address)
  await run.click()
  await expect(result).toHaveValue(encoded)
  await decode.check()
  await source.fill(encoded)
  await run.click()
  await expect(result).toHaveValue(address)
  await expect(page.locator('main a:not([href="/"]), main img, main iframe')).toHaveCount(0)
  await expect(page).toHaveURL(path)
  const stored = await page.evaluate(async () => JSON.stringify([location.href, history.state, localStorage,
    sessionStorage, document.cookie, await indexedDB.databases(), await caches.keys()]))
  expect(stored).not.toContain(marker)
  expect(requests).toEqual(before)
  await page.reload()
  await expect(source).toHaveValue('')
  await source.fill(address)
  await run.click()
  await page.goBack()
  await expect(page.getByRole('searchbox')).toBeVisible()
  await page.goForward()
  await expect(source).toHaveValue('')
  await expect(result).toHaveValue('')
  expect(requests.every(url => new URL(url).origin === baseURL && !url.includes(marker))).toBe(true)
  expect(logs).toEqual([])
})

test('keyboard conversion, invalidation, focused errors, retry and reset at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto(path)
  const { source, result, run, encode, decode, copy, save, status, reset } = controls(page)
  async function noResult() {
    await expect(result).toHaveValue('')
    await expect(copy).toBeDisabled()
    await expect(save).toBeDisabled()
  }
  await run.click()
  await expect(source).toBeFocused()
  await expect(source).toHaveAccessibleDescription(/Enter text/)
  await source.fill('a+b /é')
  await page.keyboard.press('Tab')
  await expect(encode).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(run).toBeFocused()
  await expect(run).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Enter')
  await expect(result).toHaveValue('a%2Bb%20%2F%C3%A9')
  await expect(status).toContainText('Encoded')
  await encode.press('ArrowRight')
  await expect(decode).toBeChecked()
  await noResult()
  await source.fill('+')
  await run.click()
  await expect(result).toHaveValue('+')
  for (const invalid of ['%ZZ', '%FF']) {
    await source.fill(invalid)
    await noResult()
    await run.click()
    await expect(source).toBeFocused()
    await expect(source).toHaveValue(invalid)
    await expect(source).toHaveAccessibleDescription(/hexadecimal.*UTF-8/)
    await noResult()
  }
  await source.fill('a%2Bb%20%2F%C3%A9')
  await run.click()
  await expect(result).toHaveValue('a+b /é')
  await expect(source).toHaveAttribute('aria-invalid', 'false')
  await reset.click()
  await expect(source).toHaveValue('')
  await expect(source).toBeFocused()
  await expect(encode).toBeChecked()
  await expect(status).toBeEmpty()
  await noResult()
  await run.click()
  await reset.click()
  await expect(page.getByRole('alert')).toBeEmpty()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('explicit copy, manual fallback and exact full UTF-8 download beyond the preview', async ({ page }) => {
  await page.goto(path)
  const { source, result, run, decode, copy, save, status } = controls(page)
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
  await decode.check()
  await source.fill('%20%C3%A9+%20')
  await run.click()
  await copy.click()
  await expect(status).toHaveText('Result copied.')
  expect(await page.evaluate(() => Reflect.get(window, 'writes'))).toEqual([' é+ '])
  await copy.click()
  await expect(status).toContainText('copy it manually')
  await result.selectText()
  expect(await result.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(' é+ ')
  const text = 'a'.repeat(32767) + '🙂\r\n雪 + '
  await source.fill(encodeURIComponent(text))
  await run.click()
  await expect(result).toHaveValue('a'.repeat(32767))
  await expect(result).toHaveAccessibleDescription(/Partial preview/)
  const download = page.waitForEvent('download')
  await save.click()
  const file = await download
  expect(file.suggestedFilename()).toBe('flavio-url-component.txt')
  expect(await readFile(await file.path())).toEqual(Buffer.from(text))
})
