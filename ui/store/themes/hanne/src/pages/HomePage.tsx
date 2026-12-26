import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '@mysport/store-core'
import type { ProductListResponse, ShopHomeResponse, ShopProduct } from '@mysport/store-core'
import { ProductCard } from '../components/ProductCard'
import { useI18n } from '../i18n/I18nContext'
import { rootCategories } from '../lib/categories'
import { formatMoney, productImage } from '../lib/money'
import { useShop } from '@mysport/store-core'

const stages = [
  { bg: '#1f5c56', ink: '#ffffff' },
  { bg: '#cf2032', ink: '#ffffff' },
  { bg: '#2fa4c9', ink: '#121212' },
  { bg: '#c9bfff', ink: '#121212' },
]

export function HomePage() {
  const { t } = useI18n()
  const { categories, bootstrap } = useShop()
  const [slide, setSlide] = useState(0)
  const [tab, setTab] = useState<number | 'all'>('all')
  const [featured, setFeatured] = useState<ShopProduct[]>([])
  const [products, setProducts] = useState<ShopProduct[]>([])
  const [home, setHome] = useState<ShopHomeResponse | null>(null)

  useEffect(() => {
    api<ShopHomeResponse>('/api/shop/home', { auth: false })
      .then((payload) => {
        setHome(payload)
        setFeatured(payload.blocks.featured ?? [])
      })
      .catch(() => {
        setHome(null)
        api<ProductListResponse>('/api/shop/products?limit=8', { auth: false })
          .then((payload) => setFeatured(payload.data))
          .catch(() => setFeatured([]))
      })
  }, [])

  useEffect(() => {
    if (featured.length < 2) return
    const timer = window.setInterval(() => setSlide((value) => (value + 1) % featured.length), 5000)
    return () => window.clearInterval(timer)
  }, [featured.length])

  useEffect(() => {
    if (tab === 'all' && home) {
      setProducts(home.blocks.popular ?? [])
      return
    }
    const params = new URLSearchParams({ limit: '20' })
    if (tab !== 'all') params.set('category_id', String(tab))
    api<ProductListResponse>(`/api/shop/products?${params.toString()}`, { auth: false })
      .then((payload) => setProducts(payload.data))
      .catch(() => setProducts([]))
  }, [tab, home])

  const current = featured[slide]
  const stage = stages[slide % stages.length]
  const doors = useMemo(() => rootCategories(categories).slice(0, 6), [categories])
  const deals = useMemo(() => (tab === 'all' && home ? home.blocks.deals ?? [] : products.slice(0, 4)), [home, products, tab])
  const tabs = useMemo(() => rootCategories(categories), [categories])

  useEffect(() => {
    document.documentElement.style.setProperty('--stage', stage.bg)
    document.documentElement.style.setProperty('--stage-ink', stage.ink)
    return () => {
      document.documentElement.style.removeProperty('--stage')
      document.documentElement.style.removeProperty('--stage-ink')
    }
  }, [stage.bg, stage.ink])

  return (
    <>
      <section className="stage">
        <h1>{current?.name ?? bootstrap?.merchant.name ?? t('brand_fallback')}</h1>
        <div className="stage-figure">
          {current ? <img src={productImage(current)} alt={current.name} /> : null}
        </div>
        {current ? (
          <p className="stage-meta">
            {formatMoney(current.price, bootstrap?.currency_label)}
            {current.categories[0] ? ` · ${current.categories[0].name}` : ''}
          </p>
        ) : (
          <p className="stage-meta">{t('home.stage_lead')}</p>
        )}
        <div className="hero-dots">
          {featured.map((product, index) => (
            <button
              key={product.id}
              className={index === slide ? 'active' : ''}
              type="button"
              aria-label={product.name}
              onClick={() => setSlide(index)}
            />
          ))}
        </div>
        <Link to={current ? `/products/${current.id}` : '/shop'} className="stage-cta">
          {t('hero.see_piece')}
          <span>→</span>
        </Link>
      </section>

      <section className="home-block">
        <div className="container">
          <h2>{t('home.doors_title')}</h2>
          <p className="home-lead">{t('home.doors_lead')}</p>
          <div className="door-grid">
            {doors.map((category, index) => (
              <Link key={category.id} to={`/shop?category_id=${category.id}`} className={`door door-${index % 6}`}>
                <div>
                  <h3>{category.name}</h3>
                  {typeof category.products_count === 'number' ? <p>{t('home.pieces', { count: category.products_count })}</p> : null}
                </div>
                {category.main_image ? <img src={category.main_image.url} alt="" /> : <span />}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="home-block">
        <div className="container">
          <div className="section-head">
            <h2>{t('home.popular')}</h2>
            <div className="tabs">
              <button type="button" className={tab === 'all' ? 'active' : ''} onClick={() => setTab('all')}>{t('home.all')}</button>
              {tabs.map((category) => (
                <button key={category.id} type="button" className={tab === category.id ? 'active' : ''} onClick={() => setTab(category.id)}>
                  {category.name}
                </button>
              ))}
            </div>
          </div>
          <div className="product-grid wide">
            {products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
          </div>
        </div>
      </section>

      {deals.length > 0 ? (
        <section className="home-block">
          <div className="container">
            <h2>{t('home.deals')}</h2>
            <p className="home-lead">{t('home.deals_lead')}</p>
            <div className="deal-grid">
              {deals.map((product) => (
                <Link key={product.id} to={`/products/${product.id}`} className="door door-4">
                  <div>
                    <h3>{product.name}</h3>
                    <p>{formatMoney(product.price, bootstrap?.currency_label)}</p>
                  </div>
                  <img src={productImage(product)} alt="" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  )
}
