const API_HOST = String(import.meta.env.VITE_API_HOST ?? '').replace(/\/$/, '')
const AUTH_KEY = 'business_auth_token'

export type Paginated<T> = {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export type MerchantUser = {
  id: number
  name: string
  email: string
  phone?: string | null
  merchant_id: number
  merchant?: { id: number; name: string; logo?: { url: string } | null } | null
  telegram_id?: number | null
  telegram_username?: string | null
}

export type Store = {
  id: number
  name: string
  domain: string
}

export type Product = {
  id: number
  name: string
  description?: string | null
  is_active: boolean
  main_image?: { url: string } | null
  categories?: { id: number; name: string }[]
}

export type ProductStock = {
  id: number
  color?: string | null
  size?: string | null
  price: string | number
  quantity: number
  sold: number
  left: number
}

export type OrderDelivery = {
  delivery_method?: string | null
  store_contact_id?: number | null
  delivery_city?: string | null
  delivery_point?: string | null
  delivery_address?: string | null
}

export type Order = {
  id: number
  store_id: number
  name: string
  email?: string | null
  phone?: string | null
  delivery?: OrderDelivery | null
  currency: string
  total: string
  status: string
  created_at?: string
  items?: { id: number; name: string; quantity: number; price: string; total: string }[]
}

export type Customer = {
  id: number
  name?: string | null
  email?: string | null
  phone?: string | null
  telegram_id?: number | null
  telegram_username?: string | null
  orders_count?: number
  orders?: Order[]
}

export type Dashboard = {
  stores_count: number
  products_count: number
  orders_count: number
  orders_new_count: number
  customers_count: number
  revenue_total: string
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

async function parse(response: Response) {
  if (response.status === 204) return undefined
  return response.json().catch(() => ({}))
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'
  const token = getAuthToken()
  if (options.auth !== false && token) headers.Authorization = `Bearer ${token}`

  let response = await fetch(`${API_HOST}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  })

  if (response.status === 401 && options.auth !== false && token) {
    const refreshed = await fetch(`${API_HOST}/api/merchant/auth/refresh`, {
      method: 'POST',
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
    })
    if (refreshed.ok) {
      const payload = await refreshed.json() as { access_token?: string }
      if (payload.access_token) {
        setAuthToken(payload.access_token)
        headers.Authorization = `Bearer ${payload.access_token}`
        response = await fetch(`${API_HOST}${path}`, {
          method: options.method ?? 'GET',
          headers,
          body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        })
      }
    }
  }

  const payload = await parse(response)
  if (!response.ok) {
    const message = typeof payload?.message === 'string' ? payload.message : 'Request failed'
    const error = new Error(message) as Error & { status?: number; errors?: Record<string, string[]> }
    error.status = response.status
    error.errors = payload?.errors
    throw error
  }

  return payload as T
}
