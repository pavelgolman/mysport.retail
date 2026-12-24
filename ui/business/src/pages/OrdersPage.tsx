import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, type Order, type Paginated } from '../api'
import { useApp } from '../AppContext'
import { t } from '../i18n'

export function OrdersPage() {
  const { storeId } = useApp()
  const [items, setItems] = useState<Order[]>([])

  useEffect(() => {
    const params = new URLSearchParams({ limit: '50' })
    if (storeId) params.set('store_id', String(storeId))
    void api<Paginated<Order>>(`/api/merchant/orders?${params}`).then((payload) => setItems(payload.data))
  }, [storeId])

  return (
    <div className="stack">
      <h2>{t('orders.title')}</h2>
      {items.length === 0 ? <p className="muted">{t('orders.empty')}</p> : (
        <div className="list">
          {items.map((order) => (
            <Link key={order.id} to={`/orders/${order.id}`} className="list-card">
              <div>
                <strong>#{order.id} · {order.name}</strong>
                <p className="muted">{t(`orders.statuses.${order.status}`)} · {order.total} {order.currency}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
