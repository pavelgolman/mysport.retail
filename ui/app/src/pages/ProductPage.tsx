import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '@mysport/store-core'
import type { ProductListResponse, ShopProduct } from '@mysport/store-core'
import { ProductCard } from '../components/ProductCard'
import { useI18n } from '../i18n/I18nContext'
import { formatMoney, productImage } from '../lib/money'
import { haptic, hapticSuccess } from '../telegram'
import { useApp } from '../AppContext'

export function ProductPage() {
  const { id } = useParams()
  const { t } = useI18n()
  const navigate = useNavigate()
  const { bootstrap, addToCart, toggleWishlist, wishlist } = useApp()
  const [product, setProduct] = useState<ShopProduct | null>(null)
  const [qty, setQty] = useState(1)
  const [stockId, setStockId] = useState<number | null>(null)
  const [related, setRelated] = useState<ShopProduct[]>([])
  const [photo, setPhoto] = useState(0)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!id) return
    api<ShopProduct>(`/api/shop/products/${id}`, { auth: false })
      .then((payload) => {
        setProduct(payload)
        setStockId(payload.default_stock_id)
        setPhoto(0)
        const categoryId = payload.categories[0]?.id
        const query = categoryId ? `?category_id=${categoryId}&limit=8` : '?limit=8'
        return api<ProductListResponse>(`/api/shop/products${query}`, { auth: false })
      })
      .then((payload) => setRelated(payload.data.filter((item) => String(item.id) !== id)))
      .catch(() => setProduct(null))
  }, [id])

  if (!product) return <div className="empty-state">{t('loading')}</div>

  const photos = product.photos.length > 0 ? product.photos : product.main_image ? [product.main_image] : []
  const stock = product.stocks.find((item) => item.id === stockId)
  const price = stock?.price ?? product.price
  const wished = wishlist.some((item) => item.id === product.id)
  const image = photos[photo]?.url ?? productImage(product)

  const add = async (goCheckout = false) => {
    setBusy(true)
    try {
      haptic('medium')
      await addToCart(product, qty, stockId)
      hapticSuccess()
      if (goCheckout) navigate('/checkout')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="stack product-page">
      <div className="gallery">
        <img src={image} alt={product.name} />
        {photos.length > 1 ? (
          <div className="gallery-dots">
            {photos.map((item, index) => (
              <button key={item.id} type="button" className={index === photo ? 'active' : ''} onClick={() => setPhoto(index)} />
            ))}
          </div>
        ) : null}
      </div>

      <div className="product-detail">
        <p className="product-cat">{product.categories[0]?.name}</p>
        <h2>{product.name}</h2>
        <p className="price-lg">{formatMoney(price, bootstrap?.currency_label)}</p>
        <p className={product.in_stock ? 'in-stock' : 'out-stock'}>
          {product.in_stock ? t('product.in_stock') : t('product.out_of_stock')}
        </p>

        {product.stocks.length > 1 ? (
          <div className="variant-row">
            {product.stocks.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`chip ${stockId === item.id ? 'active' : ''}`}
                onClick={() => setStockId(item.id)}
              >
                {[item.color, item.size].filter(Boolean).join(' / ') || `#${item.id}`}
              </button>
            ))}
          </div>
        ) : null}

        <div className="qty-row">
          <span>{t('product.qty')}</span>
          <div className="qty-ctrl">
            <button type="button" onClick={() => setQty((value) => Math.max(1, value - 1))}>−</button>
            <strong>{qty}</strong>
            <button type="button" onClick={() => setQty((value) => value + 1)}>+</button>
          </div>
        </div>

        <div className="action-row">
          <button type="button" className="gold-btn" disabled={!product.in_stock || busy} onClick={() => void add()}>
            {t('product.add')}
          </button>
          <button type="button" className="ghost-btn" onClick={() => void toggleWishlist(product)}>
            {wished ? '♥' : '♡'} {t('product.wishlist')}
          </button>
        </div>

        <button type="button" className="text-btn" disabled={!product.in_stock || busy} onClick={() => void add(true)}>
          {t('product.buy')}
        </button>

        <h3>{t('product.description')}</h3>
        <p className="muted">{product.description || '—'}</p>
      </div>

      {related.length > 0 ? (
        <section>
          <div className="section-head"><h2>{t('product.related')}</h2></div>
          <div className="product-grid">
            {related.map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        </section>
      ) : null}

      <Link to="/shop" className="text-btn">{t('nav.shop')}</Link>
    </div>
  )
}
