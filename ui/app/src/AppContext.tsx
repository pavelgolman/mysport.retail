import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, getAuthToken, setAuthToken, setTelegramBot } from '@mysport/store-core'
import { telegramBotFromLocation } from './bot'
import type { CartPayload, Customer, ShopBootstrap, ShopCategory, ShopProduct } from '@mysport/store-core'
import { bootTelegram, telegramApp } from './telegram'

type SessionPayload = { access_token: string; customer: Customer }

type AppState = {
  ready: boolean
  listsReady: boolean
  error: string | null
  bootstrap: ShopBootstrap | null
  categories: ShopCategory[]
  customer: Customer | null
  cart: CartPayload | null
  wishlist: ShopProduct[]
  refreshCart: () => Promise<void>
  addToCart: (product: ShopProduct, quantity?: number, stockId?: number | null) => Promise<void>
  updateCartItem: (id: number, quantity: number) => Promise<void>
  removeCartItem: (id: number) => Promise<void>
  clearCart: () => Promise<void>
  toggleWishlist: (product: ShopProduct) => Promise<void>
  checkout: (payload: { name: string; email?: string; phone?: string }) => Promise<{ id: number; total: string }>
}

const AppContext = createContext<AppState | null>(null)

async function loginTelegram(): Promise<SessionPayload> {
  const initData = telegramApp()?.initData?.trim() ?? ''
  if (initData) {
    return api<SessionPayload>('/api/shop/auth/telegram', {
      method: 'POST',
      auth: false,
      body: { init_data: initData },
    })
  }

  const devId = Number(import.meta.env.VITE_DEV_TELEGRAM_ID ?? 0)
  if (Number.isFinite(devId) && devId > 0) {
    return api<SessionPayload>('/api/shop/auth/telegram', {
      method: 'POST',
      auth: false,
      body: {
        telegram_id: devId,
        name: import.meta.env.VITE_DEV_TELEGRAM_NAME || `Telegram ${devId}`,
      },
    })
  }

  throw new Error('telegram')
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [listsReady, setListsReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [bootstrap, setBootstrap] = useState<ShopBootstrap | null>(null)
  const [categories, setCategories] = useState<ShopCategory[]>([])
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [cart, setCart] = useState<CartPayload | null>(null)
  const [wishlist, setWishlist] = useState<ShopProduct[]>([])

  const refreshLists = useCallback(async () => {
    const [cartPayload, wishlistPayload] = await Promise.all([
      api<CartPayload>('/api/shop/cart'),
      api<{ data: ShopProduct[] }>('/api/shop/wishlist'),
    ])
    setCart(cartPayload)
    setWishlist(wishlistPayload.data)
  }, [])

  const refreshCart = useCallback(async () => {
    setCart(await api<CartPayload>('/api/shop/cart'))
  }, [])

  useEffect(() => {
    bootTelegram()
    const bot = telegramBotFromLocation()
    if (!bot) {
      setError('shop')
      setReady(true)
      return
    }
    setTelegramBot(bot)
    let cancelled = false

    async function boot() {
      try {
        const [shop, cats] = await Promise.all([
          api<ShopBootstrap>('/api/shop', { auth: false }),
          api<{ data: ShopCategory[] }>('/api/shop/categories', { auth: false }),
        ])
        const session = await loginTelegram()
        if (session.access_token) setAuthToken(session.access_token)
        if (cancelled) return
        setBootstrap(shop)
        setCategories(cats.data)
        setCustomer(session.customer)
        document.title = shop.store.name || shop.merchant.name
        setReady(true)
        await refreshLists()
        if (!cancelled) setListsReady(true)
        if (getAuthToken()) {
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

  const checkout = useCallback(async (payload: { name: string; email?: string; phone?: string }) => {
    const order = await api<{ id: number; total: string }>('/api/shop/checkout', { method: 'POST', body: payload })
    await refreshCart()
    return order
  }, [refreshCart])

  const value = useMemo<AppState>(() => ({
    ready,
    listsReady,
    error,
    bootstrap,
    categories,
    customer,
    cart,
    wishlist,
    refreshCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart,
    toggleWishlist,
    checkout,
  }), [
    ready, listsReady, error, bootstrap, categories, customer, cart, wishlist,
    refreshCart, addToCart, updateCartItem, removeCartItem, clearCart, toggleWishlist, checkout,
  ])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error('App is not ready')
  return value
}
