import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api, useShop, type ProductListResponse, type ShopProduct } from '@mysport/store-core'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { EmptyState } from '../components/EmptyState'
import { Gallery } from '../components/Gallery'
import { Icon } from '../components/Icons'
import { Price } from '../components/Price'
import { ProductCard } from '../components/ProductCard'
import { PurchasePanel } from '../components/PurchasePanel'
import { Rail } from '../components/Rail'
import { useI18n } from '../i18n/I18nContext'
import { categoryAncestorIds } from '../lib/categories'
import { formatMoney } from '../lib/money'
import { rememberProduct, useRecentlyViewed } from '../lib/recent'
import { stockLabel } from '../lib/variants'
import { useUi } from '../ui/UiContext'

export function ProductPage() {
  const { id } = useParams()
  const { t } = useI18n()
  const { categories, bootstrap } = useShop()
  const { add, pendingAdd } = useUi()
  const [state, setState] = useState<{ id: string; product: ShopProduct | null } | null>(null)
  const [relatedState, setRelated] = useState<{ id: number; items: ShopProduct[] } | null>(null)
  const [panelVisible, setPanelVisible] = useState(true)
  const panelRef = useRef<HTMLDivElement>(null)
  const viewed = useRecentlyViewed(Number(id))

  useEffect(() => {
    if (!id) return
    let cancelled = false
    api<ShopProduct>(`/api/shop/products/${id}`, { auth: false })
      .then((product) => {
        if (cancelled) return
        setState({ id, product })
        rememberProduct(product)
        const categoryId = product.categories[0]?.id
        return api<ProductListResponse>(`/api/shop/products?${categoryId ? `category_id=${categoryId}&` : ''}limit=12`, { auth: false })
          .then((payload) => { if (!cancelled) setRelated({ id: product.id, items: payload.data.filter((item) => item.id !== product.id) }) })
      })
      .catch(() => { if (!cancelled) setState({ id, product: null }) })
    return () => { cancelled = true }
  }, [id])

  // Mobile sticky buy bar appears once the purchase panel scrolls out of view.
  useEffect(() => {
    const el = panelRef.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setPanelVisible(entry.isIntersecting), { rootMargin: '0px 0px -40px 0px' })
    observer.observe(el)
    return () => observer.disconnect()
  }, [state])

  if (!state || state.id !== id) return <ProductSkeleton />
  const product = state.product
  if (!product) {
    return <div className="container page-pad"><EmptyState icon="search" title={t('not_found')} text={t('not_found_text')} /></div>
  }

  const related = relatedState?.id === product.id ? relatedState.items : []
  const category = product.categories[0]
  const trail = category ? categoryAncestorIds(categories, category.id).map((cid) => categories.find((c) => c.id === cid)).filter((c) => c !== undefined) : []
  const singleStock = product.stocks.length <= 1

  return (
    <>
      <div className="container pdp">
        <Breadcrumbs items={[
          { label: t('shop.title'), to: '/shop' },
          ...trail.map((c) => ({ label: c.name, to: `/shop?category_id=${c.id}` })),
          { label: product.name },
        ]} />
        <div className="pdp-grid">
          <div className="pdp-media"><Gallery product={product} /></div>
          <div className="pdp-info">
            <div className="pdp-sticky">
              {category ? <p className="eyebrow">{category.name}</p> : null}
              <h1 className="h-page">{product.name}</h1>
              <div ref={panelRef}><PurchasePanel key={product.id} product={product} /></div>
              <ul className="assurances">
                <li><Icon name="truck" /><div><strong>{t('product.delivery_title')}</strong><span>{t('product.delivery_text')}</span></div></li>
                <li><Icon name="rotate" /><div><strong>{t('product.returns_title')}</strong><span>{t('product.returns_text')}</span></div></li>
                <li><Icon name="shield" /><div><strong>{t('product.secure_title')}</strong><span>{t('product.secure_text')}</span></div></li>
              </ul>
              <div className="accordion">
                <details open>
                  <summary>{t('product.description')}<Icon name="chevronDown" size={18} /></summary>
                  <div className="prose">{product.description ? product.description.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>) : <p className="muted">{t('product.no_description')}</p>}</div>
                </details>
                <details>
                  <summary>{t('product.specs')}<Icon name="chevronDown" size={18} /></summary>
                  <dl className="specs">
                    <div><dt>{t('product.sku')}</dt><dd>{product.id}</dd></div>
                    {category ? <div><dt>{t('product.category')}</dt><dd>{product.categories.map((c) => c.name).join(', ')}</dd></div> : null}
                    <div><dt>{t('product.left')}</dt><dd>{product.left}</dd></div>
                  </dl>
                </details>
                {product.stocks.length > 1 ? (
                  <details>
                    <summary>{t('product.variants_table')}<Icon name="chevronDown" size={18} /></summary>
                    <table className="table">
                      <thead><tr><th>{t('product.variant')}</th><th>{t('product.price')}</th><th>{t('product.left')}</th></tr></thead>
                      <tbody>
                        {product.stocks.map((stock) => (
                          <tr key={stock.id} className={stock.left > 0 ? '' : 'is-muted'}>
                            <td>{stockLabel(stock)}</td>
                            <td>{formatMoney(stock.price, bootstrap?.currency_label)}</td>
                            <td>{stock.left}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </details>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <Rail title={t('product.related')} link={category ? `/shop?category_id=${category.id}` : '/shop'}>
          {related.map((item) => <ProductCard key={item.id} product={item} />)}
        </Rail>
      ) : null}
      {viewed.length > 0 ? (
        <Rail title={t('home.recently_viewed')}>
          {viewed.map((item) => <ProductCard key={item.id} product={item} />)}
        </Rail>
      ) : null}

      <div className={`buy-bar${panelVisible ? '' : ' is-visible'}`} aria-hidden={panelVisible}>
        <div className="buy-bar-info">
          <strong className="clamp-1">{product.name}</strong>
          <Price product={product} />
        </div>
        {product.in_stock ? (
          singleStock ? (
            <button type="button" className="btn" tabIndex={panelVisible ? -1 : 0} disabled={pendingAdd === product.id} onClick={() => void add(product, 1, product.default_stock_id)}>
              <Icon name="bag" size={18} />{t('product.add_short')}
            </button>
          ) : (
            <button type="button" className="btn" tabIndex={panelVisible ? -1 : 0} onClick={() => panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>
              {t('product.choose_variant')}
            </button>
          )
        ) : <span className="stock stock-out">{t('product.out_of_stock')}</span>}
      </div>
    </>
  )
}

function ProductSkeleton() {
  return (
    <div className="container pdp" aria-busy="true">
      <span className="skeleton skeleton-line" style={{ width: 220, marginBlock: 20 }} />
      <div className="pdp-grid">
        <div className="skeleton" style={{ aspectRatio: '4 / 5' }} />
        <div>
          <span className="skeleton skeleton-line" style={{ width: '30%' }} />
          <span className="skeleton skeleton-line" style={{ width: '80%', height: 36 }} />
          <span className="skeleton skeleton-line" style={{ width: '40%', height: 28 }} />
          <span className="skeleton" style={{ display: 'block', height: 56, marginTop: 24 }} />
        </div>
      </div>
    </div>
  )
}
