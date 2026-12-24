import { useRef, useState, type PointerEvent } from 'react'
import type { ShopProduct } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { productGallery } from '../lib/money'
import { Sheet } from '../ui/Sheet'
import { Icon } from './Icons'

/**
 * Scroll-snap track: native swipe on touch, thumbnails + arrows on desktop,
 * hover zoom where a fine pointer exists, fullscreen viewer in a dialog.
 */
export function Gallery({ product, compact = false }: { product: ShopProduct; compact?: boolean }) {
  const { t } = useI18n()
  const images = productGallery(product)
  const [index, setIndex] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null)
  const track = useRef<HTMLDivElement>(null)

  const goTo = (next: number) => {
    const clamped = (next + images.length) % images.length
    setIndex(clamped)
    const el = track.current
    if (el) el.scrollTo({ left: el.clientWidth * clamped, behavior: 'smooth' })
  }

  const onScroll = () => {
    const el = track.current
    if (!el) return
    const next = Math.round(el.scrollLeft / el.clientWidth)
    if (next !== index) setIndex(next)
  }

  const onMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || compact) return
    const rect = event.currentTarget.getBoundingClientRect()
    setZoom({ x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 })
  }

  return (
    <div className={`gallery${compact ? ' is-compact' : ''}`}>
      {!compact && images.length > 1 ? (
        <div className="gallery-thumbs" role="tablist" aria-label={product.name}>
          {images.map((url, i) => (
            <button key={url} type="button" role="tab" aria-selected={i === index} aria-label={t('product.photo', { n: i + 1, total: images.length })} className={i === index ? 'is-active' : ''} onClick={() => goTo(i)}>
              <img src={url} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      ) : null}
      <div className="gallery-main">
        <div className="gallery-track" ref={track} onScroll={onScroll}>
          {images.map((url, i) => (
            <figure
              key={url}
              className={`gallery-slide${zoom && i === index ? ' is-zoomed' : ''}`}
              onPointerMove={onMove}
              onPointerLeave={() => setZoom(null)}
              onClick={() => setFullscreen(true)}
            >
              <img
                src={url}
                alt={i === 0 ? product.name : t('product.photo', { n: i + 1, total: images.length })}
                loading={i === 0 ? 'eager' : 'lazy'}
                style={zoom && i === index ? { transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
              />
            </figure>
          ))}
        </div>
        {images.length > 1 ? (
          <>
            <button type="button" className="gallery-nav prev" onClick={() => goTo(index - 1)} aria-label={t('product.prev')}><Icon name="chevronLeft" /></button>
            <button type="button" className="gallery-nav next" onClick={() => goTo(index + 1)} aria-label={t('product.next')}><Icon name="chevronRight" /></button>
            <div className="gallery-dots" aria-hidden="true">
              {images.map((url, i) => <i key={url} className={i === index ? 'is-active' : ''} />)}
            </div>
          </>
        ) : null}
        <button type="button" className="gallery-expand icon-btn" onClick={() => setFullscreen(true)} aria-label={t('product.zoom')}>
          <Icon name="expand" size={18} />
        </button>
      </div>

      <Sheet open={fullscreen} onClose={() => setFullscreen(false)} placement="center" label={product.name} title={t('product.photo', { n: index + 1, total: images.length })} className="viewer-sheet">
        <div className="viewer">
          <img src={images[index]} alt={product.name} />
          {images.length > 1 ? (
            <>
              <button type="button" className="gallery-nav prev" onClick={() => goTo(index - 1)} aria-label={t('product.prev')}><Icon name="chevronLeft" /></button>
              <button type="button" className="gallery-nav next" onClick={() => goTo(index + 1)} aria-label={t('product.next')}><Icon name="chevronRight" /></button>
            </>
          ) : null}
        </div>
      </Sheet>
    </div>
  )
}
