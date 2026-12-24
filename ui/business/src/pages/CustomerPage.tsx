import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, type Customer } from '../api'
import { t } from '../i18n'

export function CustomerPage() {
  const { id } = useParams()
  const [customer, setCustomer] = useState<Customer | null>(null)

  useEffect(() => {
    if (!id) return
    void api<Customer>(`/api/merchant/customers/${id}`).then(setCustomer)
  }, [id])

  if (!customer) return <p className="muted">{t('loading')}</p>

  return (
    <div className="stack">
      <h2>{customer.name || `#${customer.id}`}</h2>
      <dl className="info-list">
        <div><dt>Email</dt><dd>{customer.email || '—'}</dd></div>
        <div><dt>{t('orders.phone')}</dt><dd>{customer.phone || '—'}</dd></div>
        <div><dt>Telegram</dt><dd>{customer.telegram_username ? `@${customer.telegram_username}` : customer.telegram_id || '—'}</dd></div>
      </dl>
      <h3>{t('customers.orders')}</h3>
      <div className="list">
        {(customer.orders ?? []).map((order) => (
          <Link key={order.id} to={`/orders/${order.id}`} className="list-card">
            <div>
              <strong>#{order.id}</strong>
              <p className="muted">{t(`orders.statuses.${order.status}`)} · {order.total} {order.currency}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
