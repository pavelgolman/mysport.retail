import { useEffect, useMemo } from 'react'
import type { ShopHomeResponse, ShopProduct } from '@mysport/store-core'
import { useApp } from '../AppContext'
import { CardSkeletons, QueryRail, Rail, Section } from '../components/Blocks'
import { Icon } from '../components/Icons'
import { Photo } from '../components/Photo'
import { ProductCard } from '../components/ProductCard'
import { ViewedRail } from '../components/ViewedRail'
import { useI18n } from '../i18n/I18nContext'
import { rootCategories } from '../lib/categories'
import { useViewed } from '../lib/history'
import { useQuery } from '../lib/query'
import { useGo } from '../lib/transition'
import { syncOrders } from '../lib/updates'
import type { OrderListResponse } from '../types'

export function HomePage() {
  const { t } = useI18n()
  const { go } = useGo()
  const { categories, bootstrap } = useApp()
  const viewed = useViewed()
  const home = useQuery<ShopHomeResponse>('/api/shop/home')
  const orders = useQuery<OrderListResponse>('/api/shop/orders', true)
  const roots = useMemo(() => rootCategories(categories), [categories])
  const activeOrder = orders.data?.data.find((order) => order.status === 'new' || order.status === 'processing')
  const interest = viewed.find((item) => item.category_id !== null)
  const fresh = home.data?.blocks.app_new
  const popular = home.data?.blocks.app_popular
  // Editorial strip needs pictures: products without a photo stay in the grid below.
  const lead = fresh?.filter((product) => product.main_image ?? product.photos[0]).slice(0, 6)
  const leadIds = new Set(lead?.map((product) => product.id))
  const rest = fresh?.filter((product) => !leadIds.has(product.id)).slice(0, 8)

  useEffect(() => {
    if (orders.data) syncOrders(orders.data.data)
  }, [orders.data])

  const boughtIds = [...new Set(orders.data?.data.filter((order) => order.status !== 'cancelled').flatMap((order) => order.items.map((item) => item.product_id)))].slice(0, 6)

  return (
    <div className="screen home">
      <header className="home-head">
        {bootstrap?.merchant.logo ? <img src={bootstrap.merchant.logo.url} alt="" /> : null}
        <h1>{bootstrap?.store.name}</h1>
      </header>
      <button type="button" className="search-entry" onClick={() => go('/search')}>
        <Icon name="search" size={20} />{t('search.placeholder')}
      </button>

      {activeOrder ? (
        <button type="button" className="order-strip" onClick={() => go(`/orders/${activeOrder.id}`)}>
          <Icon name="box" />
          <span><strong>{t(`orders.status.${activeOrder.status}`)}</strong>{t('home.order', { id: activeOrder.id })}</span>
          <Icon name="chevron" size={18} />
        </button>
      ) : null}

      {lead?.length === 0 ? null : (
        <Section title={t('home.new')}>
          <div className="rail lead">
            {lead ? lead.map((product, index) => <ProductCard key={product.id} product={product} eager={index < 2} />) : <CardSkeletons count={2} />}
          </div>
        </Section>
      )}

      {roots.length > 0 ? (
        <Section title={t('home.categories')} action={{ label: t('home.all'), run: () => go('/shop', { kind: 'tab', state: { categories: true } }) }}>
          <div className="mosaic">
            {roots.slice(0, 5).map((category) => (
              <button key={category.id} type="button" className={category.main_image ? '' : 'plain'} onClick={() => go(`/shop?category_id=${category.id}`, { kind: 'tab' })}>
                {category.main_image ? <Photo src={category.main_image.url} /> : null}
                <span>{category.name}</span>
              </button>
            ))}
          </div>
        </Section>
      ) : null}

      <ViewedRail />

      {interest ? (
        <QueryRail
          title={t('home.for_you', { name: interest.name })}
          query={`category_id=${interest.category_id}&in_stock=1&sort=popular&limit=10`}
          exclude={viewed.map((item) => item.id)}
        />
      ) : null}

      {boughtIds.length > 0 ? <BuyAgain ids={boughtIds} /> : null}

      {popular && popular.length > 0 ? (
        <Section
          title={t('home.popular')}
          action={{ label: t('home.all'), run: () => go('/shop?sort=popular', { kind: 'tab' }) }}
        >
          <Rail products={popular} />
        </Section>
      ) : home.loading ? (
        <Section title={t('home.popular')}><Rail products={undefined} /></Section>
      ) : null}

      {rest && rest.length > 0 ? (
        <section className="section">
          <div className="grid">{rest.map((product) => <ProductCard key={product.id} product={product} swipe />)}</div>
        </section>
      ) : null}
      <button type="button" className="btn wide" onClick={() => go('/shop', { kind: 'tab' })}>{t('home.whole_catalog')}</button>
    </div>
  )
}

function BuyAgain({ ids }: { ids: number[] }) {
  const { t } = useI18n()
  const [a, b, c, d, e, f] = [0, 1, 2, 3, 4, 5].map((index) => ids[index])
  // The number of hooks is fixed: missing ids simply do not load anything.
  const found = [useProduct(a), useProduct(b), useProduct(c), useProduct(d), useProduct(e), useProduct(f)]
    .filter((product): product is ShopProduct => Boolean(product?.in_stock))
  return found.length > 0 ? <Section title={t('home.again')}><Rail products={found} /></Section> : null
}

function useProduct(id: number | undefined) {
  return useQuery<ShopProduct>(id === undefined ? null : `/api/shop/products/${id}`).data
}
