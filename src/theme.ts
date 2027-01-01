import { ref } from 'vue'
import { removeOfflineData } from './offline'

const key = 'civit:theme'
const dark = window.matchMedia('(prefers-color-scheme: dark)')
const themes = ['system', 'light', 'dark'] as const
export type Theme = typeof themes[number]
export const theme = ref<Theme>('system')
export const notice = ref('')

function apply(value: Theme) {
  theme.value = value
  document.documentElement.dataset.theme = value === 'system' ? (dark.matches ? 'dark' : 'light') : value
}

function restore() {
  try {
    const saved = localStorage.getItem(key)
    apply(themes.find(value => value === saved) ?? 'system')
    notice.value = ''
  } catch {
    apply(theme.value)
    notice.value = 'Storage unavailable. Theme changes apply only to this tab.'
  }
}
restore()
dark.addEventListener('change', () => { if (theme.value === 'system') apply('system') })
window.addEventListener('storage', event => {
  if (event.key === key || event.key === null) restore()
})

export function changeTheme(value: Theme) {
  apply(value)
  try {
    if (value === 'system') localStorage.removeItem(key)
    else localStorage.setItem(key, value)
    const expected = value === 'system' ? null : value
    notice.value = localStorage.getItem(key) === expected ? '' : 'Saved theme change could not be verified.'
  } catch {
    notice.value = 'Theme changed in this tab only. Saved preferences could not be updated.'
  }
}

export function clearData(all: boolean) {
  const action = all ? 'Clear all Flavio data' : 'Reset preferences'
  const detail = all
    ? ' This stops active jobs in open tabs and removes offline access. Unsaved text stays in open tools. Reconnect and prepare again before using offline.'
    : ''
  if (!window.confirm(`${action}? This removes the saved theme and restores System.${detail}`)) return
  apply('system')
  try {
    localStorage.removeItem(key)
    notice.value = localStorage.getItem(key) === null ? 'Saved theme cleared.' : 'Could not verify removal.'
  } catch {
    notice.value = 'System theme applied in this tab. Could not clear saved theme.'
  }
  if (all) void removeOfflineData()
}
