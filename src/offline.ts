import { ref } from 'vue'

export type OfflineState = 'unavailable' | 'not-prepared' | 'preparing' | 'ready' | 'incomplete'
interface InstallPrompt extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export const online = ref(navigator.onLine)
window.addEventListener('online', () => { online.value = true })
window.addEventListener('offline', () => { online.value = false })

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
export const clearing = ref(false)
export const dataEvents = new EventTarget()
let changes: BroadcastChannel | undefined
try {
  changes = new BroadcastChannel('flavio-offline')
} catch { /* Report unavailable coordination on clear, not at startup. */ }

function exclusive<T>(operation: () => Promise<T>) {
  return navigator.locks ? navigator.locks.request('flavio-offline', operation) : operation()
}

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
  if (busy || clearing.value) return
  if (!supported) {
    offlineState.value = 'unavailable'
    return
  }
  const id = ++generation
  busy = prepare
  reset()
  offlineState.value = 'preparing'
  try {
    const reg = prepare ? await exclusive(async () => {
      const current = await registration()
      if (id !== generation) return
      if (!current) return navigator.serviceWorker.register(script, { scope: '/', updateViaCache: 'none' })
      if (!current.installing) await current.update()
      return current
    }) : await registration()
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
    if (id !== generation) return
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
    if (prepare && id === generation) busy = false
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
}

function cancelPreparation() {
  ++generation
  busy = false
  reset()
  offlineState.value = 'not-prepared'
  dataEvents.dispatchEvent(new Event('clear'))
}

changes?.addEventListener('message', ({ data }) => {
  if (data === 'clearing') cancelPreparation()
  if (data === 'cleared') inspectOffline()
})

export async function removeOfflineData() {
  clearing.value = true
  cancelPreparation()
  changes?.postMessage('clearing')
  const owned = (key: string) => /^flavio-offline-[a-f0-9]{16}$/.test(key)
  try {
    await exclusive(async () => {
      const current = 'serviceWorker' in navigator ? await registration() : undefined
      if (current) {
        for (const worker of [current.installing, current.waiting, current.active]) {
          worker?.postMessage('cancel-preparation')
        }
        await current.unregister()
      }
      await Promise.all((await caches.keys()).filter(owned).map(key => caches.delete(key)))
      if ((await caches.keys()).some(owned) || ('serviceWorker' in navigator && await registration())) {
        throw new Error('Removal pending')
      }
    })
    offlineNotice.value = changes && navigator.locks
      ? 'Offline resources removed. Reconnect before reloading and prepare again for offline access.'
      : 'Other tabs could not be coordinated. Close them and verify offline status before retrying.'
  } catch {
    offlineState.value = 'incomplete'
    offlineNotice.value = 'Could not verify removal of offline resources. Close other tabs and retry.'
  } finally {
    clearing.value = false
    changes?.postMessage('cleared')
  }
}
