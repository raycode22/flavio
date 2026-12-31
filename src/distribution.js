/* global build, version, self, caches, crypto, fetch, URL, AbortSignal */
// Vite prefixes the production worker with its immutable build and version.
const cacheName = `flavio-offline-${version}`
const resources = new Map(build.entries.map(entry => [entry.url, entry]))
const owned = /^flavio-offline-[a-f0-9]{16}$/

async function valid(response, entry) {
  if (!response || response.status !== 200 || response.redirected) return false
  const mime = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  if (entry.type === 'javascript' ? !['text/javascript', 'application/javascript'].includes(mime) : mime !== entry.type) return false
  const hash = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer())
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('') === entry.revision
}

async function inspect(repair, port) {
  const missing = []
  const cache = repair || await caches.has(cacheName) ? await caches.open(cacheName) : null
  let verified = 0
  for (const entry of build.entries) {
    try {
      const cached = await cache?.match(entry.url)
      if (!await valid(cached, entry)) {
        if (!repair) throw new Error('Missing resource')
        const response = await fetch(entry.url, { cache: 'reload', redirect: 'error', signal: AbortSignal.timeout(15000) })
        if (response.type !== 'basic' || !await valid(response, entry)) throw new Error('Invalid resource')
        await cache.put(entry.url, response)
      }
      verified++
      port?.postMessage({ verified, total: resources.size })
    } catch {
      missing.push(entry.url)
      if (repair && !port) break
    }
  }
  return { missing, verified, total: resources.size, version }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const existing = await caches.has(cacheName)
    try {
      const result = await inspect(true)
      if (result.missing.length || (await inspect(false)).missing.length) throw new Error('Incomplete build')
    } catch (error) {
      if (!existing) await caches.delete(cacheName)
      throw error
    }
  })())
})

// Never skip waiting: every old client must finish before the browser switches builds.
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

self.addEventListener('message', event => {
  const port = event.ports[0]
  if (!port || !['inspect', 'repair', 'confirm'].includes(event.data)) return
  event.waitUntil((async () => {
    const result = await inspect(event.data === 'repair', port)
    if (event.data === 'confirm' && !result.missing.length) {
      const keys = await caches.keys()
      if (!self.registration.installing && !self.registration.waiting) {
        await Promise.all(keys.filter(key => owned.test(key) && key !== cacheName).map(key => caches.delete(key)))
      }
    }
    port.postMessage(result)
  })().catch(() => port.postMessage({ error: true })))
})

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.search) return
  const path = request.mode === 'navigate' && build.routes.includes(url.pathname) ? '/' : url.pathname
  const entry = resources.get(path)
  if (!entry || (path === '/' && request.mode !== 'navigate')) return
  event.respondWith((async () => {
    try {
      const response = await caches.match(path, { cacheName })
      if (await valid(response, entry)) return response
    } catch { /* Storage denial must not block online use. */ }
    const client = await self.clients.get(event.clientId)
    client?.postMessage('incomplete')
    return fetch(request)
  })())
})
