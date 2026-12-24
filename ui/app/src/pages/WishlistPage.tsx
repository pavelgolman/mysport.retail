import { Link } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { useI18n } from '../i18n/I18nContext'
import { useApp } from '../AppContext'

export function WishlistPage() {
  const { t } = useI18n()
  const { wishlist, listsReady } = useApp()

  if (!listsReady) return <div className="empty-state">{t('loading')}</div>

  if (wishlist.length === 0) {
    return (
      <div className="empty-state">
        <p>{t('wishlist.empty')}</p>
        <Link to="/shop" className="gold-btn">{t('cart.continue')}</Link>
      </div>
    )
  }

  return (
    <div className="stack">
      <div className="section-head"><h2>{t('wishlist.title')}</h2></div>
      <div className="product-grid">
        {wishlist.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </div>
  )
}
