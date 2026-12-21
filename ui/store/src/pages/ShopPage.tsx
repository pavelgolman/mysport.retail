import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import type { ProductListResponse, ShopProduct } from '../api/types'
import { ProductCard } from '../components/ProductCard'
import { useI18n } from '../i18n/I18nContext'
import { useShop } from '../store/ShopContext'

export function ShopPage() {
  const { t } = useI18n()
  const { categories } = useShop()
  const [params, setParams] = useSearchParams()
  const [products, setProducts] = useState<ShopProduct[]>([])
  const [total, setTotal] = useState(0)
  const q = params.get('q') ?? ''
  const categoryId = params.get('category_id') ?? ''
  const sort = params.get('sort') ?? ''

  useEffect(() => {
    const query = new URLSearchParams()
    if (q) query.set('q', q)
    if (categoryId) query.set('category_id', categoryId)
    if (sort) query.set('sort', sort)
    query.set('limit', '40')
    api<ProductListResponse>(`/api/shop/products?${query.toString()}`, { auth: false })
      .then((payload) => {
        setProducts(payload.data)
        setTotal(payload.total)
      })
      .catch(() => {
        setProducts([])
        setTotal(0)
      })
  }, [q, categoryId, sort])

  return (
    <div className="container">
      <div className="page-hero">
        <div className="breadcrumb"><Link to="/">{t('nav.home')}</Link> / {t('shop.title')}</div>
        <h1>{t('shop.title')}</h1>
      </div>
      <div className="layout-shop">
        <aside className="sidebar">
          <h4>{t('all_categories')}</h4>
          <button type="button" className={!categoryId ? 'active' : ''} onClick={() => setParams({})}>{t('home.all')}</button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={categoryId === String(category.id) ? 'active' : ''}
              onClick={() => setParams({ category_id: String(category.id) })}
            >
              {category.name}
            </button>
          ))}
        </aside>
        <div>
          <div className="toolbar">
            <div>{t('shop.found', { count: total })}</div>
            <select value={sort} onChange={(e) => setParams({ ...(categoryId ? { category_id: categoryId } : {}), ...(q ? { q } : {}), ...(e.target.value ? { sort: e.target.value } : {}) })}>
              <option value="">{t('shop.sort_new')}</option>
              <option value="price_asc">{t('shop.sort_price_asc')}</option>
              <option value="price_desc">{t('shop.sort_price_desc')}</option>
            </select>
          </div>
          {products.length === 0 ? <div className="empty">{t('shop.empty')}</div> : (
            <div className="product-grid">
              {products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
