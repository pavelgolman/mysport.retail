import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { ShopProduct } from '@mysport/store-core'
import { useApp } from './AppContext'
import { ProductMenu } from './components/ProductMenu'
import { VariantSheet } from './components/VariantSheet'
import { useI18n } from './i18n/I18nContext'
import { errorText } from './lib/errors'
import { useGo } from './lib/transition'
import { needsChoice } from './lib/variants'
import { haptic, hapticResult } from './telegram'

type Toast = { id: number; text: string; tone?: 'error'; action?: { label: string; run: () => void } }

type UiState = {
  toast: (toast: Omit<Toast, 'id'>) => void
  fail: (error: unknown) => void
  /** Adds the only variant at once, otherwise asks which one. */
  quickAdd: (product: ShopProduct) => void
  addStock: (product: ShopProduct, stockId: number | null) => Promise<boolean>
  toggleWish: (product: ShopProduct) => void
  toggleComparison: (product: ShopProduct) => void
  openMenu: (product: ShopProduct) => void
}

const UiContext = createContext<UiState | null>(null)

export function UiProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const { go } = useGo()
  const { addToCart, toggleWishlist, toggleCompare, wishlist, compare } = useApp()
  const [current, setCurrent] = useState<Toast | null>(null)
  const [choosing, setChoosing] = useState<{ product: ShopProduct; open: boolean } | null>(null)
  const [menu, setMenu] = useState<{ product: ShopProduct; open: boolean } | null>(null)
  const counter = useRef(0)

  const toast = useCallback((next: Omit<Toast, 'id'>) => {
    counter.current += 1
    setCurrent({ ...next, id: counter.current })
  }, [])

  useEffect(() => {
    if (!current) return
    const timer = window.setTimeout(() => setCurrent(null), current.action ? 5000 : 3000)
    return () => window.clearTimeout(timer)
  }, [current])

  const fail = useCallback((error: unknown) => {
    hapticResult('error')
    toast({ text: errorText(error, t), tone: 'error' })
  }, [t, toast])

  const addStock = useCallback(async (product: ShopProduct, stockId: number | null) => {
    haptic('medium')
    try {
      await addToCart(product, 1, stockId)
      hapticResult('success')
      toast({ text: t('product.added'), action: { label: t('product.open_cart'), run: () => go('/cart', { kind: 'tab' }) } })
      return true
    } catch (error) {
      fail(error)
      return false
    }
  }, [addToCart, fail, go, t, toast])

  const quickAdd = useCallback((product: ShopProduct) => {
    if (needsChoice(product)) setChoosing({ product, open: true })
    else void addStock(product, product.default_stock_id)
  }, [addStock])

  const toggleWish = useCallback((product: ShopProduct) => {
    const exists = wishlist.some((item) => item.id === product.id)
    haptic()
    toast({ text: t(exists ? 'product.unwishlisted' : 'product.wishlisted') })
    toggleWishlist(product).catch(fail)
  }, [fail, t, toast, toggleWishlist, wishlist])

  const toggleComparison = useCallback((product: ShopProduct) => {
    const exists = compare.some((item) => item.id === product.id)
    haptic()
    toggleCompare(product)
      .then(() => toast(exists
        ? { text: t('product.uncompared') }
        : { text: t('product.compared'), action: { label: t('product.open'), run: () => go('/compare') } }))
      .catch(fail)
  }, [compare, fail, go, t, toast, toggleCompare])

  const openMenu = useCallback((product: ShopProduct) => {
    haptic('medium')
    setMenu({ product, open: true })
  }, [])

  const value = useMemo<UiState>(
    () => ({ toast, fail, quickAdd, addStock, toggleWish, toggleComparison, openMenu }),
    [toast, fail, quickAdd, addStock, toggleWish, toggleComparison, openMenu],
  )

  return (
    <UiContext.Provider value={value}>
      {children}
      {choosing ? (
        <VariantSheet
          key={`choose-${choosing.product.id}`}
          product={choosing.product}
          open={choosing.open}
          onClose={() => setChoosing({ ...choosing, open: false })}
          initial={choosing.product.default_stock_id}
          submitLabel={t('product.add')}
          onSubmit={(stockId) => void addStock(choosing.product, stockId)}
        />
      ) : null}
      {menu ? <ProductMenu product={menu.product} open={menu.open} onClose={() => setMenu({ ...menu, open: false })} /> : null}
      <div className="toast-area" role="status">
        {current ? (
          <div key={current.id} className={`toast ${current.tone ?? ''}`}>
            <span>{current.text}</span>
            {current.action ? (
              <button type="button" onClick={() => { current.action?.run(); setCurrent(null) }}>{current.action.label}</button>
            ) : null}
          </div>
        ) : null}
      </div>
    </UiContext.Provider>
  )
}

export function useUi() {
  const value = useContext(UiContext)
  if (!value) throw new Error('Ui is not ready')
  return value
}
