import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, type Customer, type Paginated } from '../api'
import { t } from '../i18n'

export function CustomersPage() {
  const [items, setItems] = useState<Customer[]>([])

  useEffect(() => {
    void api<Paginated<Customer>>('/api/merchant/customers?limit=50').then((payload) => setItems(payload.data))
  }, [])

  return (
    <div className="stack">
      <h2>{t('customers.title')}</h2>
      {items.length === 0 ? <p className="muted">{t('customers.empty')}</p> : (
        <div className="list">
          {items.map((customer) => (
            <Link key={customer.id} to={`/customers/${customer.id}`} className="list-card">
              <div>
                <strong>{customer.name || customer.email || `#${customer.id}`}</strong>
                <p className="muted">{customer.phone || customer.email || customer.telegram_username || '—'}</p>
              </div>
              <span className="muted">{customer.orders_count ?? 0}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
