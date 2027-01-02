import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import jsQR from 'jsqr'

test('QR discovery stays lazy and the downloaded PNG independently decodes exact Unicode text', async ({ page, baseURL }) => {
  const requests: string[] = []
  page.on('request', request => requests.push(request.url()))
  await page.goto('/')
  await expect(page.getByRole('searchbox')).toBeVisible()
  expect(requests.some(url => /QrGenerator-.*\.js$/.test(url))).toBe(false)
  await page.getByRole('searchbox').fill('qrcode')
  await page.getByRole('link', { name: /QR code generator/ }).click()
  const payload = 'Flavio café\n🙂 <img src="/never-open"> https://example.invalid/?a=1&b=2 '
  await page.getByLabel('Source text', { exact: true }).fill(payload)
  await page.getByRole('button', { name: 'Generate QR code', exact: true }).press('Enter')
  await expect(page.getByRole('img', { name: 'QR code for the current source text' })).toBeVisible()
  const saved = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download PNG' }).click()
  const download = await saved
  expect(download.suggestedFilename()).toBe('flavio-qr.png')
  const bytes = await readFile(await download.path())
  expect([...bytes.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10])
  await page.route('**/__qr-fixture.png', route => route.fulfill({ contentType: 'image/png', body: bytes }))
  const image = await page.evaluate(async () => {
    const image = new Image()
    image.src = '/__qr-fixture.png'
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext('2d')!
    context.drawImage(image, 0, 0)
    return { width: image.width, height: image.height, pixels: Array.from(context.getImageData(0, 0, image.width, image.height).data) }
  })
  expect(jsQR(new Uint8ClampedArray(image.pixels), image.width, image.height)?.data).toBe(payload)
  expect(requests.every(url => new URL(url).origin === baseURL)).toBe(true)
  await page.getByLabel('Source text', { exact: true }).fill('Changed')
  await expect(page.locator('canvas')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Download PNG' })).toBeDisabled()
  await page.getByRole('button', { name: 'Generate QR code', exact: true }).click()
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(page.getByLabel('Source text', { exact: true })).toBeFocused()
  await expect(page.locator('canvas')).toBeHidden()
  await page.getByRole('link', { name: 'Back to catalog' }).click()
  await page.goBack()
  await expect(page.getByLabel('Source text', { exact: true })).toHaveValue('')
})

test('QR byte limits, empty input and unavailable canvas or PNG export are recoverable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto('/tools/qr-code')
  const source = page.getByLabel('Source text', { exact: true })
  const generate = page.getByRole('button', { name: 'Generate QR code', exact: true })
  await generate.click()
  await expect(page.getByRole('alert')).toContainText('Enter text or a link')
  await expect(source).toBeFocused()
  for (const text of ['a'.repeat(2331), 'é'.repeat(1165) + 'a']) {
    await source.fill(text)
    await generate.click()
    await expect(page.locator('canvas')).toBeVisible()
  }
  for (const text of ['a'.repeat(2332), 'é'.repeat(1166)]) {
    await source.fill(text)
    await generate.click()
    await expect(page.getByRole('alert')).toContainText('2,331 UTF-8 bytes')
    await expect(source).toHaveValue(text)
    await expect(page.getByRole('button', { name: 'Download PNG' })).toBeDisabled()
  }
  await source.evaluate(element => {
    if (!(element instanceof HTMLTextAreaElement)) throw new Error('Expected the source editor')
    element.value = '\uD800'
    element.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await generate.click()
  await expect(page.getByRole('alert')).toContainText('incomplete character')
  await source.fill('Flavio café')
  await page.evaluate(() => { HTMLCanvasElement.prototype.getContext = () => null })
  await generate.click()
  await expect(page.getByRole('main').getByRole('status')).toContainText('Could not draw')
  await expect(source).toHaveValue('Flavio café')
  await page.reload()
  await source.fill('Retry')
  await generate.click()
  await page.evaluate(() => {
    HTMLCanvasElement.prototype.toDataURL = () => { throw new Error('Export unavailable') }
  })
  await page.getByRole('button', { name: 'Download PNG' }).click()
  await expect(page.getByRole('main').getByRole('status')).toContainText('Could not start the download')
  await expect(page.locator('canvas')).toBeVisible()
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('a fresh offline QR route generates and exports without a network connection', async ({ page, context }) => {
  await page.goto('/privacy')
  await page.getByRole('button', { name: 'Prepare offline access' }).click()
  await expect(page.getByText(/Offline status: ready/)).toBeVisible()
  await page.close()
  await context.setOffline(true)
  const tab = await context.newPage()
  const response = await tab.goto('/tools/qr-code')
  expect(response?.fromServiceWorker()).toBe(true)
  await tab.getByLabel('Source text', { exact: true }).fill('Flavio café')
  await tab.getByRole('button', { name: 'Generate QR code', exact: true }).click()
  await expect(tab.locator('canvas')).toBeVisible()
  const saved = tab.waitForEvent('download')
  await tab.getByRole('button', { name: 'Download PNG' }).click()
  expect((await readFile(await (await saved).path())).subarray(1, 4).toString()).toBe('PNG')
})
