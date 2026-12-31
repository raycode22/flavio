import { ref } from 'vue'

export type OfflineState = 'unavailable' | 'not-prepared' | 'preparing' | 'ready' | 'incomplete'
interface InstallPrompt extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export const offlineState = ref<OfflineState>('not-prepared')
export const offlineProgress = ref(0)
export const offlineTotal = ref(0)
export const offlineMissing = ref<string[]>([])
export const offlineNotice = ref('')
export const storageEstimate = ref('')
export const installAvailable = ref(false)

export const updateAvailable = ref(false)
const script = new URL('/sw.js', location.origin).href
const supported = import.meta.env.PROD && window.isSecureContext && 'serviceWorker' in navigator && 'caches' in window
let installPrompt: InstallPrompt | undefined
let generation = 0
let busy = false
const changes = typeof BroadcastChannel === 'function' ? new BroadcastChannel('flavio-offline') : null

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault()
  installPrompt = event as InstallPrompt
  installAvailable.value = true
})
window.addEventListener('appinstalled', () => {
  installPrompt = undefined
  installAvailable.value = false
})

export async function requestInstall() {
  const prompt = installPrompt
  if (!prompt) return
  installPrompt = undefined
  installAvailable.value = false
  try {
    await prompt.prompt()
    if ((await prompt.userChoice).outcome === 'accepted') offlineNotice.value = 'Installation accepted by the browser.'
  } catch { offlineNotice.value = 'Use your browser menu to install if supported.' }
}

async function registration() {
  const current = await navigator.serviceWorker.getRegistration('/')
  if (current && [current.active, current.waiting, current.installing].some(worker => worker && worker.scriptURL !== script)) {
    throw new Error('Scope already in use')
  }
  return current
}

interface Report { missing: string[]; verified: number; total: number; version: string }
function check(worker: ServiceWorker, action: 'repair' | 'inspect' | 'confirm', id: number) {
  return new Promise<Report>((resolve, reject) => {
    const { port1, port2 } = new MessageChannel()
    const timeout = setTimeout(() => { port1.close(); reject() }, 60000)
    port1.onmessage = ({ data }) => {
      if (data.error || data.missing) {
        clearTimeout(timeout)
        port1.close()
        if (data.error) reject()
        else resolve(data)
      } else if (id === generation && action === 'repair') {
        offlineProgress.value = data.verified
        offlineTotal.value = data.total
      }
    }
    worker.postMessage(action, [port2])
  })
}

function settled(reg: ServiceWorkerRegistration) {
  return new Promise<void>((resolve, reject) => {
    const worker = reg.installing ?? reg.active
    if (!worker) return reject()
    const timer = setTimeout(() => finish(false), 60000)
    function finish(success: boolean) {
      clearTimeout(timer)
      worker?.removeEventListener('statechange', changed)
      if (success) resolve()
      else reject()
    }
    function changed() {
      if (worker?.state === 'redundant') finish(false)
      if (worker?.state === 'activated' || (worker?.state === 'installed' && reg.active)) finish(true)
    }
    worker.addEventListener('statechange', changed)
    changed()
  })
}

function reset() {
  offlineProgress.value = offlineTotal.value = 0
  offlineMissing.value = []
  updateAvailable.value = false
  storageEstimate.value = ''
  offlineNotice.value = ''
}

async function inspect(prepare: boolean) {
  if (busy) return
  if (!supported) {
    offlineState.value = 'unavailable'
    return
  }
  const id = ++generation
  busy = prepare
  reset()
  offlineState.value = 'preparing'
  try {
    let reg = await registration()
    if (prepare) {
      if (!reg) reg = await navigator.serviceWorker.register(script, { scope: '/', updateViaCache: 'none' })
      else if (!reg.installing) await reg.update()
    }
    if (id !== generation) return
    if (!reg) {
      offlineState.value = 'not-prepared'
      return
    }
    reg.onupdatefound = () => {
      const candidate = reg?.installing
      candidate?.addEventListener('statechange', () => {
        if (candidate.state === 'installed' && reg?.active) inspectOffline()
      })
    }
    if (reg.installing || reg.active?.state === 'activating') await settled(reg)
    const active = reg.active
    if (!active || active !== navigator.serviceWorker.controller) throw new Error('No active controller')
    const waiting = reg.waiting
    const candidate = waiting && await check(waiting, prepare ? 'repair' : 'inspect', id)
    if (prepare && !waiting) await check(active, 'repair', id)
    // Retire previous builds only after a controlled document has booted and its full cache passes.
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    const report = await check(active, navigation?.workerStart && !waiting ? 'confirm' : 'inspect', id)
    if (id !== generation) return
    if (active !== navigator.serviceWorker.controller) throw new Error('Controller changed')
    offlineMissing.value = report.missing
    offlineProgress.value = report.verified
    offlineTotal.value = report.total
    offlineState.value = report.missing.length ? 'incomplete' : 'ready'
    updateAvailable.value = !!candidate && !candidate.missing.length
    if (candidate?.missing.length) offlineNotice.value = 'Pending update incomplete. Retry online before closing.'
    else if (prepare && !waiting && !report.missing.length) offlineNotice.value = 'Current version verified.'
    const estimate = await navigator.storage?.estimate().catch(() => undefined)
    if (id === generation && estimate?.usage !== undefined && estimate.quota !== undefined) {
      storageEstimate.value = `Estimated site storage: ${Math.round(estimate.usage / 1024)} KiB used of ${Math.round(estimate.quota / 1048576)} MiB.`
    }
  } catch {
    if (id !== generation) return
    offlineState.value = 'incomplete'
    offlineNotice.value = 'Preparation or update could not be verified. Check storage and connection, then retry online.'
  } finally {
    if (prepare) busy = false
  }
}

export function inspectOffline() { void inspect(false) }
export function prepareOffline() { void inspect(true) }
if (supported) {
  window.addEventListener('pageshow', inspectOffline)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) inspectOffline() })
  navigator.serviceWorker.addEventListener('controllerchange', inspectOffline)
  navigator.serviceWorker.addEventListener('message', event => {
    if (event.data === 'incomplete') inspectOffline()
  })
  changes?.addEventListener('message', inspectOffline)
}

export async function removeOfflineData() {
  ++generation
  reset()
  offlineState.value = 'not-prepared'
  try {
    const current = 'serviceWorker' in navigator ? await registration() : undefined
    if (current) await current.unregister()
    const owned = (key: string) => /^flavio-offline-[a-f0-9]{16}$/.test(key)
    await Promise.all((await caches.keys()).filter(owned).map(key => caches.delete(key)))
    if ((await caches.keys()).some(owned) || (current && await registration()) || busy || current?.installing) throw new Error('Removal pending')
    offlineNotice.value = 'Offline resources removed. Reconnect before reloading.'
  } catch {
    offlineState.value = 'incomplete'
    offlineNotice.value = 'Could not verify removal of offline resources. Close other tabs and retry.'
  }
  changes?.postMessage('cleared')
}
