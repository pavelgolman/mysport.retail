import { Link } from 'react-router-dom'
import { useApp } from '../AppContext'
import { t } from '../i18n'

export function HomePage() {
  const { dashboard, stores, storeId, setStoreId } = useApp()

  return (
    <div className="stack">
      {stores.length > 1 ? (
        <label className="store-select">
          {t('home.store')}
          <select value={storeId ?? ''} onChange={(e) => setStoreId(Number(e.target.value))}>
            {stores.map((store) => (
              <option key={store.id} value={store.id}>{store.name}</option>
            ))}
          </select>
        </label>
      ) : null}
      <section className="stat-grid">
        <Link to="/products" className="stat-card"><span>{t('home.products')}</span><strong>{dashboard?.products_count ?? 0}</strong></Link>
        <Link to="/orders" className="stat-card"><span>{t('home.orders')}</span><strong>{dashboard?.orders_count ?? 0}</strong></Link>
        <Link to="/orders" className="stat-card"><span>{t('home.new_orders')}</span><strong>{dashboard?.orders_new_count ?? 0}</strong></Link>
        <Link to="/customers" className="stat-card"><span>{t('home.customers')}</span><strong>{dashboard?.customers_count ?? 0}</strong></Link>
      </section>
      <section className="hero-card">
        <p className="eyebrow">{t('home.revenue')}</p>
        <h2>{dashboard?.revenue_total ?? '0.00'}</h2>
      </section>
    </div>
  )
}
