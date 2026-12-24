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
      <h2>{t('products.title')}</h2>
      <input className="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('products.search')} />
      {items.length === 0 ? <p className="muted">{t('products.empty')}</p> : (
        <div className="list">
          {items.map((product) => (
            <Link key={product.id} to={`/products/${product.id}`} className="list-card">
              <div className="thumb">{product.main_image ? <img src={product.main_image.url} alt="" /> : product.name.slice(0, 1)}</div>
              <div>
                <strong>{product.name}</strong>
                <p className="muted">{product.is_active ? t('products.active') : t('products.hidden')}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
