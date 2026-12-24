import { useRef, useState, type MouseEvent } from 'react'
import { useHref } from 'react-router-dom'
import type { ShopProduct } from '@mysport/store-core'
import { useApp } from '../AppContext'
import { useUi } from '../UiContext'
import { useI18n } from '../i18n/I18nContext'
import { productPhotos } from '../lib/money'
import { seedQuery } from '../lib/query'
import { useGo } from '../lib/transition'
import { productColors } from '../lib/variants'
import { Icon } from './Icons'
import { Photo } from './Photo'
import { ProductPrice } from './Price'

type ProductCardProps = {
  product: ShopProduct
  /** Several photos can be swiped. Off in horizontal rails, where the same gesture scrolls the rail. */
  swipe?: boolean
  compact?: boolean
  eager?: boolean
}

export function ProductCard({ product, swipe = false, compact = false, eager = false }: ProductCardProps) {
  const { t, tn } = useI18n()
  const { go } = useGo()
  const { wishlist } = useApp()
  const { quickAdd, toggleWish, openMenu } = useUi()
  const photoRef = useRef<HTMLDivElement>(null)
  const press = useRef({ timer: 0, fired: false, x: 0, y: 0 })
  const [slide, setSlide] = useState(0)
  const href = useHref(`/products/${product.id}`)
  const wished = wishlist.some((item) => item.id === product.id)
  const all = productPhotos(product)
  const photos = swipe && !compact ? all.slice(0, 5) : all.slice(0, 1)
  const colors = productColors(product).length
  const note = !product.in_stock ? t('product.out_of_stock') : product.left <= 3 ? t('product.low_stock', { count: product.left }) : colors > 1 ? tn('colors', colors) : ''

  const open = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey) return
    event.preventDefault()
    if (press.current.fired) {
      press.current.fired = false
      return
    }
    seedQuery(`/api/shop/products/${product.id}`, product)
    go(`/products/${product.id}`, { source: photoRef.current })
  }

  const release = () => window.clearTimeout(press.current.timer)

  return (
    <article
      className={`card ${product.in_stock ? '' : 'sold-out'} ${compact ? 'compact' : ''}`}
      onContextMenu={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        if ((event.target as HTMLElement).closest('button')) return
        release()
        press.current = {
          fired: false,
          x: event.clientX,
          y: event.clientY,
          timer: window.setTimeout(() => {
            press.current.fired = true
            openMenu(product)
          }, 480),
        }
      }}
      onPointerMove={(event) => {
        if (Math.hypot(event.clientX - press.current.x, event.clientY - press.current.y) > 8) release()
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
    >
      <div className="card-photo" ref={photoRef} data-photo={product.id}>
        <a
          href={href}
          onClick={open}
          tabIndex={-1}
          aria-hidden="true"
          className="card-slides"
          onScroll={(event) => setSlide(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
        >
          {photos.length > 0
            ? photos.map((photo, index) => <Photo key={photo.id} src={photo.url} eager={eager && index === 0} />)
            : <Photo src={null} />}
        </a>
        {photos.length > 1 ? <span className="dots">{photos.map((photo, index) => <i key={photo.id} className={index === slide ? 'on' : ''} />)}</span> : null}
        {compact ? null : (
          <button type="button" className={`card-wish ${wished ? 'on' : ''}`} aria-pressed={wished} aria-label={t(wished ? 'product.from_wishlist' : 'product.to_wishlist')} onClick={() => toggleWish(product)}>
            <Icon name="heart" filled={wished} size={20} />
          </button>
        )}
        {compact || !product.in_stock ? null : (
          <button type="button" className="card-add" aria-label={`${t('product.add')}: ${product.name}`} onClick={() => quickAdd(product)}>
            <Icon name="plus" size={20} />
          </button>
        )}
      </div>
      <a href={href} onClick={open} className="card-text">
        <ProductPrice product={product} />
        <span className="card-name">{product.name}</span>
        {compact || !note ? null : <span className={`card-note ${product.in_stock && product.left <= 3 ? 'low' : ''}`}>{note}</span>}
      </a>
    </article>
  )
}
