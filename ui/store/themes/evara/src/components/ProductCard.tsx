import { Link } from 'react-router-dom'
import type { ShopProduct } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { formatMoney, productImage } from '../lib/money'
import { useShop } from '@mysport/store-core'
import { IconCart, IconCompare, IconHeart } from './Icons'

const tags = ['hot', 'new', 'sale', 'best'] as const

function cardTag(index: number) {
  if (index % 7 === 0) return tags[0]
  if (index % 5 === 0) return tags[1]
  if (index % 4 === 0) return tags[2]
  if (index % 6 === 0) return tags[3]
  return null
}

function tagLabel(tag: (typeof tags)[number]) {
  if (tag === 'hot') return 'Hot'
  if (tag === 'new') return 'New'
  if (tag === 'sale') return 'Sale'
  return 'Best Sell'
}

export function ProductCard({ product, index = 0 }: { product: ShopProduct; index?: number }) {
  const { t } = useI18n()
  const { bootstrap, addToCart, toggleWishlist, toggleCompare, wishlist, compare } = useShop()
  const tag = cardTag(index)
  const wished = wishlist.some((item) => item.id === product.id)
  const compared = compare.some((item) => item.id === product.id)
  const category = product.categories[0]?.name

  return (
    <article className="product-card">
      <div className="thumb-wrap">
        {tag ? <span className={`tag ${tag}`}>{tagLabel(tag)}</span> : null}
        <div className="card-tools">
          <button type="button" className={wished ? 'active' : ''} aria-label={t('product.wishlist')} onClick={() => void toggleWishlist(product)}>
            <IconHeart />
          </button>
          <button type="button" className={compared ? 'active' : ''} aria-label={t('product.compare')} onClick={() => void toggleCompare(product)}>
            <IconCompare />
          </button>
        </div>
        <Link to={`/products/${product.id}`} className="thumb">
          <img src={productImage(product)} alt={product.name} />
        </Link>
      </div>
      {category ? <div className="cat">{category}</div> : null}
      <h3>
        <Link to={`/products/${product.id}`}>{product.name}</Link>
      </h3>
      <div className={`stock-line ${product.in_stock ? 'status-in' : 'status-out'}`}>
        {product.in_stock ? t('product.in_stock') : t('product.out_of_stock')}
      </div>
      <div className="price-row">
        <div className="price">{formatMoney(product.price, bootstrap?.currency_label)}</div>
        <button className="cart-btn" type="button" disabled={!product.in_stock} aria-label={t('product.add')} onClick={() => void addToCart(product)}>
          <IconCart />
        </button>
      </div>
    </article>
  )
}
