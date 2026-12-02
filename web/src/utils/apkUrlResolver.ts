export const APK_PATH = 'downloads/kinetic-08.apk'
export const APK_LS_KEY = 'k8_apk_custom_url'

export function isLocalHost() {
  if (typeof window === 'undefined') return false
  return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
}

export function getEnvApkUrl() {
  const v = (import.meta.env.VITE_APK_URL as string | undefined)?.trim()
  return v && /^https?:\/\//i.test(v) ? v : ''
}

export function getAutoApkUrl() {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'
  const rawBase = import.meta.env.BASE_URL || '/'
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`
  const cleanBase = base.startsWith('/') ? base : `/${base}`
  return new URL(`${cleanBase}${APK_PATH}`, origin).toString()
}

export function getInitialApkUrl() {
  const env = getEnvApkUrl()
  if (env) return env
  if (!isLocalHost()) return getAutoApkUrl()
  const saved = typeof window !== 'undefined' ? localStorage.getItem(APK_LS_KEY)?.trim() : ''
  if (saved && /^https?:\/\//i.test(saved)) return saved
  return ''
}

export function buildUrlFromIp(input: string) {
  const raw = input.trim()
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  // allow user to type just IP or IP:port
  const clean = raw.replace(/\/+$/, '')
  return `http://${clean}/downloads/kinetic-08.apk`
}
