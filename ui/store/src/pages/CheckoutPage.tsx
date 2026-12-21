import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import { formatMoney } from '../lib/money'
import { useShop } from '../store/ShopContext'

export function CheckoutPage() {
  const { t } = useI18n()
  const { cart, bootstrap, customer, listsReady, checkout } = useShop()
  const [name, setName] = useState(customer?.name ?? '')
  const [email, setEmail] = useState(customer?.email ?? '')
  const [phone, setPhone] = useState(customer?.phone ?? '')
  const [error, setError] = useState<string | null>(null)
  const [orderId, setOrderId] = useState<number | null>(null)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    try {
      const order = await checkout({ name, email, phone })
      setOrderId(order.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error')
    }
  }

  if (!listsReady && !orderId) {
    return <div className="container empty">{t('loading')}</div>
  }

  if (orderId) {
    return (
      <div className="container center-page">
        <h1>{t('checkout.success', { id: orderId })}</h1>
        <Link to="/shop" className="btn">{t('cart.continue')}</Link>
      </div>
    )
  }

  return (
    <div className="container">
      <div className="page-hero">
        <h1>{t('checkout.title')}</h1>
      </div>
      <div className="layout-cart">
        <form className="auth-card form" onSubmit={(e) => void onSubmit(e)}>
          {error ? <div className="notice">{error}</div> : null}
          <label>{t('checkout.name')}<input required value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label>{t('checkout.email')}<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label>{t('checkout.phone')}<input value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
          <button className="btn" type="submit">{t('checkout.submit')}</button>
          <Link to="/cart">{t('checkout.back')}</Link>
        </form>
        <aside className="summary">
          <h4>{t('cart.totals')}</h4>
          <p>{t('cart.count', { count: cart?.count ?? 0 })}</p>
          <p className="price">{formatMoney(cart?.subtotal, bootstrap?.currency_label)}</p>
        </aside>
      </div>
    </div>
  )
}
