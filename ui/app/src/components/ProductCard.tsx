import { Link } from 'react-router-dom'
import type { ShopProduct } from '@mysport/store-core'
import { useApp } from '../AppContext'
import { useI18n } from '../i18n/I18nContext'
import { formatMoney, productImage } from '../lib/money'
import { haptic } from '../telegram'
import { IconHeart } from './Icons'

export function ProductCard({ product }: { product: ShopProduct }) {
  const { t } = useI18n()
  const { bootstrap, addToCart, toggleWishlist, wishlist } = useApp()
  const wished = wishlist.some((item) => item.id === product.id)

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-photo">
        <img src={productImage(product)} alt={product.name} />
      </Link>
      <button
        type="button"
        className={`wish-btn ${wished ? 'active' : ''}`}
        aria-label={t('product.wishlist')}
        onClick={() => {
          haptic()
          void toggleWishlist(product)
        }}
      >
        <IconHeart filled={wished} />
      </button>
      <div className="product-meta">
        <p className="product-cat">{product.categories[0]?.name ?? ' '}</p>
        <h3>
          <Link to={`/products/${product.id}`}>{product.name}</Link>
        </h3>
        <div className="product-row">
          <strong>{formatMoney(product.price, bootstrap?.currency_label)}</strong>
          <button
            type="button"
            className="mini-add"
            disabled={!product.in_stock}
            onClick={() => {
              haptic('medium')
              void addToCart(product)
            }}
          >
            +
          </button>
        </div>
      </div>
    </article>
  )
}
