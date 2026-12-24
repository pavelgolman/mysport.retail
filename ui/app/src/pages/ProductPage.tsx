import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import type { ShopProduct } from '@mysport/store-core'
import { useApp } from '../AppContext'
import { useUi } from '../UiContext'
import { Empty, LoadError, QueryRail, TopBar } from '../components/Blocks'
import { ContactLinks } from '../components/ContactLinks'
import { Icon } from '../components/Icons'
import { Photo } from '../components/Photo'
import { useMoney } from '../components/Price'
import { Stepper } from '../components/Stepper'
import { StockNote } from '../components/StockNote'
import { VariantPicker } from '../components/VariantPicker'
import { ViewedRail } from '../components/ViewedRail'
import { Viewer } from '../components/Viewer'
import { useI18n } from '../i18n/I18nContext'
import { rememberViewed } from '../lib/history'
import { productPhotos } from '../lib/money'
import { useQuery } from '../lib/query'
import { shareProduct } from '../lib/share'
import { useGo } from '../lib/transition'
import { variantLabel } from '../lib/variants'

export function ProductPage() {
  const { id } = useParams()
  const { t } = useI18n()
  const { go } = useGo()
  const { data: product, error, reload } = useQuery<ShopProduct>(`/api/shop/products/${id}`)

  if (error) {
    const missing = /not found|no query results/i.test(error)
    return (
      <div className="screen">
        <TopBar />
        {missing ? <Empty icon="bag" title={t('product.missing')} action={{ label: t('cart.continue'), run: () => go('/shop', { kind: 'tab' }) }} /> : <LoadError onRetry={reload} />}
      </div>
    )
  }
  if (!product) return <div className="screen product"><div className="gallery skeleton" /><div className="product-info skeleton"><i /><i className="short" /></div></div>
  return <Product key={product.id} product={product} />
}

function Product({ product }: { product: ShopProduct }) {
  const { t } = useI18n()
  const { go } = useGo()
  const money = useMoney()
  const { cart, wishlist, compare, updateCartItem, removeCartItem } = useApp()
  const { addStock, toggleWish, toggleComparison, toast, fail } = useUi()
  const track = useRef<HTMLDivElement>(null)
  const [slide, setSlide] = useState(0)
  const [viewer, setViewer] = useState(false)
  const [busy, setBusy] = useState(false)
  const [stockId, setStockId] = useState(product.default_stock_id)

  const photos = productPhotos(product)
  const stock = product.stocks.find((item) => item.id === stockId) ?? product.stocks[0]
  const left = stock?.left ?? 0
  const line = cart?.items.find((item) => item.product.id === product.id && (item.stock?.id ?? null) === (stock?.id ?? null))
  const wished = wishlist.some((item) => item.id === product.id)
  const compared = compare.some((item) => item.id === product.id)
  const category = product.categories.at(-1)

  useEffect(() => {
    rememberViewed(product)
  }, [product])

  const showSlide = (index: number, behavior: ScrollBehavior = 'smooth') => track.current?.scrollTo({ left: index * track.current.clientWidth, behavior })

  return (
    <div className="screen product">
      <TopBar>
        <span className="spacer" />
        <button type="button" className="icon-btn" onClick={() => void shareProduct(product).then((copied) => copied && toast({ text: t('link_copied') }))} aria-label={t('product.share')}><Icon name="share" /></button>
        <button type="button" className="icon-btn" aria-pressed={compared} onClick={() => toggleComparison(product)} aria-label={t(compared ? 'product.from_compare' : 'product.to_compare')}><Icon name="compare" filled={compared} /></button>
        <button type="button" className="icon-btn" onClick={() => go('/cart', { kind: 'tab' })} aria-label={t('product.open_cart')}><Icon name="bag" />{cart && cart.count > 0 ? <em key={cart.count}>{cart.count}</em> : null}</button>
      </TopBar>

      <div className="gallery" data-hero={product.id}>
        <div ref={track} className="gallery-track" onScroll={(event) => setSlide(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}>
          {photos.length > 0
            ? photos.map((photo, index) => (
              <button key={photo.id} type="button" onClick={() => setViewer(true)} aria-label={t('product.open_photo')}>
                <Photo src={photo.url} alt={`${product.name}. ${t('product.photo', { index: index + 1, count: photos.length })}`} eager={index === 0} />
              </button>
            ))
            : <Photo src={null} />}
        </div>
        <button type="button" className={`gallery-wish ${wished ? 'on' : ''}`} aria-pressed={wished} onClick={() => toggleWish(product)} aria-label={t(wished ? 'product.from_wishlist' : 'product.to_wishlist')}><Icon name="heart" filled={wished} /></button>
      </div>
      {photos.length > 1 ? (
        <div className="thumbs">
          {photos.map((photo, index) => (
            <button key={photo.id} type="button" className="thumb" aria-current={index === slide} onClick={() => showSlide(index)} aria-label={t('product.photo', { index: index + 1, count: photos.length })}><Photo src={photo.url} /></button>
          ))}
        </div>
      ) : null}

      <div className="product-info">
        {category ? <button type="button" className="link" onClick={() => go(`/shop?category_id=${category.id}`)}>{category.name}</button> : null}
        <h2>{product.name}</h2>
        <StockNote left={left} />
        <VariantPicker product={product} stockId={stock?.id ?? null} onChange={setStockId} />

        <div className="folds">
          {product.description ? (
            <details open>
              <summary>{t('product.description')}<Icon name="down" size={20} /></summary>
              {product.description.split(/\n{2,}/).map((text, index) => <p key={index}>{text}</p>)}
            </details>
          ) : null}
          {product.stocks.length > 1 ? (
            <details>
              <summary>{t('product.details')}<Icon name="down" size={20} /></summary>
              <dl className="facts">
                {product.stocks.map((item) => (
                  <div key={item.id}><dt>{variantLabel(item) || product.name}</dt><dd>{money(item.price)}<StockNote left={item.left} /></dd></div>
                ))}
              </dl>
            </details>
          ) : null}
          <details>
            <summary>{t('product.delivery')}<Icon name="down" size={20} /></summary>
            <p>{t('product.delivery_text')}</p>
            <ContactLinks />
          </details>
        </div>
      </div>

      {category ? <QueryRail title={t('product.related')} query={`category_id=${category.id}&in_stock=1&limit=12`} exclude={[product.id]} /> : null}
      <ViewedRail exclude={product.id} />

      <div className="dock">
        <div className="dock-price">
          <strong className="price" key={stock?.id}>{money(stock?.price ?? product.price)}</strong>
          <span>{variantLabel(stock) || (left > 0 ? t('product.in_stock') : '')}</span>
        </div>
        {line ? (
          <>
            <Stepper value={line.quantity} max={left} onChange={(quantity) => updateCartItem(line.id, quantity, fail)} onRemove={() => removeCartItem(line.id).catch(fail)} />
            <button type="button" className="btn primary square" onClick={() => go('/cart', { kind: 'tab' })} aria-label={t('product.open_cart')}><Icon name="bag" /></button>
          </>
        ) : (
          <button
            type="button"
            className="btn primary"
            disabled={left <= 0}
            aria-busy={busy}
            onClick={() => {
              if (busy) return
              setBusy(true)
              void addStock(product, stock?.id ?? null).finally(() => setBusy(false))
            }}
          >
            {left > 0 ? t('product.add') : t('product.out_of_stock')}
          </button>
        )}
      </div>

      {viewer && photos.length > 0 ? <Viewer photos={photos} start={slide} name={product.name} onClose={(index) => { setViewer(false); showSlide(index, 'instant') }} /> : null}
    </div>
  )
}
