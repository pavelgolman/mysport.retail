const API_HOST = String(import.meta.env.VITE_API_HOST ?? '').replace(/\/$/, '')
const SHOP_HOST = String(import.meta.env.VITE_SHOP_HOST ?? '').trim()
const AUTH_KEY = 'shop_auth_token'

let telegramBot: string | null = null

export function setTelegramBot(name: string | null) {
  telegramBot = name && name.trim() !== '' ? name.trim().replace(/^@/, '').toLowerCase() : null
}

export function apiHost() {
  return API_HOST
}

export function getAuthToken() {
  return localStorage.getItem(AUTH_KEY)
}

export function setAuthToken(token: string | null) {
  if (token) localStorage.setItem(AUTH_KEY, token)
  else localStorage.removeItem(AUTH_KEY)
}

type RequestOptions = {
  method?: string
  body?: unknown
  auth?: boolean
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  }

  if (SHOP_HOST) {
    headers['X-Shop-Host'] = SHOP_HOST
  }

  if (telegramBot) {
    headers['X-Telegram-Bot'] = telegramBot
  }

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  const token = getAuthToken()
  if (options.auth !== false && token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_HOST}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  })

  if (response.status === 204) {
    return undefined as T
  }

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    const message = typeof payload?.message === 'string' ? payload.message : 'Request failed'
    throw new Error(message)
  }

  return payload as T
}
