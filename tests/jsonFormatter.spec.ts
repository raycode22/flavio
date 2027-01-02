import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

const path = '/tools/json-formatter'
const fixture = '{"n":9007199254740993,"n":1e3,"s":"a  b"}'
function controls(page: Page) {
  return {
    source: page.getByLabel('Source text'), result: page.getByLabel('Result', { exact: true }),
    run: page.getByRole('button', { name: 'Format and validate' }),
    copy: page.getByRole('button', { name: 'Copy' }), save: page.getByRole('button', { name: 'Download .json' }),
    reset: page.getByRole('button', { name: 'Reset' }), status: page.getByRole('main').getByRole('status'),
    compact: page.getByLabel('Compact'), pretty: page.getByLabel(/Pretty/),
  }
}

test('developer aliases load only JSON controls; explicit local validation keeps data off the network', async ({ page, baseURL }) => {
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
  await page.getByRole('button', { name: 'Coding Tools', exact: true }).click()
  const card = page.getByRole('link', { name: /Available.*JSON Formatter and Validator/ })
  for (const alias of ['  Pretty Print  ', 'minify']) {
    await page.getByRole('searchbox').fill(alias)
    await expect(card).toBeVisible()
  }
  const scripts = () => requests.filter(url => url.endsWith('.js'))
  expect(scripts()).toHaveLength(1)
  await card.press('Enter')
  await expect(page).toHaveURL(path)
  const { source, run, result, reset } = controls(page)
  await expect(source).toBeVisible()
  expect(scripts().slice(1).sort()).toEqual([
    expect.stringMatching(/\/JsonFormatter-[\w-]+\.js$/),
    expect.stringMatching(/\/[Tt]extTool-[\w-]+\.js$/),
  ])
  const marker = 'flavio-json-18432'
  const value = `"<img src='/${marker}'>"`
  const before = requests.length
  await source.fill(` ${value} `)
  await run.click()
  await expect(result).toHaveValue(value)
  await expect(page.locator('main img')).toHaveCount(0)
  await reset.click()
  expect(requests.slice(before)).toEqual([expect.stringMatching(/\/assets\/json.worker-[\w-]+\.js$/)])
  expect(requests.every(url => new URL(url).origin === baseURL && !url.includes(marker))).toBe(true)
  expect(await page.evaluate(async () => JSON.stringify([location.href, history.state, localStorage, sessionStorage,
    document.cookie, await indexedDB.databases(), await caches.keys()]))).not.toContain(marker)
  expect(logs).toEqual([])
  await source.fill(value)
  await page.reload()
  await expect(source).toHaveValue('')
  await source.fill(value)
  await page.goBack()
  await expect(page.getByRole('searchbox')).toBeVisible()
  await page.goForward()
  await expect(source).toHaveValue('')
})

test('keyboard, validation recovery, invalidation and reset at narrow width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto(path)
  const { source, run, result, copy, save, reset, status, pretty, compact } = controls(page)
  await source.fill(fixture)
  await page.keyboard.press('Tab')
  await expect(pretty).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(run).toBeFocused()
  await expect(run).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Enter')
  await expect(result).toHaveValue('{\n  "n": 9007199254740993,\n  "n": 1e3,\n  "s": "a  b"\n}')
  await expect(status).toContainText('Valid JSON')
  await compact.check()
  await expect(result).toHaveValue('')
  await expect(copy).toBeDisabled()
  await expect(save).toBeDisabled()
  await run.click()
  await expect(result).toHaveValue(fixture)
  await source.fill('{"x":}')
  await expect(result).toHaveValue('')
  await expect(save).toBeDisabled()
  await run.click()
  await expect(source).toHaveAccessibleDescription(/Invalid JSON at line 1, column 6/)
  await expect(source).toBeFocused()
  await expect(source).toHaveValue('{"x":}')
  await expect(copy).toBeDisabled()
  await expect(save).toBeDisabled()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await source.fill('null')
  await run.click()
  await expect(result).toHaveValue('null')
  await expect(page.getByRole('alert')).toBeEmpty()
  await reset.click()
  await expect(pretty).toBeChecked()
  await expect(result).toHaveValue('')
  await expect(source).toHaveValue('')
  await run.click()
  await expect(page.getByRole('alert')).toContainText('Enter or paste')
  await reset.click()
  await expect(page.getByRole('alert')).toBeEmpty()
  await expect(status).toBeEmpty()
})

test('clipboard success and denial, manual selection and exact UTF-8 JSON export', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      readText() { throw new Error('Unexpected clipboard read') },
      async writeText(value: string) {
        if (document.body.dataset.copied) throw new Error('Denied')
        document.body.dataset.copied = value
      },
    } })
  })
  await page.goto(path)
  const { source, run, result, copy, save, status, compact } = controls(page)
  const value = `["雪🙂\\u00Af\\ud800",${fixture}]`
  await source.fill(` ${value} `)
  await compact.check()
  await run.click()
  await copy.click()
  await expect(status).toHaveText('Result copied.')
  await expect(page.locator('body')).toHaveAttribute('data-copied', value)
  await copy.click()
  await expect(status).toContainText('Could not copy')
  await result.selectText()
  expect(await result.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(value)
  const download = page.waitForEvent('download')
  await save.click()
  const file = await download
  expect(file.suggestedFilename()).toBe('flavio-formatted.json')
  expect(await readFile(await file.path())).toEqual(Buffer.from(value))
})

test('excessive indentation is recoverable and partial previews never truncate exports', async ({ page }) => {
  await page.goto(path)
  const { source, run, result, compact, save, status } = controls(page)
  const deep = '['.repeat(17000) + '0' + ']'.repeat(17000)
  await source.fill(deep)
  await run.click()
  await expect(status).toContainText('Try Compact')
  await expect(save).toBeDisabled()
  await compact.check()
  await run.click()
  await expect(result).toHaveAccessibleDescription(/Partial preview/)
  await expect(result).toHaveValue(deep.slice(0, 32768))
  const download = page.waitForEvent('download')
  await save.click()
  expect(await readFile(await (await download).path(), 'utf8')).toBe(deep)
})

test('cancel, edit, mode, reset, page hide and exit terminate jobs and ignore stale replies', async ({ page }) => {
  await page.addInitScript(() => {
    let terminated = 0
    const replies: Array<() => void> = []
    Object.defineProperty(window, 'Worker', { value: class {
      onmessage!: (event: { data: { result: string } }) => void
      postMessage() {
        const reply = this.onmessage
        replies.push(() => reply({ data: { result: 'stale' } }))
        document.addEventListener('reply', () => replies.forEach(send => send()), { once: true })
      }
      terminate() { document.body.dataset.terminated = String(++terminated) }
    } })
  })
  await page.goto(path)
  const { source, run, result, compact, reset, status, copy } = controls(page)
  await source.fill('42')
  await run.click()
  await expect(status).toContainText('Validating')
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(status).toContainText('Cancelled')
  await expect(source).toHaveValue('42')
  await run.click()
  await source.fill('43')
  await run.click()
  await compact.check()
  await run.click()
  await reset.click()
  await run.click()
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')))
  await page.evaluate(() => document.dispatchEvent(new Event('reply')))
  await expect(result).toHaveValue('')
  await expect(copy).toBeDisabled()
  await expect(status).toBeEmpty()
  await run.click()
  await page.getByRole('link', { name: /Back to catalog/ }).click()
  await expect(page.locator('body')).toHaveAttribute('data-terminated', '6')
})

test('worker startup failure preserves source and supports retry', async ({ page }) => {
  await page.addInitScript(() => {
    const original = window.Worker
    window.Worker = new Proxy(original, {
      construct() {
        window.Worker = original
        throw new Error('Unavailable')
      }
    })
  })
  await page.goto(path)
  const { source, run, result, status, save } = controls(page)
  await source.fill('true')
  await run.click()
  await expect(status).toContainText('Retry')
  await expect(source).toHaveValue('true')
  await expect(save).toBeDisabled()
  await run.click()
  await expect(result).toHaveValue('true')
})
