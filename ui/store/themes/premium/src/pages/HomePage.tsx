import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useShop } from '@mysport/store-core'
import { ProductCard, ProductCardSkeleton } from '../components/ProductCard'
import { Rail } from '../components/Rail'
import { Icon, type IconName } from '../components/Icons'
import { useI18n } from '../i18n/I18nContext'
import { rootCategories } from '../lib/categories'
import { productImage } from '../lib/money'
import { useRecentlyViewed } from '../lib/recent'
import { useShopHome } from '../lib/useShopHome'
import { useUi } from '../ui/UiContext'

const valueIcons: IconName[] = ['check', 'clock', 'user']

export function HomePage() {
  const { t, messages } = useI18n()
  const { categories, bootstrap } = useShop()
  const { setSearchOpen } = useUi()
  const { block } = useShopHome()
  const newest = block('new_in')
  const priceSorted = block('for_you')
  const heroItems = block('hero')
  const viewed = useRecentlyViewed()
  const roots = useMemo(() => rootCategories(categories), [categories])
  const hero = heroItems ?? []
  const brand = bootstrap?.merchant.name ?? t('brand_fallback')

  return (
    <div className="home">
      <section className="hero container">
        <div className="hero-copy">
          <p className="eyebrow">{brand} · {t('home.hero_kicker')}</p>
          <h1 className="h-hero">{t('home.hero_title')} <em>{t('home.hero_title_em')}</em></h1>
          <p className="lead">{t('home.hero_text')}</p>
          <div className="hero-actions">
            <Link to="/shop" className="btn btn-lg">{t('home.hero_cta')}<Icon name="arrowRight" size={18} /></Link>
            <button type="button" className="btn btn-lg btn-ghost" onClick={() => setSearchOpen(true)}><Icon name="search" size={18} />{t('home.hero_secondary')}</button>
          </div>
        </div>
        <div className="hero-mosaic">
          {heroItems === null
            ? [0, 1, 2].map((i) => <span key={i} className={`hero-tile hero-tile-${i} skeleton`} />)
            : hero.map((product, i) => (
                <Link key={product.id} to={`/products/${product.id}`} viewTransition className={`hero-tile hero-tile-${i}`}>
                  <img src={productImage(product)} alt="" loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'auto'} />
                  <span className="hero-tile-label">{product.name}</span>
                </Link>
              ))}
        </div>
      </section>

      {roots.length > 0 ? (
        <section className="container cat-strip-wrap">
          <div className="section-head">
            <h2 className="h-section">{t('home.categories')}</h2>
            <Link to="/shop" className="link-arrow">{t('home.all_categories')} →</Link>
          </div>
          <div className="cat-strip">
            {roots.slice(0, 8).map((category) => (
              <Link key={category.id} to={`/shop?category_id=${category.id}`} className="cat-tile">
                <span className="cat-tile-media">
                  {category.main_image ? <img src={category.main_image.url} alt="" loading="lazy" /> : <span className="cat-tile-letter">{category.name.slice(0, 1)}</span>}
                </span>
                <span className="cat-tile-name">{category.name}</span>
                {typeof category.products_count === 'number' ? <small>{t('mega.count', { count: category.products_count })}</small> : null}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <Rail title={t('home.new_in')} link="/shop">
        {newest === null
          ? Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)
          : newest.map((product) => <ProductCard key={product.id} product={product} />)}
      </Rail>

      <section className="container values">
        {messages.values.map((value, i) => (
          <div key={value.title} className="value">
            <Icon name={valueIcons[i] ?? 'check'} size={22} />
            <div><h3>{value.title}</h3><p className="muted">{value.text}</p></div>
          </div>
        ))}
      </section>

      {priceSorted && priceSorted.length > 0 ? (
        <section className="container">
          <div className="section-head"><h2 className="h-section">{t('home.for_you')}</h2></div>
          <div className="grid-products">
            {priceSorted.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </section>
      ) : null}

      {viewed.length > 0 ? (
        <Rail title={t('home.recently_viewed')}>
          {viewed.map((product) => <ProductCard key={product.id} product={product} />)}
        </Rail>
      ) : null}
    </div>
  )
}
