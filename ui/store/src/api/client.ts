const API_HOST = String(import.meta.env.VITE_API_HOST ?? '').replace(/\/$/, '')
const AUTH_KEY = 'shop_auth_token'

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
