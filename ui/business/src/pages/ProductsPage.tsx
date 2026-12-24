import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, type Paginated, type Product } from '../api'
import { useApp } from '../AppContext'
import { t } from '../i18n'

export function ProductsPage() {
  const { storeId } = useApp()
  const [q, setQ] = useState('')
  const [items, setItems] = useState<Product[]>([])

  useEffect(() => {
    if (!storeId) return
    const params = new URLSearchParams({ limit: '50' })
    if (q.trim()) params.set('q', q.trim())
    void api<Paginated<Product>>(`/api/merchant/stores/${storeId}/products?${params}`).then((payload) => setItems(payload.data))
  }, [storeId, q])

  return (
    <div className="stack">
      <div className="page-head">
        <h2>{t('products.title')}</h2>
        {items.length > 0 ? <span>{items.length}</span> : null}
      </div>
      <input className="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('products.search')} />
      {items.length === 0 ? <p className="muted">{t('products.empty')}</p> : (
        <div className="product-list">
          {items.map((product) => (
            <Link key={product.id} to={`/products/${product.id}`} className="product-card">
              <div className="product-thumb">
                <div className="product-thumb-media">
                  {product.main_image ? <img src={product.main_image.url} alt="" /> : product.name.slice(0, 1)}
                </div>
                <span
                  className={product.is_active ? 'status-badge' : 'status-badge is-off'}
                  aria-label={product.is_active ? t('products.active') : t('products.hidden')}
                />
              </div>
              <div className="product-copy">
                <strong>{product.name}</strong>
                {product.categories?.length ? (
                  <span className="product-cats">{product.categories.map((category) => category.name).join(' · ')}</span>
                ) : null}
              </div>
              <span className="product-chevron" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" /></svg>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
