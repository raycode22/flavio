/* global build, version, self, caches, crypto, fetch, URL, AbortSignal, AbortController, Response */
// Vite prefixes the production worker with its immutable build and version.
const cacheName = `flavio-offline-${version}`
const resources = new Map(build.entries.map(entry => [entry.url, entry]))
const owned = /^flavio-offline-[a-f0-9]{16}$/

const inventoryPath = '/.flavio-inventory'
let currentNavigation
let preparation = new AbortController()

async function digest(response) {
  const hash = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer())
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('')
}

async function valid(response, entry) {
  if (!response || response.status !== 200 || response.redirected) return false
  const mime = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  if (entry.type === 'javascript' ? !['text/javascript', 'application/javascript'].includes(mime) : mime !== entry.type) return false
  return await digest(response) === entry.revision
}

async function inspect(repair, port) {
  const missing = []
  const signal = preparation.signal
  signal.throwIfAborted()
  const cache = repair ? await caches.open(cacheName) : null
  const read = path => cache ? cache.match(path) : caches.match(path, { cacheName })
  let verified = 0
  for (const entry of build.entries) {
    try {
      signal.throwIfAborted()
      const cached = await read(entry.url)
      if (!await valid(cached, entry)) {
        if (!repair) throw new Error('Missing resource')
        const response = await fetch(entry.url, { cache: 'reload', redirect: 'error', signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]) })
        if (response.type !== 'basic' || !await valid(response, entry)) throw new Error('Invalid resource')
        signal.throwIfAborted()
        await cache.put(entry.url, response)
      }
      verified++
      port?.postMessage({ verified, total: resources.size })
    } catch {
      signal.throwIfAborted()
      missing.push(entry.url)
      if (repair && !port) break
    }
  }
  if (!missing.length) {
    const stored = await read(inventoryPath)
    if (!stored || !(await digest(stored)).startsWith(version)) {
      signal.throwIfAborted()
      if (repair) await cache.put(inventoryPath, Response.json(build))
      else missing.push(inventoryPath)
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
  if (event.data === 'cancel-preparation') {
    preparation.abort()
    preparation = new AbortController()
    return
  }
  if (!port || !['inspect', 'repair', 'confirm'].includes(event.data)) return
  event.waitUntil((async () => {
    const result = await inspect(event.data === 'repair', port)
    if (event.data === 'confirm' && !result.missing.length && currentNavigation && currentNavigation === event.source.id) {
      const keys = await caches.keys()
      const clients = await self.clients.matchAll()
      if (clients.every(client => client.id === currentNavigation) && !self.registration.installing && !self.registration.waiting) {
        await Promise.all(keys.filter(key => owned.test(key) && key !== cacheName).map(key => caches.delete(key)))
      }
    }
    port.postMessage(result)
  })().catch(() => port.postMessage({ error: true })))
})

// Activation cannot be rolled back by rejecting its event. Recover the previous
// verified shell and its old lazy hashes until the new build can be repaired.
async function previous(path, keys) {
  for (const key of keys.reverse()) {
    const stored = await caches.match(inventoryPath, { cacheName: key })
    if (!stored || key !== `flavio-offline-${(await digest(stored)).slice(0, 16)}`) continue
    const { entries } = await stored.json()
    const wanted = entries.find(entry => entry.url === path)
    if (!wanted) continue
    const response = await caches.match(path, { cacheName: key })
    if (!await valid(response, wanted)) continue
    if (path !== '/' || (await Promise.all(entries.map(async entry =>
      valid(await caches.match(entry.url, { cacheName: key }), entry)))).every(Boolean)) return response
  }
}

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.search) return
  const path = request.mode === 'navigate' && build.routes.includes(url.pathname) ? '/' : url.pathname
  const entry = resources.get(path)
  if ((!entry && !path.startsWith('/assets/')) || (path === '/' && request.mode !== 'navigate')) return
  event.respondWith((async () => {
    try {
      const response = entry && await caches.match(path, { cacheName })
      const usable = await valid(response, entry)
      if (path !== '/' && usable) return response
      const others = (await caches.keys()).filter(key => owned.test(key) && key !== cacheName)
      if (others.length && !self.registration.waiting && !self.registration.installing &&
          (!usable || (await inspect(false)).missing.length)) {
        const fallback = await previous(path, others)
        if (fallback) return fallback
      }
      if (usable) {
        currentNavigation = event.resultingClientId
        return response
      }
    } catch { /* Storage denial must not block online use. */ }
    const client = await self.clients.get(event.clientId)
    client?.postMessage('incomplete')
    return fetch(request)
  })())
})
