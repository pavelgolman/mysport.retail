import { useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import type { ShopProduct } from '@mysport/store-core'
import { api } from '@mysport/store-core'
import { useApp } from '../AppContext'
import { useUi } from '../UiContext'
import { Empty, LoadError, TopBar } from '../components/Blocks'
import { ContactLinks } from '../components/ContactLinks'
import { Icon } from '../components/Icons'
import { OrderProgress } from '../components/OrderProgress'
import { Photo } from '../components/Photo'
import { useMoney } from '../components/Price'
import { useI18n } from '../i18n/I18nContext'
import { formatDate } from '../lib/date'
import { useQuery } from '../lib/query'
import { useGo } from '../lib/transition'
import { variantLabel } from '../lib/variants'
import { deliverySummary } from '@mysport/store-core'
import type { Order } from '../types'

export function OrderPage() {
  const { id } = useParams()
  const { t } = useI18n()
  const { go } = useGo()
  const money = useMoney()
  const { state } = useLocation()
  const { addToCart } = useApp()
  const { toast, fail } = useUi()
  const [busy, setBusy] = useState(false)
  const { data: order, error, reload } = useQuery<Order>(`/api/shop/orders/${id}`, true)

  if (error) {
    return (
      <div className="screen">
        <TopBar title={t('orders.one', { id: id ?? '' })} />
        {/not found|no query results/i.test(error) ? <Empty icon="box" title={t('not_found')} action={{ label: t('orders.title'), run: () => go('/orders', { replace: true }) }} /> : <LoadError onRetry={reload} />}
      </div>
    )
  }
  if (!order) return <div className="screen"><TopBar title={t('orders.one', { id: id ?? '' })} /><div className="line-product skeleton"><span className="thumb" /><span><i /><i className="short" /></span></div></div>

  const repeat = async () => {
    if (busy) return
    setBusy(true)
    let added = 0
    let missed = 0
    let failure: unknown = null
    for (const item of order.items) {
      try {
        const product = await api<ShopProduct>(`/api/shop/products/${item.product_id}`, { auth: false })
        const stock = product.stocks.find((variant) => variant.id === item.product_stock_id)
        const quantity = Math.min(item.quantity, stock ? stock.left : product.left)
        if (quantity > 0) {
          await addToCart(product, quantity, stock?.id)
          added += 1
        }
        if (quantity < item.quantity) missed += 1
      } catch (err) {
        failure = err
        missed += 1
      }
    }
    setBusy(false)
    if (added > 0) toast({ text: t(missed > 0 ? 'orders.repeated_partly' : 'orders.repeated'), action: { label: t('product.open_cart'), run: () => go('/cart', { kind: 'tab' }) } })
    else if (failure) fail(failure)
    else toast({ text: t('orders.repeat_failed'), tone: 'error' })
  }

  return (
    <div className="screen order">
      <TopBar title={t('orders.one', { id: order.id })} />
      {state?.placed ? (
        <section className="placed">
          <span className="placed-mark"><Icon name="check" size={36} /></span>
          <h2>{t('orders.placed')}</h2>
          <p>{order.phone ? t('orders.placed_lead', { phone: order.phone }) : t('orders.placed_lead_short')}</p>
        </section>
      ) : null}
      <section className="order-status">
        <OrderProgress status={order.status} />
        <p>{t(`orders.status_hint.${order.status}`)}</p>
      </section>

      <section className="section">
        <div className="section-head"><h2>{t('orders.items')}</h2><span className="count">{formatDate(order.created_at)}</span></div>
        <ul className="results">
          {order.items.map((item) => (
            <li key={item.id}>
              <button type="button" className="line-product" onClick={(event) => go(`/products/${item.product_id}`, { source: event.currentTarget.querySelector<HTMLElement>('.thumb') })}>
                <span className="thumb" data-photo={item.product_id}><Photo src={item.image?.url} /></span>
                <span>
                  <span className="card-name">{item.name}</span>
                  <span className="muted">{[variantLabel(item), `${item.quantity} × ${money(item.price)}`].filter(Boolean).join(' · ')}</span>
                </span>
                <strong className="price">{money(item.total)}</strong>
              </button>
            </li>
          ))}
        </ul>
        <dl className="totals">
          <div><dt>{t('cart.delivery')}</dt><dd>{order.delivery?.delivery_method ? `${t(`checkout.${order.delivery.delivery_method === 'pickup' ? 'pickup_method' : order.delivery.delivery_method}`)}${deliverySummary(order.delivery.delivery_method, order.delivery.delivery_city, order.delivery.delivery_point, order.delivery.delivery_address) ? ` · ${deliverySummary(order.delivery.delivery_method, order.delivery.delivery_city, order.delivery.delivery_point, order.delivery.delivery_address)}` : ''}` : t('cart.delivery_value')}</dd></div>
          <div className="sum"><dt>{t('cart.total')}</dt><dd className="price">{money(order.total)}</dd></div>
        </dl>
      </section>

      {state?.placed
        ? <button type="button" className="btn primary wide" onClick={() => go('/shop', { kind: 'tab' })}>{t('cart.continue')}</button>
        : <button type="button" className="btn wide" aria-busy={busy} onClick={() => void repeat()}><Icon name="repeat" size={20} />{t('orders.repeat')}</button>}

      <section className="section">
        <div className="section-head"><h2>{t('orders.question')}</h2></div>
        <ContactLinks />
      </section>
    </div>
  )
}
