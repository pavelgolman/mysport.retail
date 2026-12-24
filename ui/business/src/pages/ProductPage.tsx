import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api, type Product, type ProductStock } from '../api'
import { useApp } from '../AppContext'
import { t } from '../i18n'

export function ProductPage() {
  const { id } = useParams()
  const { storeId } = useApp()
  const [product, setProduct] = useState<Product | null>(null)
  const [stocks, setStocks] = useState<ProductStock[]>([])

  useEffect(() => {
    if (!storeId || !id) return
    void api<Product>(`/api/merchant/stores/${storeId}/products/${id}`).then(setProduct)
    void api<{ data: ProductStock[] }>(`/api/merchant/stores/${storeId}/products/${id}/stocks`).then((payload) => setStocks(payload.data))
  }, [storeId, id])

  if (!product) return <p className="muted">{t('loading')}</p>

  return (
    <div className="stack">
      {product.main_image ? <img className="hero-photo" src={product.main_image.url} alt="" /> : null}
      <h2>{product.name}</h2>
      <p className="muted">{product.is_active ? t('products.active') : t('products.hidden')}</p>
      {product.description ? <p>{product.description}</p> : null}
      <h3>{t('products.stock')}</h3>
      <div className="list">
        {stocks.map((stock) => (
          <div key={stock.id} className="list-card">
            <div>
              <strong>{[stock.color, stock.size].filter(Boolean).join(' / ') || '—'}</strong>
              <p className="muted">{stock.price} · {stock.left}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
