import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { api, getAuthToken, setAuthToken, setTelegramBot } from '@mysport/store-core'
import { telegramBotFromLocation } from './bot'
import type { CartItem, CartPayload, Customer, DeliveryPayload, ShopBootstrap, ShopCategory, ShopProduct } from '@mysport/store-core'
import { invalidateQueries, seedQuery } from './lib/query'
import { syncWishes } from './lib/updates'
import { bootTelegram, telegramApp } from './telegram'
import type { Order } from './types'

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
  compare: ShopProduct[]
  addToCart: (product: ShopProduct, quantity?: number, stockId?: number | null) => Promise<void>
  updateCartItem: (id: number, quantity: number, onError: (error: unknown) => void) => void
  removeCartItem: (id: number) => Promise<void>
  changeCartVariant: (item: CartItem, stockId: number) => Promise<void>
  toggleWishlist: (product: ShopProduct) => Promise<void>
  toggleCompare: (product: ShopProduct) => Promise<void>
  checkout: (payload: { name: string; email?: string; phone?: string } & DeliveryPayload) => Promise<{ id: number }>
}

const AppContext = createContext<AppState | null>(null)

function withItems(cart: CartPayload, items: CartItem[]): CartPayload {
  return {
    ...cart,
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0).toFixed(2),
  }
}

function withQuantity(item: CartItem, quantity: number): CartItem {
  return { ...item, quantity, total: (Number(item.price) * quantity).toFixed(2) }
}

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

  const [compare, setCompare] = useState<ShopProduct[]>([])

  // Cart requests run one by one. Edits that are not on the server yet stay on top of its answers.
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  const pending = useRef(new Map<number, { quantity: number; timer: number; onError: (error: unknown) => void }>())
  const removing = useRef(new Set<number>())

  const applyCart = useCallback((payload: CartPayload) => {
    const items = payload.items
      .filter((item) => !removing.current.has(item.id))
      .map((item) => {
        const edit = pending.current.get(item.id)
        return edit ? withQuantity(item, edit.quantity) : item
      })
    setCart(withItems(payload, items))
  }, [])

  const cartRequest = useCallback(<T,>(request: () => Promise<T>): Promise<T> => {
    const result = queue.current.then(request)
    queue.current = result.catch(() => undefined)
    return result
  }, [])

  const refreshCart = useCallback(async () => {
    applyCart(await cartRequest(() => api<CartPayload>('/api/shop/cart')))
  }, [applyCart, cartRequest])

  const refreshLists = useCallback(async () => {
    const [, wishlistPayload, comparePayload] = await Promise.all([
      refreshCart(),
      api<{ data: ShopProduct[] }>('/api/shop/wishlist'),
      api<{ data: ShopProduct[] }>('/api/shop/compare'),
    ])
    setWishlist(wishlistPayload.data)
    syncWishes(wishlistPayload.data)
    setCompare(comparePayload.data)
  }, [refreshCart])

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
        const [shop, cats, session] = await Promise.all([
          api<ShopBootstrap>('/api/shop', { auth: false }),
          api<{ data: ShopCategory[] }>('/api/shop/categories', { auth: false }),
          loginTelegram(),
        ])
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
    applyCart(await cartRequest(() => api<CartPayload>('/api/shop/cart/items', {
      method: 'POST',
      body: {
        product_id: product.id,
        product_stock_id: stockId ?? product.default_stock_id,
        quantity,
      },
    })))
  }, [applyCart, cartRequest])

  const flushQuantity = useCallback(async (id: number) => {
    const edit = pending.current.get(id)
    if (!edit) return
    window.clearTimeout(edit.timer)
    try {
      const payload = await cartRequest(() => api<CartPayload>(`/api/shop/cart/items/${id}`, { method: 'PATCH', body: { quantity: edit.quantity } }))
      if (pending.current.get(id) === edit) pending.current.delete(id)
      applyCart(payload)
    } catch (err) {
      if (pending.current.get(id) === edit) pending.current.delete(id)
      edit.onError(err)
      await refreshCart().catch(() => undefined)
      throw err
    }
  }, [applyCart, cartRequest, refreshCart])

  /** The screen changes at once, a burst of taps becomes one request. */
  const updateCartItem = useCallback((id: number, quantity: number, onError: (error: unknown) => void) => {
    window.clearTimeout(pending.current.get(id)?.timer)
    const timer = window.setTimeout(() => void flushQuantity(id).catch(() => undefined), 350)
    pending.current.set(id, { quantity, timer, onError })
    setCart((current) => current && withItems(current, current.items.map((item) => (item.id === id ? withQuantity(item, quantity) : item))))
  }, [flushQuantity])

  const removeCartItem = useCallback(async (id: number) => {
    window.clearTimeout(pending.current.get(id)?.timer)
    pending.current.delete(id)
    removing.current.add(id)
    setCart((current) => current && withItems(current, current.items.filter((item) => item.id !== id)))
    try {
      applyCart(await cartRequest(() => api<CartPayload>(`/api/shop/cart/items/${id}`, { method: 'DELETE' })))
      removing.current.delete(id)
    } catch (err) {
      removing.current.delete(id)
      await refreshCart().catch(() => undefined)
      throw err
    }
  }, [applyCart, cartRequest, refreshCart])

  const changeCartVariant = useCallback(async (item: CartItem, stockId: number) => {
    const left = item.product.stocks.find((stock) => stock.id === stockId)?.left ?? 0
    const already = cart?.items.find((other) => other.stock?.id === stockId)?.quantity ?? 0
    const quantity = Math.min(item.quantity, left - already)
    // Add first: if it fails, the buyer keeps the original line.
    if (quantity > 0) await addToCart(item.product, quantity, stockId)
    await removeCartItem(item.id)
  }, [addToCart, cart, removeCartItem])

  const toggleWishlist = useCallback(async (product: ShopProduct) => {
    const exists = wishlist.some((item) => item.id === product.id)
    setWishlist((current) => (exists ? current.filter((item) => item.id !== product.id) : [...current, product]))
    try {
      const payload = exists
        ? await api<{ data: ShopProduct[] }>(`/api/shop/wishlist/${product.id}`, { method: 'DELETE' })
        : await api<{ data: ShopProduct[] }>('/api/shop/wishlist', { method: 'POST', body: { product_id: product.id } })
      syncWishes(payload.data)
    } catch (err) {
      setWishlist((current) => (exists ? [...current, product] : current.filter((item) => item.id !== product.id)))
      throw err
    }
  }, [wishlist])

  const toggleCompare = useCallback(async (product: ShopProduct) => {
    const exists = compare.some((item) => item.id === product.id)
    const payload = exists
      ? await api<{ data: ShopProduct[] }>(`/api/shop/compare/${product.id}`, { method: 'DELETE' })
      : await api<{ data: ShopProduct[] }>('/api/shop/compare', { method: 'POST', body: { product_id: product.id } })
    setCompare(payload.data)
  }, [compare])

  const checkout = useCallback(async (payload: { name: string; email?: string; phone?: string } & DeliveryPayload) => {
    await Promise.all([...pending.current.keys()].map(flushQuantity))
    const items = cart?.items ?? []
    const order = await cartRequest(() => api<{ id: number; status: Order['status']; currency: string; total: string; delivery?: Order['delivery'] }>('/api/shop/checkout', { method: 'POST', body: payload }))
    const now = new Date().toISOString()
    // The confirmation opens at once and is then replaced by the server version.
    seedQuery(`/api/shop/orders/${order.id}`, {
      ...order,
      name: payload.name,
      phone: payload.phone ?? null,
      delivery: order.delivery ?? (payload.delivery_method ? {
        delivery_method: payload.delivery_method,
        store_contact_id: payload.store_contact_id ?? null,
        delivery_city: payload.delivery_city ?? null,
        delivery_point: payload.delivery_point ?? null,
        delivery_address: null,
      } : null),
      created_at: now,
      updated_at: now,
      items: items.map((item) => ({
        id: item.id,
        product_id: item.product.id,
        product_stock_id: item.stock?.id ?? null,
        name: item.product.name,
        color: item.stock?.color ?? null,
        size: item.stock?.size ?? null,
        image: item.product.main_image ?? item.product.photos[0] ?? null,
        quantity: item.quantity,
        price: item.price,
        total: item.total,
      })),
    } satisfies Order)
    setCart((current) => current && withItems(current, []))
    setCustomer((current) => current && { ...current, name: payload.name, phone: payload.phone ?? current.phone, email: payload.email ?? current.email })
    // Stock and order lists changed on the server.
    invalidateQueries('/api/shop/')
    invalidateQueries('pages:')
    return order
  }, [cart, cartRequest, flushQuantity])

  const value = useMemo<AppState>(() => ({
    ready,
    listsReady,
    error,
    bootstrap,
    categories,
    customer,
    cart,
    wishlist,
    compare,
    addToCart,
    updateCartItem,
    removeCartItem,
    changeCartVariant,
    toggleWishlist,
    toggleCompare,
    checkout,
  }), [
    ready, listsReady, error, bootstrap, categories, customer, cart, wishlist, compare,
    addToCart, updateCartItem, removeCartItem, changeCartVariant, toggleWishlist, toggleCompare, checkout,
  ])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error('App is not ready')
  return value
}
