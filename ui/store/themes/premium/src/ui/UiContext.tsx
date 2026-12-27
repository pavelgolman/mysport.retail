import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useShop, type ShopProduct } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { readJson, writeJson } from '../lib/storage'

export type Toast = {
  id: number
  message: string
  tone: 'default' | 'success' | 'error'
  action?: { label: string; run: () => void }
}

type Theme = 'light' | 'dark'

type UiState = {
  toasts: Toast[]
  notify: (message: string, options?: Partial<Omit<Toast, 'id' | 'message'>>) => void
  dismiss: (id: number) => void
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
  searchOpen: boolean
  setSearchOpen: (open: boolean) => void
  quickView: ShopProduct | null
  setQuickView: (product: ShopProduct | null) => void
  theme: Theme
  toggleTheme: () => void
  pendingAdd: number | null
  add: (product: ShopProduct, quantity?: number, stockId?: number | null) => Promise<boolean>
  wish: (product: ShopProduct) => Promise<void>
  compareToggle: (product: ShopProduct) => Promise<void>
}

const UiContext = createContext<UiState | null>(null)
const THEME_KEY = 'premium_theme'

function initialTheme(): Theme {
  const saved = readJson<Theme | null>(THEME_KEY, null)
  if (saved === 'light' || saved === 'dark') return saved
  return 'light'
}

export function UiProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const shop = useShop()
  const [toasts, setToasts] = useState<Toast[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [quickView, setQuickView] = useState<ShopProduct | null>(null)
  const [theme, setTheme] = useState<Theme>(initialTheme)
  const [pendingAdd, setPendingAdd] = useState<number | null>(null)
  const nextId = useRef(1)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#111110' : '#f6f4ef')
    document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', theme)
  }, [theme])

  const dismiss = useCallback((id: number) => {
    setToasts((items) => items.filter((toast) => toast.id !== id))
  }, [])

  const notify = useCallback<UiState['notify']>((message, options = {}) => {
    const id = nextId.current++
    setToasts((items) => [...items.slice(-2), { id, message, tone: options.tone ?? 'default', action: options.action }])
    window.setTimeout(() => dismiss(id), options.action ? 6000 : 3500)
  }, [dismiss])

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark'
      writeJson(THEME_KEY, next)
      return next
    })
  }, [])

  const { addToCart, toggleWishlist, toggleCompare, wishlist, compare } = shop

  const add = useCallback(async (product: ShopProduct, quantity = 1, stockId?: number | null) => {
    setPendingAdd(product.id)
    try {
      await addToCart(product, quantity, stockId)
      setQuickView(null)
      setCartOpen(true)
      return true
    } catch (error) {
      notify(error instanceof Error && error.message !== 'Request failed' ? error.message : t('toast.error'), { tone: 'error' })
      return false
    } finally {
      setPendingAdd(null)
    }
  }, [addToCart, notify, t])

  const wish = useCallback(async (product: ShopProduct) => {
    const had = wishlist.some((item) => item.id === product.id)
    try {
      await toggleWishlist(product)
      notify(had ? t('toast.wishlist_removed') : t('toast.wishlist_added'), { tone: had ? 'default' : 'success' })
    } catch {
      notify(t('toast.error'), { tone: 'error' })
    }
  }, [wishlist, toggleWishlist, notify, t])

  const compareToggle = useCallback(async (product: ShopProduct) => {
    const had = compare.some((item) => item.id === product.id)
    try {
      await toggleCompare(product)
      notify(had ? t('toast.compare_removed') : t('toast.compare_added'), { tone: had ? 'default' : 'success' })
    } catch {
      notify(t('toast.error'), { tone: 'error' })
    }
  }, [compare, toggleCompare, notify, t])

  const value = useMemo<UiState>(() => ({
    toasts, notify, dismiss,
    cartOpen, setCartOpen,
    searchOpen, setSearchOpen,
    quickView, setQuickView,
    theme, toggleTheme,
    pendingAdd, add, wish, compareToggle,
  }), [toasts, notify, dismiss, cartOpen, searchOpen, quickView, theme, toggleTheme, pendingAdd, add, wish, compareToggle])

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>
}

export function useUi() {
  const value = useContext(UiContext)
  if (!value) throw new Error('UI is not ready')
  return value
}
