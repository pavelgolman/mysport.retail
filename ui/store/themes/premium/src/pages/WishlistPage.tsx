import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useShop } from '@mysport/store-core'
import { EmptyState } from '../components/EmptyState'
import { Icon } from '../components/Icons'
import { ProductCard } from '../components/ProductCard'
import { useI18n } from '../i18n/I18nContext'
import { useUi } from '../ui/UiContext'

export function WishlistPage() {
  const { t } = useI18n()
  const { wishlist, listsReady, addToCart } = useShop()
  const { setCartOpen, notify } = useUi()
  const [busy, setBusy] = useState(false)
  // Only single-variant products can be added without a choice.
  const ready = wishlist.filter((product) => product.in_stock && product.stocks.length <= 1)

  const addAll = async () => {
    setBusy(true)
    try {
      for (const product of ready) await addToCart(product, 1, product.default_stock_id)
      setCartOpen(true)
    } catch {
      notify(t('toast.error'), { tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  if (!listsReady) return <div className="container page-pad"><div className="skeleton" style={{ height: 320 }} /></div>

  return (
    <div className="container page-pad">
      <div className="page-title-row">
        <div>
          <h1 className="h-page">{t('wishlist.title')}</h1>
          {wishlist.length ? <p className="muted">{t('wishlist.count', { count: wishlist.length })}</p> : null}
        </div>
        {ready.length > 1 ? (
          <button type="button" className={`btn${busy ? ' is-loading' : ''}`} disabled={busy} onClick={() => void addAll()}>
            <Icon name="bag" size={18} />{t('wishlist.add_all')}
          </button>
        ) : null}
      </div>
      {wishlist.length === 0 ? (
        <EmptyState icon="heart" title={t('wishlist.empty')} text={t('wishlist.empty_text')}>
          <Link to="/shop" className="btn">{t('cart.to_catalog')}</Link>
        </EmptyState>
      ) : (
        <div className="grid-products">
          {wishlist.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
    </div>
  )
}
