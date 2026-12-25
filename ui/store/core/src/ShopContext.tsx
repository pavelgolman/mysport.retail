import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, getAuthToken, setAuthToken } from './api/client'
import type { CartPayload, Customer, DeliveryPayload, ShopBootstrap, ShopCategory, ShopProduct } from './api/types'

type SessionPayload = { access_token: string; customer: Customer }

let sessionBoot: Promise<SessionPayload> | null = null

function bootSession() {
  if (!sessionBoot) {
    sessionBoot = api<SessionPayload>('/api/shop/session', { method: 'POST' })
      .then((session) => {
        if (session.access_token) setAuthToken(session.access_token)
        return session
      })
      .catch((error) => {
        sessionBoot = null
        throw error
      })
  }

  return sessionBoot
}

function readInjectedBootstrap(): ShopBootstrap | null {
  return window.__SHOP_BOOTSTRAP__ ?? null
}

type ShopState = {
  ready: boolean
  listsReady: boolean
  error: string | null
  bootstrap: ShopBootstrap | null
  categories: ShopCategory[]
  customer: Customer | null
  cart: CartPayload | null
  wishlist: ShopProduct[]
  compare: ShopProduct[]
  refreshCart: () => Promise<void>
  addToCart: (product: ShopProduct, quantity?: number, stockId?: number | null) => Promise<void>
  updateCartItem: (id: number, quantity: number) => Promise<void>
  removeCartItem: (id: number) => Promise<void>
  clearCart: () => Promise<void>
  toggleWishlist: (product: ShopProduct) => Promise<void>
  toggleCompare: (product: ShopProduct) => Promise<void>
  login: (email: string, password: string) => Promise<void>
  register: (payload: { name: string; email: string; phone?: string; password: string; password_confirmation: string }) => Promise<void>
  logout: () => Promise<void>
  checkout: (payload: { name: string; email: string; phone?: string } & DeliveryPayload) => Promise<{ id: number; total: string }>
}

const ShopContext = createContext<ShopState | null>(null)

export function ShopProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [listsReady, setListsReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [bootstrap, setBootstrap] = useState<ShopBootstrap | null>(null)
  const [categories, setCategories] = useState<ShopCategory[]>([])
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [cart, setCart] = useState<CartPayload | null>(null)
  const [wishlist, setWishlist] = useState<ShopProduct[]>([])
  const [compare, setCompare] = useState<ShopProduct[]>([])

  const refreshLists = useCallback(async () => {
    const [cartPayload, wishlistPayload, comparePayload] = await Promise.all([
      api<CartPayload>('/api/shop/cart'),
      api<{ data: ShopProduct[] }>('/api/shop/wishlist'),
      api<{ data: ShopProduct[] }>('/api/shop/compare'),
    ])
    setCart(cartPayload)
    setWishlist(wishlistPayload.data)
    setCompare(comparePayload.data)
  }, [])

  const refreshCart = useCallback(async () => {
    setCart(await api<CartPayload>('/api/shop/cart'))
  }, [])

  useEffect(() => {
    let cancelled = false

    async function boot() {
      try {
        const injected = readInjectedBootstrap()
        const [shop, cats] = await Promise.all([
          injected ?? api<ShopBootstrap>('/api/shop', { auth: false }),
          api<{ data: ShopCategory[] }>('/api/shop/categories', { auth: false }),
        ])
        const session = await bootSession()
        if (cancelled) return
        setBootstrap(shop)
        setCategories(cats.data)
        setCustomer(session.customer)
        document.title = shop.merchant.name
        setReady(true)
        await refreshLists()
        if (!cancelled) setListsReady(true)
        if (getAuthToken() && !session.customer.is_guest) {
          try {
            const me = await api<Customer>('/api/shop/auth/me')
            if (!cancelled) setCustomer(me)
          } catch {
            setAuthToken(null)
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Shop error')
          setReady(true)
        }
      }
    }

    void boot()
    return () => {
      cancelled = true
    }
  }, [refreshLists])

  const addToCart = useCallback(async (product: ShopProduct, quantity = 1, stockId?: number | null) => {
    const payload = await api<CartPayload>('/api/shop/cart/items', {
      method: 'POST',
      body: {
        product_id: product.id,
        product_stock_id: stockId ?? product.default_stock_id,
        quantity,
      },
    })
    setCart(payload)
  }, [])

  const updateCartItem = useCallback(async (id: number, quantity: number) => {
    setCart(await api<CartPayload>(`/api/shop/cart/items/${id}`, { method: 'PATCH', body: { quantity } }))
  }, [])

  const removeCartItem = useCallback(async (id: number) => {
    setCart(await api<CartPayload>(`/api/shop/cart/items/${id}`, { method: 'DELETE' }))
  }, [])

  const clearCart = useCallback(async () => {
    await api<void>('/api/shop/cart', { method: 'DELETE' })
    await refreshCart()
  }, [refreshCart])

  const toggleWishlist = useCallback(async (product: ShopProduct) => {
    const exists = wishlist.some((item) => item.id === product.id)
    const payload = exists
      ? await api<{ data: ShopProduct[] }>(`/api/shop/wishlist/${product.id}`, { method: 'DELETE' })
      : await api<{ data: ShopProduct[] }>('/api/shop/wishlist', { method: 'POST', body: { product_id: product.id } })
    setWishlist(payload.data)
  }, [wishlist])

  const toggleCompare = useCallback(async (product: ShopProduct) => {
    const exists = compare.some((item) => item.id === product.id)
    const payload = exists
      ? await api<{ data: ShopProduct[] }>(`/api/shop/compare/${product.id}`, { method: 'DELETE' })
      : await api<{ data: ShopProduct[] }>('/api/shop/compare', { method: 'POST', body: { product_id: product.id } })
    setCompare(payload.data)
  }, [compare])

  const login = useCallback(async (email: string, password: string) => {
    const payload = await api<{ access_token: string; customer: Customer }>('/api/shop/auth/login', {
      method: 'POST',
      body: { email, password },
    })
    setAuthToken(payload.access_token)
    setCustomer(payload.customer)
    await refreshLists()
  }, [refreshLists])

  const register = useCallback(async (body: { name: string; email: string; phone?: string; password: string; password_confirmation: string }) => {
    const payload = await api<{ access_token: string; customer: Customer }>('/api/shop/auth/register', {
      method: 'POST',
      body,
    })
    setAuthToken(payload.access_token)
    setCustomer(payload.customer)
    await refreshLists()
  }, [refreshLists])

  const logout = useCallback(async () => {
    await api<void>('/api/shop/auth/logout', { method: 'POST' })
    setAuthToken(null)
    sessionBoot = null
    const session = await bootSession()
    setCustomer(session.customer)
    await refreshLists()
  }, [refreshLists])

  const checkout = useCallback(async (payload: { name: string; email: string; phone?: string } & DeliveryPayload) => {
    const order = await api<{ id: number; total: string }>('/api/shop/checkout', { method: 'POST', body: payload })
    await refreshCart()
    return order
  }, [refreshCart])

  const value = useMemo<ShopState>(() => ({
    ready,
    listsReady,
    error,
    bootstrap,
    categories,
    customer,
    cart,
    wishlist,
    compare,
    refreshCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart,
    toggleWishlist,
    toggleCompare,
    login,
    register,
    logout,
    checkout,
  }), [
    ready, listsReady, error, bootstrap, categories, customer, cart, wishlist, compare,
    refreshCart, addToCart, updateCartItem, removeCartItem, clearCart,
    toggleWishlist, toggleCompare, login, register, logout, checkout,
  ])

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const value = useContext(ShopContext)
  if (!value) throw new Error('Shop is not ready')
  return value
}
