import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api, type Order } from '../api'
import { t } from '../i18n'

const statuses = ['new', 'processing', 'done', 'cancelled'] as const

export function OrderPage() {
  const { id } = useParams()
  const [order, setOrder] = useState<Order | null>(null)
  const [status, setStatus] = useState('new')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    void api<Order>(`/api/merchant/orders/${id}`).then((payload) => {
      setOrder(payload)
      setStatus(payload.status)
    })
  }, [id])

  if (!order) return <p className="muted">{t('loading')}</p>

  return (
    <div className="stack">
      <h2>#{order.id}</h2>
      <dl className="info-list">
        <div><dt>{t('orders.customer')}</dt><dd>{order.name}</dd></div>
        <div><dt>{t('orders.phone')}</dt><dd>{order.phone || '—'}</dd></div>
        <div><dt>Email</dt><dd>{order.email || '—'}</dd></div>
        <div><dt>{t('orders.delivery')}</dt><dd>{order.delivery?.delivery_method ? [t(`orders.methods.${order.delivery.delivery_method}`), order.delivery.delivery_city, order.delivery.delivery_point, order.delivery.delivery_address].filter(Boolean).join(' · ') : '—'}</dd></div>
        <div><dt>Total</dt><dd>{order.total} {order.currency}</dd></div>
      </dl>
      <label className="store-select">
        {t('orders.status')}
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {statuses.map((key) => <option key={key} value={key}>{t(`orders.statuses.${key}`)}</option>)}
        </select>
      </label>
      <button
        className="primary-btn"
        type="button"
        disabled={saving}
        onClick={() => {
          setSaving(true)
          void api<Order>(`/api/merchant/orders/${order.id}`, { method: 'PATCH', body: { status } })
            .then(setOrder)
            .finally(() => setSaving(false))
        }}
      >
        {t('orders.save')}
      </button>
      <h3>{t('orders.items')}</h3>
      <div className="list">
        {(order.items ?? []).map((item) => (
          <div key={item.id} className="list-card">
            <div>
              <strong>{item.name}</strong>
              <p className="muted">{item.quantity} × {item.price}</p>
            </div>
            <strong>{item.total}</strong>
          </div>
        ))}
      </div>
    </div>
  )
}
