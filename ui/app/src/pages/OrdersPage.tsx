import { useEffect } from 'react'
import { Empty, LoadError, TopBar } from '../components/Blocks'
import { Photo } from '../components/Photo'
import { useMoney } from '../components/Price'
import { useI18n } from '../i18n/I18nContext'
import { formatDate } from '../lib/date'
import { seedQuery, useQuery } from '../lib/query'
import { useGo } from '../lib/transition'
import { syncOrders } from '../lib/updates'
import type { OrderListResponse } from '../types'

export function OrdersPage() {
  const { t } = useI18n()
  const { go } = useGo()
  const money = useMoney()
  const { data, error, reload } = useQuery<OrderListResponse>('/api/shop/orders?limit=100', true)

  useEffect(() => {
    if (data) syncOrders(data.data)
  }, [data])

  return (
    <div className="screen">
      <TopBar title={t('orders.title')} />
      {error ? <LoadError onRetry={reload} /> : null}
      {data?.data.length === 0 ? <Empty icon="box" title={t('orders.empty')} hint={t('orders.empty_hint')} action={{ label: t('cart.continue'), run: () => go('/shop', { kind: 'tab' }) }} /> : null}
      <ul className="order-list">
        {data?.data.map((order) => (
          <li key={order.id}>
            <button type="button" onClick={() => { seedQuery(`/api/shop/orders/${order.id}`, order); go(`/orders/${order.id}`) }}>
              <span className="order-list-head"><strong>{t('orders.one', { id: order.id })}</strong><span className={`status ${order.status}`}>{t(`orders.status.${order.status}`)}</span></span>
              <span className="order-photos">
                {order.items.slice(0, 5).map((item) => <span key={item.id} className="thumb"><Photo src={item.image?.url} alt={item.name} /></span>)}
                {order.items.length > 5 ? <span className="thumb more">+{order.items.length - 5}</span> : null}
              </span>
              <span className="order-list-foot"><span>{formatDate(order.created_at)}</span><strong className="price">{money(order.total)}</strong></span>
            </button>
          </li>
        ))}
      </ul>
      {!data && !error ? [1, 2, 3].map((key) => <div key={key} className="line-product skeleton"><span className="thumb" /><span><i /><i className="short" /></span></div>) : null}
    </div>
  )
}
