import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useShop, type ShopProduct } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { productImage, secondImage } from '../lib/money'
import { productColors, productSizes, swatchColor, useVariants } from '../lib/variants'
import { useUi } from '../ui/UiContext'
import { Icon } from './Icons'
import { Price } from './Price'
import { StockStatus } from './StockStatus'
import { VariantPicker } from './VariantPicker'

function Badge({ product }: { product: ShopProduct }) {
  const { t } = useI18n()
  if (!product.in_stock) return <span className="badge badge-muted">{t('product.badge_out')}</span>
  if (product.left > 0 && product.left <= 3) return <span className="badge badge-accent">{t('product.badge_low')}</span>
  return null
}

export function ProductCard({ product, priority = false }: { product: ShopProduct; priority?: boolean }) {
  const { t } = useI18n()
  const { wishlist, compare } = useShop()
  const { add, wish, compareToggle, setQuickView, pendingAdd } = useUi()
  const [choosing, setChoosing] = useState(false)
  const variants = useVariants(product)
  const wished = wishlist.some((item) => item.id === product.id)
  const compared = compare.some((item) => item.id === product.id)
  const hover = secondImage(product)
  const colors = productColors(product)
  const sizes = productSizes(product)
  const href = `/products/${product.id}`
  const busy = pendingAdd === product.id
  const selectedAvailable = Boolean(variants.stock && variants.stock.left > 0)

  const onQuickAdd = () => {
    if (variants.hasChoice && !choosing) {
      setChoosing(true)
      return
    }
    void add(product, 1, variants.stock?.id ?? product.default_stock_id).then((ok) => { if (ok) setChoosing(false) })
  }

  return (
    <article className="card">
      <div className="card-media">
        <Link to={href} viewTransition tabIndex={-1} aria-hidden="true" className="card-img">
          <img src={productImage(product)} alt="" loading={priority ? 'eager' : 'lazy'} decoding="async" />
          {hover ? <img className="card-img-hover" src={hover} alt="" loading="lazy" decoding="async" /> : null}
        </Link>
        <div className="card-badges"><Badge product={product} /></div>
        <div className="card-tools">
          <button type="button" className={`tool${wished ? ' is-on' : ''}`} aria-pressed={wished} aria-label={wished ? t('product.wishlist_remove') : t('product.wishlist_add')} onClick={() => void wish(product)}>
            <Icon name="heart" size={18} />
          </button>
          <button type="button" className={`tool${compared ? ' is-on' : ''}`} aria-pressed={compared} aria-label={compared ? t('product.compare_remove') : t('product.compare_add')} onClick={() => void compareToggle(product)}>
            <Icon name="compare" size={18} />
          </button>
          <button type="button" className="tool only-hover" aria-label={t('product.quick_view')} onClick={() => setQuickView(product)}>
            <Icon name="eye" size={18} />
          </button>
        </div>
        {choosing ? (
          <div className="card-chooser">
            <VariantPicker variants={variants} compact />
            <div className="card-chooser-actions">
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => setChoosing(false)}>{t('close')}</button>
              <button type="button" className="btn btn-sm" disabled={!selectedAvailable || busy} onClick={onQuickAdd}>
                {selectedAvailable ? t('product.add_short') : t('product.unavailable')}
              </button>
            </div>
          </div>
        ) : product.in_stock ? (
          <button type="button" className="card-quick-add" onClick={onQuickAdd} disabled={busy} aria-label={`${t('product.add_to_cart')}: ${product.name}`}>
            <Icon name="plus" size={18} />
            <span>{variants.hasChoice ? t('product.choose_variant') : t('product.add_short')}</span>
          </button>
        ) : null}
      </div>
      <div className="card-body">
        {product.categories[0] ? <span className="card-cat">{product.categories[0].name}</span> : null}
        <h3 className="card-title"><Link to={href} viewTransition>{product.name}</Link></h3>
        <div className="card-meta">
          <Price product={product} />
          {colors.length > 1 ? (
            <span className="card-swatches" aria-label={`${t('product.color')}: ${colors.join(', ')}`}>
              {colors.slice(0, 4).map((color) => {
                const swatch = swatchColor(color)
                return swatch ? <i key={color} style={{ background: swatch }} /> : null
              })}
              <small>{colors.length}</small>
            </span>
          ) : sizes.length > 1 ? <small className="muted">{sizes.slice(0, 4).join(' · ')}{sizes.length > 4 ? ' …' : ''}</small> : null}
        </div>
        <div className="card-list-extra">
          <StockStatus left={product.left} inStock={product.in_stock} />
          {product.description ? <p className="muted clamp-2">{product.description}</p> : null}
        </div>
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="card is-skeleton" aria-hidden="true">
      <div className="card-media skeleton" />
      <div className="card-body">
        <span className="skeleton skeleton-line" style={{ width: '40%' }} />
        <span className="skeleton skeleton-line" style={{ width: '85%' }} />
        <span className="skeleton skeleton-line" style={{ width: '30%' }} />
      </div>
    </div>
  )
}
