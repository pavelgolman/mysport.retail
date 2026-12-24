import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useShop, type CartItem } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { formatMoney, productImage } from '../lib/money'
import { stockLabel } from '../lib/variants'
import { useUi } from '../ui/UiContext'
import { Icon } from './Icons'
import { Price } from './Price'
import { QtyStepper } from './QtyStepper'

function Line({ item, compact }: { item: CartItem; compact: boolean }) {
  const { t } = useI18n()
  const { bootstrap, updateCartItem, removeCartItem, addToCart } = useShop()
  const { notify } = useUi()
  // Optimistic quantity: the stepper reacts immediately, the server reconciles.
  const [optimistic, setOptimistic] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const quantity = optimistic ?? item.quantity
  const max = item.stock?.left ?? item.product.left
  const href = `/products/${item.product.id}`

  const change = async (next: number) => {
    setOptimistic(next)
    try {
      await updateCartItem(item.id, next)
    } catch (error) {
      notify(error instanceof Error && error.message !== 'Request failed' ? error.message : t('toast.error'), { tone: 'error' })
    } finally {
      setOptimistic(null)
    }
  }

  const remove = async () => {
    setBusy(true)
    try {
      await removeCartItem(item.id)
      notify(t('cart.removed', { name: item.product.name }), {
        action: { label: t('cart.undo'), run: () => void addToCart(item.product, item.quantity, item.stock?.id ?? null) },
      })
    } catch {
      setBusy(false)
      notify(t('toast.error'), { tone: 'error' })
    }
  }

  return (
    <li className={`line${busy ? ' is-busy' : ''}${compact ? ' is-compact' : ''}`}>
      <Link to={href} className="line-img"><img src={productImage(item.product)} alt="" loading="lazy" /></Link>
      <div className="line-info">
        <Link to={href} className="line-name">{item.product.name}</Link>
        {item.stock && (item.stock.color || item.stock.size) ? <span className="muted">{stockLabel(item.stock)}</span> : null}
        {!compact ? <span className="muted">{t('cart.each', { price: formatMoney(item.price, bootstrap?.currency_label) })}</span> : null}
        <div className="line-controls">
          <QtyStepper size="sm" value={quantity} max={max} onChange={(next) => void change(next)} />
          <button type="button" className="link-btn muted" onClick={() => void remove()}>
            <Icon name="trash" size={16} /><span className={compact ? 'sr-only' : ''}>{t('cart.remove')}</span>
          </button>
        </div>
        {quantity >= max ? <small className="stock stock-low">{t('cart.max_reached')}</small> : null}
      </div>
      <Price className="line-total" value={optimistic ? Number(item.price) * optimistic : item.total} />
    </li>
  )
}

export function CartLines({ compact = false }: { compact?: boolean }) {
  const { cart } = useShop()
  return (
    <ul className="lines">
      {cart?.items.map((item) => <Line key={item.id} item={item} compact={compact} />)}
    </ul>
  )
}
