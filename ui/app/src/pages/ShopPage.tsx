import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '@mysport/store-core'
import type { ProductListResponse, ShopProduct } from '@mysport/store-core'
import { IconSearch } from '../components/Icons'
import { ProductCard } from '../components/ProductCard'
import { useI18n } from '../i18n/I18nContext'
import { rootCategories } from '../lib/categories'
import { useApp } from '../AppContext'

export function ShopPage() {
  const { t } = useI18n()
  const { categories } = useApp()
  const [params, setParams] = useSearchParams()
  const [products, setProducts] = useState<ShopProduct[]>([])
  const [total, setTotal] = useState(0)
  const [draft, setDraft] = useState(params.get('q') ?? '')
  const q = params.get('q') ?? ''
  const categoryId = params.get('category_id') ?? ''
  const sort = params.get('sort') ?? ''
  const roots = useMemo(() => rootCategories(categories), [categories])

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

  const setFilter = (next: Record<string, string>) => {
    const query = new URLSearchParams()
    const merged = { q, category_id: categoryId, sort, ...next }
    if (merged.q) query.set('q', merged.q)
    if (merged.category_id) query.set('category_id', merged.category_id)
    if (merged.sort) query.set('sort', merged.sort)
    setParams(query)
  }

  return (
    <div className="stack">
      <form
        className="search-bar"
        onSubmit={(event) => {
          event.preventDefault()
          setFilter({ q: draft.trim() })
        }}
      >
        <IconSearch />
        <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={t('search_placeholder')} />
      </form>

      <div className="chip-row">
        <button type="button" className={`chip ${categoryId === '' ? 'active' : ''}`} onClick={() => setFilter({ category_id: '' })}>
          {t('shop.all')}
        </button>
        {roots.map((category) => (
          <button
            key={category.id}
            type="button"
            className={`chip ${categoryId === String(category.id) ? 'active' : ''}`}
            onClick={() => setFilter({ category_id: String(category.id) })}
          >
            {category.name}
          </button>
        ))}
      </div>

      <div className="toolbar">
        <span>{t('shop.found', { count: total })}</span>
        <select value={sort} onChange={(event) => setFilter({ sort: event.target.value })}>
          <option value="">{t('shop.sort_new')}</option>
          <option value="price_asc">{t('shop.sort_price_asc')}</option>
          <option value="price_desc">{t('shop.sort_price_desc')}</option>
        </select>
      </div>

      {products.length === 0 ? <div className="empty-state">{t('shop.empty')}</div> : (
        <div className="product-grid">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
    </div>
  )
}
