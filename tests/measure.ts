import assert from 'node:assert/strict'
import { chromium, type Browser, type Page } from '@playwright/test'
import { preview } from 'vite'

async function startup(browser: Browser, baseURL: string) {
  const context = await browser.newContext({ baseURL })
  await context.addInitScript(() => {
    const stalls: number[] = []
    const observer = new PerformanceObserver(list => stalls.push(...list.getEntries().map(e => e.duration)))
    observer.observe({ type: 'longtask', buffered: true })
    Object.assign(window, { startupStalls: () => stalls.concat(observer.takeRecords().map(e => e.duration)) })
  })
  async function load(page: Page, path: string, selector: string) {
    if (path) await page.goto(path)
    else await page.reload()
    await page.locator(selector).waitFor()
    assert(await page.locator(selector).isEnabled())
    return page.evaluate(() => {
      const ms = Math.round(performance.now())
      const resources = performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource')) as PerformanceResourceTiming[]
      const bytes = resources.reduce((sum, resource) => sum + resource.transferSize, 0)
      return { ms, bytes, scripts: resources.filter(r => r.name.endsWith('.js')).length, stalls: Reflect.get(window, 'startupStalls')() }
    })
  }
  const page = await context.newPage()
  const cold = await load(page, '/', 'input[type=search]')
  assert.equal(cold.scripts, 1)
  const reload = await load(page, '', 'input[type=search]')
  const tool = await load(page, '/tools/text-formatter', '#source')
  const repeat = await load(page, '', '#source')
  await page.goto('/privacy')
  const prepare = page.getByRole('button', { name: 'Prepare offline access' })
  await prepare.waitFor()
  const start = performance.now()
  await prepare.click()
  await page.getByText(/Offline status: ready/).waitFor()
  const preparationMs = Math.round(performance.now() - start)
  const storage = await page.evaluate(async () => {
    const [name] = await caches.keys()
    const cache = await caches.open(name!)
    const keys = await cache.keys()
    const sizes = await Promise.all(keys.map(async key => (await (await cache.match(key))!.arrayBuffer()).byteLength))
    return { entries: keys.length, bodyBytes: sizes.reduce((a, b) => a + b, 0), usage: (await navigator.storage.estimate()).usage }
  })
  await page.close()
  await context.setOffline(true)
  const offline = await load(await context.newPage(), '/tools/text-formatter', '#source')
  assert.equal(offline.bytes, 0)
  console.log(JSON.stringify({ cold, reload, tool, repeat, preparationMs, storage, offline }))
  await context.close()
}

async function interactions(browser: Browser, baseURL: string, path: string, lines: number) {
  const page = await browser.newPage({ baseURL })
  await page.goto(`/tools/${path}`)
  await page.locator('#source').waitFor()
  await page.evaluate(() => {
    const workers = new Set<Worker>()
    const urls = new Set<string>()
    window.Worker = class extends Worker {
      constructor(...args: ConstructorParameters<typeof Worker>) {
        super(...args)
        workers.add(this)
      }
      override terminate() {
        super.terminate()
        workers.delete(this)
      }
    }
    const { createObjectURL, revokeObjectURL } = URL
    URL.createObjectURL = blob => {
      const url = createObjectURL(blob)
      urls.add(url)
      return url
    }
    URL.revokeObjectURL = url => {
      urls.delete(url)
      revokeObjectURL(url)
    }
    Object.assign(window, { idle: () => !workers.size && !urls.size })
  })
  const session = await page.context().newCDPSession(page)
  const heap = async () => (await session.send('Runtime.getHeapUsage')).usedSize
  const settled = async () => {
    await session.send('HeapProfiler.collectGarbage')
    return heap()
  }
  const initial = await settled()
  for (let cycle = 1; cycle <= 5; cycle++) {
    const data = await page.evaluate(async ({ lines, path }) => {
      const source = document.querySelector<HTMLTextAreaElement>('#source')!
      const result = document.querySelector<HTMLTextAreaElement>('#result')!
      const button = document.querySelector<HTMLButtonElement>('.primary')!
      const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
      const json = path === 'json-formatter'
      const input = json ? `[${'1,'.repeat(49998)}10]` : ('  ' + 'a b '.repeat(25000 / lines - 1) + ' \n').repeat(lines)
      const stalls: number[] = []
      const observer = new PerformanceObserver(list => stalls.push(...list.getEntries().map(e => e.duration)))
      observer.observe({ type: 'longtask' })
      await frame()
      const start = performance.now()
      source.value = input
      source.dispatchEvent(new Event('input'))
      await frame()
      const action = performance.now()
      button.click()
      await Promise.resolve()
      const micro = performance.now()
      if (json) {
        if (button.textContent !== 'Cancel') throw Error('Job did not start')
        button.click()
        await Promise.resolve()
        if (result.value || button.textContent === 'Cancel') throw Error('Cancellation failed')
        button.click()
      }
      await frame()
      const next = performance.now()
      while (!result.value && json && button.textContent === 'Cancel' && performance.now() - action < 10000) await frame()
      const ready = performance.now()
      await frame()
      await frame()
      stalls.push(...observer.takeRecords().map(e => e.duration))
      observer.disconnect()
      if (!result.value || source.value !== input) throw Error('Lost source or missing output')
      return { inputMs: action - start, microMs: micro - action, frameMs: next - action, readyMs: ready - action, preview: result.value.length, stalls }
    }, { lines, path })
    const rendered = await heap()
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: /^Download/ }).click()
    assert.equal(await (await download).failure(), null)
    const source = page.locator('#source')
    await source.focus()
    await page.keyboard.press('Control+End')
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())))
    const start = performance.now()
    await page.keyboard.press('x')
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())))
    const editMs = performance.now() - start
    assert((await source.inputValue()).endsWith('x'))
    assert.equal(await page.locator('#result').inputValue(), '')
    await page.getByRole('button', { name: 'Reset', exact: true }).click()
    await page.waitForFunction(() => 'idle' in window && typeof window.idle === 'function' && window.idle())
    assert.equal(await page.locator('#source').inputValue(), '')
    assert.equal(await page.locator('#result').inputValue(), '')
    console.log(JSON.stringify({ path, lines, cycle, ...data, editMs, initial, rendered, reset: await settled() }, (_, v) => typeof v === 'number' ? Math.round(v * 10) / 10 : v))
  }
  await page.close()
}

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
try {
  const browser = await chromium.launch()
  try {
    console.log(browser.version())
    const url = server.resolvedUrls!.local[0]!
    if (!process.argv.includes('--interactions')) {
      for (let i = 0; i < 5; i++) await startup(browser, url)
    }
    if (!process.argv.includes('--startup')) {
      for (const path of ['case-converter', 'text-formatter']) {
        for (const lines of [100, 12500]) await interactions(browser, url, path, lines)
      }
      await interactions(browser, url, 'json-formatter', 1)
    }
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
}
