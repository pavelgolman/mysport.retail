import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '@mysport/store-core'
import type { ProductListResponse, ShopProduct } from '@mysport/store-core'
import { ProductCard } from '../components/ProductCard'
import { useI18n } from '../i18n/I18nContext'
import { formatMoney, productImage } from '../lib/money'
import { useShop } from '@mysport/store-core'

export function ProductPage() {
  const { id } = useParams()
  const { t } = useI18n()
  const { bootstrap, addToCart, toggleWishlist, toggleCompare } = useShop()
  const [product, setProduct] = useState<ShopProduct | null>(null)
  const [qty, setQty] = useState(1)
  const [stockId, setStockId] = useState<number | null>(null)
  const [related, setRelated] = useState<ShopProduct[]>([])

  useEffect(() => {
    if (!id) return
    api<ShopProduct>(`/api/shop/products/${id}`, { auth: false })
      .then((payload) => {
        setProduct(payload)
        setStockId(payload.default_stock_id)
        const categoryId = payload.categories[0]?.id
        const query = categoryId ? `?category_id=${categoryId}&limit=8` : '?limit=8'
        return api<ProductListResponse>(`/api/shop/products${query}`, { auth: false })
      })
      .then((payload) => setRelated(payload.data.filter((item) => String(item.id) !== id)))
      .catch(() => setProduct(null))
  }, [id])

  if (!product) return <div className="container empty">{t('loading')}</div>

  const stock = product.stocks.find((item) => item.id === stockId)
  const price = stock?.price ?? product.price

  return (
    <>
      <div className="page-hero">
        <div className="container breadcrumb">
          <Link to="/">{t('nav.home')}</Link> / <Link to="/shop">{t('nav.shop')}</Link>
          {product.categories[0] ? <> / <Link to={`/shop?category_id=${product.categories[0].id}`}>{product.categories[0].name}</Link></> : null}
          {' / '}{product.name}
        </div>
      </div>
      <div className="container product-detail">
        <div className="gallery-stage">
          <div className="gallery">
            <img src={productImage(product)} alt={product.name} />
          </div>
        </div>
        <div className="product-info">
          <h1>{product.name}</h1>
          <p className="price" style={{ fontSize: 32, margin: '12px 0' }}>{formatMoney(price, bootstrap?.currency_label)}</p>
          <p className={product.in_stock ? 'status-in' : 'status-out'}>
            {product.in_stock ? t('product.in_stock') : t('product.out_of_stock')} · {t('product.sku_stock')}: {stock?.left ?? product.left}
          </p>
          {product.stocks.length > 1 ? (
            <div className="form" style={{ margin: '16px 0' }}>
              <select value={stockId ?? ''} onChange={(e) => setStockId(Number(e.target.value))}>
                {product.stocks.map((item) => (
                  <option key={item.id} value={item.id}>
                    {[item.color, item.size].filter(Boolean).join(' / ') || `#${item.id}`} — {formatMoney(item.price, bootstrap?.currency_label)}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', margin: '20px 0' }}>
            <input className="qty" type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value) || 1)} />
            <button className="btn" type="button" disabled={!product.in_stock} onClick={() => void addToCart(product, qty, stockId)}>
              {t('product.add_to_cart')}
            </button>
            <button className="btn-outline" type="button" onClick={() => void toggleWishlist(product)}>{t('product.wishlist')}</button>
            <button className="btn-outline" type="button" onClick={() => void toggleCompare(product)}>{t('product.compare')}</button>
          </div>
          <h3>{t('product.description')}</h3>
          <p>{product.description || '—'}</p>
        </div>
      </div>
      {related.length > 0 ? (
        <div className="related-wrap">
          <section className="container section">
            <div className="section-head"><h2>{t('product.related')}</h2></div>
            <div className="product-grid">
              {related.map((item, index) => <ProductCard key={item.id} product={item} index={index} />)}
            </div>
          </section>
        </div>
      ) : null}
    </>
  )
}
