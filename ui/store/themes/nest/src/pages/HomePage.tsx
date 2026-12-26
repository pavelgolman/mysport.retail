import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '@mysport/store-core'
import type { ProductListResponse, ShopHomeResponse, ShopProduct } from '@mysport/store-core'
import { ProductCard } from '../components/ProductCard'
import { useI18n } from '../i18n/I18nContext'
import { rootCategories } from '../lib/categories'
import { formatMoney, productImage } from '../lib/money'
import { useShop } from '@mysport/store-core'

const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
const slides = [asset('banners/hero-atelier.jpg'), asset('banners/hero-store.jpg')]
const dealsBackgrounds = [asset('banners/deal-rolls.jpg'), asset('banners/deal-zippers.jpg'), asset('banners/deal-threads.jpg'), asset('banners/deal-machine.jpg')]

export function HomePage() {
  const { t, messages } = useI18n()
  const { categories, bootstrap } = useShop()
  const [slide, setSlide] = useState(0)
  const [tab, setTab] = useState<number | 'all'>('all')
  const [products, setProducts] = useState<ShopProduct[]>([])
  const [home, setHome] = useState<ShopHomeResponse | null>(null)

  useEffect(() => {
    const timer = window.setInterval(() => setSlide((value) => (value + 1) % messages.hero.slides.length), 5000)
    return () => window.clearInterval(timer)
  }, [messages.hero.slides.length])

  useEffect(() => {
    api<ShopHomeResponse>('/api/shop/home', { auth: false })
      .then(setHome)
      .catch(() => setHome(null))
  }, [])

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

  const deals = useMemo(() => (tab === 'all' && home ? home.blocks.deals ?? [] : products.slice(0, 4)), [home, products, tab])
  const tabs = useMemo(() => rootCategories(categories), [categories])
  const current = messages.hero.slides[slide]

  return (
    <div className="container">
      <section
        className="hero"
        style={{ backgroundImage: `url(${slides[slide]})` }}
      >
        <div className="hero-inner">
          <h1>{current.title}</h1>
          <p>{current.text}</p>
          <form className="subscribe" onSubmit={(e) => e.preventDefault()}>
            <input placeholder={t('hero.email_placeholder')} />
            <button className="btn" type="submit">{t('hero.subscribe')}</button>
          </form>
        </div>
        <div className="hero-dots">
          {messages.hero.slides.map((item, index) => (
            <button key={item.title} className={index === slide ? 'active' : ''} type="button" onClick={() => setSlide(index)} />
          ))}
        </div>
      </section>

      <section className="banner-grid">
        <article className="banner" style={{ backgroundImage: `url(${asset('banners/banner-fabrics.jpg')})` }}>
          <h3>{t('banners.left_title')}</h3>
          <Link to="/shop" className="btn">{t('hero.shop_now')}</Link>
        </article>
        <article className="banner" style={{ backgroundImage: `url(${asset('banners/banner-haberdashery.jpg')})`, backgroundColor: '#f3e8e8' }}>
          <h3>{t('banners.right_title')}</h3>
          <Link to="/shop" className="btn">{t('hero.shop_now')}</Link>
        </article>
      </section>

      <section className="section">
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
      </section>

      <section className="section">
        <div className="section-head"><h2>{t('home.deals')}</h2></div>
        <div className="deal-grid">
          {deals.map((product, index) => (
            <article key={product.id} className="deal-card" style={{ backgroundImage: `url(${dealsBackgrounds[index % dealsBackgrounds.length]})` }}>
              <div className="box">
                <img src={productImage(product)} alt="" style={{ height: 90, margin: '0 auto 8px' }} />
                <h3><Link to={`/products/${product.id}`}>{product.name}</Link></h3>
                <div className="price">{formatMoney(product.price, bootstrap?.currency_label)}</div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
