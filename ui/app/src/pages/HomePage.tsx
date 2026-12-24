import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '@mysport/store-core'
import type { ProductListResponse, ShopProduct } from '@mysport/store-core'
import { ProductCard } from '../components/ProductCard'
import { useI18n } from '../i18n/I18nContext'
import { rootCategories } from '../lib/categories'
import { formatMoney, productImage } from '../lib/money'
import { useApp } from '../AppContext'

export function HomePage() {
  const { t } = useI18n()
  const { categories, bootstrap } = useApp()
  const [featured, setFeatured] = useState<ShopProduct[]>([])
  const [products, setProducts] = useState<ShopProduct[]>([])
  const roots = useMemo(() => rootCategories(categories).slice(0, 8), [categories])
  const hero = featured[0]

  useEffect(() => {
    api<ProductListResponse>('/api/shop/products?limit=8', { auth: false })
      .then((payload) => setFeatured(payload.data))
      .catch(() => setFeatured([]))
    api<ProductListResponse>('/api/shop/products?limit=12', { auth: false })
      .then((payload) => setProducts(payload.data))
      .catch(() => setProducts([]))
  }, [])

  return (
    <div className="stack">
      <section className="hero-card">
        {hero ? <img src={productImage(hero)} alt="" /> : <div className="hero-fallback" />}
        <div className="hero-copy">
          <p className="kicker">{t('home.kicker')}</p>
          <h2>{hero?.name ?? t('home.title')}</h2>
          <p>{hero ? formatMoney(hero.price, bootstrap?.currency_label) : t('home.lead')}</p>
          <Link to={hero ? `/products/${hero.id}` : '/shop'} className="gold-btn">{t('home.see_all')}</Link>
        </div>
      </section>

      {roots.length > 0 ? (
        <section>
          <div className="section-head">
            <h2>{t('home.categories')}</h2>
          </div>
          <div className="chip-row">
            {roots.map((category) => (
              <Link key={category.id} to={`/shop?category_id=${category.id}`} className="chip">
                {category.main_image ? <img src={category.main_image.url} alt="" /> : null}
                <span>{category.name}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <div className="section-head">
          <h2>{t('home.featured')}</h2>
          <Link to="/shop">{t('home.see_all')}</Link>
        </div>
        <div className="product-grid">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>
    </div>
  )
}
