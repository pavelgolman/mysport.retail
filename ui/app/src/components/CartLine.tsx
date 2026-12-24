import { useRef, useState, type PointerEvent } from 'react'
import type { CartItem } from '@mysport/store-core'
import { useApp } from '../AppContext'
import { useUi } from '../UiContext'
import { useI18n } from '../i18n/I18nContext'
import { productPhotos } from '../lib/money'
import { useGo } from '../lib/transition'
import { needsChoice, variantLabel } from '../lib/variants'
import { haptic } from '../telegram'
import { Icon } from './Icons'
import { Photo } from './Photo'
import { useMoney } from './Price'
import { Stepper } from './Stepper'
import { VariantSheet } from './VariantSheet'

const REMOVE_AT = 96

/** Swipe left removes the line. The trash icon at quantity 1 does the same without a gesture. */
export function CartLine({ item }: { item: CartItem }) {
  const { t } = useI18n()
  const { go } = useGo()
  const money = useMoney()
  const { updateCartItem, removeCartItem, changeCartVariant, addToCart } = useApp()
  const { toast, fail } = useUi()
  const row = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; dx: number; active: boolean } | null>(null)
  const [editing, setEditing] = useState(false)
  const left = item.stock?.left ?? item.product.left
  const label = variantLabel(item.stock)

  const remove = () => {
    toast({
      text: t('cart.removed'),
      action: { label: t('undo'), run: () => void addToCart(item.product, item.quantity, item.stock?.id).catch(fail) },
    })
    removeCartItem(item.id).catch(fail)
  }

  const move = (event: PointerEvent) => {
    const state = drag.current
    if (!state || !row.current) return
    const dx = event.clientX - state.x
    if (!state.active) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(event.clientY - state.y)) return
      state.active = true
      event.currentTarget.setPointerCapture(event.pointerId)
      row.current.style.transition = 'none'
    }
    const next = Math.min(0, dx)
    if (state.dx > -REMOVE_AT && next <= -REMOVE_AT) haptic()
    state.dx = next
    row.current.style.translate = `${next}px 0`
  }

  const drop = (event: PointerEvent) => {
    const state = drag.current
    drag.current = null
    if (!state?.active || !row.current) return
    row.current.style.transition = ''
    row.current.style.translate = ''
    if (event.type !== 'pointercancel' && state.dx <= -REMOVE_AT) remove()
  }

  return (
    <li className="cart-line">
      <span className="cart-remove" aria-hidden="true"><Icon name="trash" />{t('cart.remove')}</span>
      <div
        ref={row}
        className="cart-row"
        onPointerDown={(event) => {
          if (event.pointerType === 'mouse' && event.button !== 0) return
          drag.current = { x: event.clientX, y: event.clientY, dx: 0, active: false }
        }}
        onPointerMove={move}
        onPointerUp={drop}
        onPointerCancel={drop}
      >
        <button type="button" className="thumb" data-photo={item.product.id} onClick={(event) => go(`/products/${item.product.id}`, { source: event.currentTarget })} aria-label={item.product.name}>
          <Photo src={productPhotos(item.product)[0]?.url} />
        </button>
        <div>
          <p className="card-name">{item.product.name}</p>
          {needsChoice(item.product) || label ? (
            <button type="button" className="variant" disabled={!needsChoice(item.product)} onClick={() => setEditing(true)} aria-label={`${t('cart.change')}: ${label}`}>
              {label || t('product.choose')}{needsChoice(item.product) ? <Icon name="down" size={14} /> : null}
            </button>
          ) : null}
          {left < item.quantity ? <p className="stock out">{left > 0 ? t('cart.short', { count: left }) : t('cart.gone')}</p> : null}
          <div className="cart-row-foot">
            <Stepper value={item.quantity} max={left} onChange={(quantity) => updateCartItem(item.id, quantity, fail)} onRemove={remove} />
            <strong className="price">{money(item.total)}</strong>
          </div>
        </div>
      </div>
      <VariantSheet
        product={item.product}
        open={editing}
        onClose={() => setEditing(false)}
        initial={item.stock?.id ?? null}
        submitLabel={t('done')}
        onSubmit={(stockId) => {
          if (stockId !== item.stock?.id) changeCartVariant(item, stockId).catch(fail)
        }}
      />
    </li>
  )
}
