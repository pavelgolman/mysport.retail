import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import { formatMoney } from '../lib/money'
import { hapticSuccess } from '../telegram'
import { useApp } from '../AppContext'

export function CheckoutPage() {
  const { t } = useI18n()
  const { cart, bootstrap, customer, listsReady, checkout } = useApp()
  const [name, setName] = useState(customer?.name ?? '')
  const [phone, setPhone] = useState(customer?.phone ?? '')
  const [email, setEmail] = useState(customer?.email ?? '')
  const [error, setError] = useState<string | null>(null)
  const [orderId, setOrderId] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const order = await checkout({
        name,
        phone: phone || undefined,
        email: email.trim() || undefined,
      })
      hapticSuccess()
      setOrderId(order.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  if (!listsReady && !orderId) return <div className="empty-state">{t('loading')}</div>

  if (orderId) {
    return (
      <div className="empty-state">
        <h2>{t('checkout.success', { id: orderId })}</h2>
        <p>{t('checkout.success_lead')}</p>
        <Link to="/shop" className="gold-btn">{t('cart.continue')}</Link>
      </div>
    )
  }

  return (
    <div className="stack">
      <div className="section-head"><h2>{t('checkout.title')}</h2></div>
      <form className="form-card" onSubmit={(event) => void onSubmit(event)}>
        {error ? <div className="notice">{error}</div> : null}
        <label>{t('checkout.name')}<input required value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label>{t('checkout.phone')}<input required value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
        <label>{t('checkout.email')}<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <div className="summary-line">
          <span>{t('cart.total')}</span>
          <strong>{formatMoney(cart?.subtotal, bootstrap?.currency_label)}</strong>
        </div>
        <button className="gold-btn" type="submit" disabled={busy || (cart?.count ?? 0) === 0}>{t('checkout.submit')}</button>
        <Link to="/cart" className="text-btn">{t('checkout.back')}</Link>
      </form>
    </div>
  )
}
