import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

const path = '/tools/base64'
function controls(page: Page) {
  return {
    source: page.getByLabel('Source text'), result: page.getByLabel('Result', { exact: true }),
    run: page.getByRole('button', { name: 'Convert' }), reset: page.getByRole('button', { name: 'Reset' }),
    copy: page.getByRole('button', { name: 'Copy' }), save: page.getByRole('button', { name: 'Download .txt' }),
    encode: page.getByLabel('Encode'), decode: page.getByLabel('Decode'),
    status: page.getByRole('main').getByRole('status'),
  }
}

test('developer aliases load only Base64 and shared controls; decoded markup stays private and inert', async ({ page, baseURL }) => {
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
  const card = page.getByRole('link', { name: /Available.*Base64 text/ })
  for (const alias of [' EnCoDe ', 'decode']) {
    await page.getByRole('searchbox').fill(alias)
    await expect(card).toBeVisible()
  }
  const scripts = () => requests.filter(url => url.endsWith('.js'))
  expect(scripts()).toHaveLength(1)
  await card.press('Enter')
  await expect(page).toHaveURL(path)
  await expect(page.getByRole('main')).toBeFocused()
  const { source, run, result, decode, reset } = controls(page)
  await expect(source).toBeVisible()
  expect(scripts().slice(1).sort()).toEqual([
    expect.stringMatching(/\/Base64Text-[\w-]+\.js$/),
    expect.stringMatching(/\/[Tt]extTool-[\w-]+\.js$/),
  ])
  const marker = 'flavio-private-base64-147'
  const text = `<img src="/${marker}">雪`
  const encoded = Buffer.from(text).toString('base64')
  const before = [...requests]
  await source.fill(text)
  await run.click()
  await expect(result).toHaveValue(encoded)
  await decode.check()
  await source.fill(encoded)
  await run.click()
  await expect(result).toHaveValue(text)
  await expect(page.locator('main img')).toHaveCount(0)
  const stored = await page.evaluate(async () => JSON.stringify([location.href, history.state, localStorage,
    sessionStorage, document.cookie, await indexedDB.databases(), await caches.keys()]))
  expect(stored).not.toContain(marker)
  expect(stored).not.toContain(encoded)
  await reset.click()
  expect(requests).toEqual(before)
  await source.fill(text)
  await page.reload()
  await expect(source).toHaveValue('')
  await source.fill(encoded)
  await page.goBack()
  await expect(page.getByRole('searchbox')).toBeVisible()
  await page.goForward()
  await expect(source).toHaveValue('')
  await expect(result).toHaveValue('')
  expect(requests.every(url => new URL(url).origin === baseURL && !url.includes(marker) && !url.includes(encoded))).toBe(true)
  expect(logs).toEqual([])
})

test('keyboard conversion, strict errors, retry and reset at mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto(path)
  const { source, run, result, copy, save, reset, encode, decode, status } = controls(page)
  await run.click()
  await expect(source).toBeFocused()
  await expect(source).toHaveAccessibleDescription(/Enter text/)
  await source.fill('café')
  await page.keyboard.press('Tab')
  await expect(encode).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(run).toBeFocused()
  await expect(run).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Enter')
  await expect(result).toHaveValue('Y2Fmw6k=')
  await expect(status).toContainText('Encoded')
  await encode.press('ArrowRight')
  await expect(decode).toBeChecked()
  await expect(result).toHaveValue('')
  await expect(copy).toBeDisabled()
  await expect(save).toBeDisabled()
  for (const invalid of ['', '%%%', 'YQ=', 'YQ== ', '/w==']) {
    await source.fill(invalid)
    await run.click()
    await expect(source).toBeFocused()
    await expect(source).toHaveValue(invalid)
    await expect(source).toHaveAccessibleDescription(invalid === '/w==' ? /UTF-8/ : /Base64/)
    await expect(result).toHaveValue('')
    await expect(copy).toBeDisabled()
    await expect(save).toBeDisabled()
  }
  await reset.click()
  await expect(page.getByRole('alert')).toBeEmpty()
  await expect(encode).toBeChecked()
  await expect(source).toBeFocused()
  await decode.check()
  await source.fill('YQ=')
  await run.click()
  await source.fill('YQ==')
  await run.click()
  await expect(result).toHaveValue('a')
  await expect(source).toHaveAttribute('aria-invalid', 'false')
  await source.fill('/w==')
  await expect(result).toHaveValue('')
  await expect(save).toBeDisabled()
  await expect(copy).toBeDisabled()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('copy success, denial, selectable fallback and exact UTF-8 download', async ({ page }) => {
  await page.goto(path)
  const { source, run, result, copy, save, reset, decode, encode, status } = controls(page)
  await page.evaluate(() => {
    let denied = false
    Object.defineProperty(navigator, 'clipboard', { value: {
      async writeText(value: string) {
        if (denied) throw new Error('Denied')
        denied = true
        Object.assign(window, { copied: value })
      },
    } })
  })
  await decode.check()
  await source.fill('Y2Fmw6k=')
  await run.click()
  await expect(result).toHaveValue('café')
  await copy.click()
  await expect(status).toHaveText('Result copied.')
  expect(await page.evaluate(() => Reflect.get(window, 'copied'))).toBe('café')
  await copy.click()
  await expect(status).toContainText('copy it manually')
  await result.selectText()
  expect(await result.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe('café')
  const text = '\uFEFF café\r\n雪🙂\t '
  await source.fill(Buffer.from(text).toString('base64'))
  await run.click()
  const download = page.waitForEvent('download')
  await save.click()
  const file = await download
  expect(file.suggestedFilename()).toBe('flavio-base64.txt')
  expect(await readFile(await file.path())).toEqual(Buffer.from(text))
  await reset.click()
  await expect(source).toHaveValue('')
  await expect(result).toHaveValue('')
  await expect(encode).toBeChecked()
  await expect(status).toBeEmpty()
})
