import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import { formatMoney, productImage } from '../lib/money'
import { haptic } from '../telegram'
import { useApp } from '../AppContext'

export function CartPage() {
  const { t } = useI18n()
  const { cart, bootstrap, listsReady, updateCartItem, removeCartItem, clearCart } = useApp()
  const items = cart?.items ?? []

  if (!listsReady) return <div className="empty-state">{t('loading')}</div>

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <p>{t('cart.empty')}</p>
        <Link to="/shop" className="gold-btn">{t('cart.continue')}</Link>
      </div>
    )
  }

  return (
    <div className="stack">
      <div className="section-head">
        <h2>{t('cart.title')}</h2>
        <button type="button" className="text-btn" onClick={() => void clearCart()}>{t('cart.clear')}</button>
      </div>
      <div className="cart-list">
        {items.map((item) => (
          <article key={item.id} className="cart-item">
            <img src={productImage(item.product)} alt="" />
            <div>
              <Link to={`/products/${item.product.id}`}>{item.product.name}</Link>
              <p className="muted">
                {[item.stock?.color, item.stock?.size].filter(Boolean).join(' / ')}
              </p>
              <strong>{formatMoney(item.total, bootstrap?.currency_label)}</strong>
              <div className="qty-ctrl">
                <button type="button" onClick={() => { haptic(); void (item.quantity <= 1 ? removeCartItem(item.id) : updateCartItem(item.id, item.quantity - 1)) }}>−</button>
                <span>{item.quantity}</span>
                <button type="button" onClick={() => { haptic(); void updateCartItem(item.id, item.quantity + 1) }}>+</button>
              </div>
            </div>
            <button type="button" className="remove-btn" onClick={() => void removeCartItem(item.id)}>×</button>
          </article>
        ))}
      </div>
      <div className="summary-card">
        <div>
          <span>{t('cart.total')}</span>
          <strong>{formatMoney(cart?.subtotal, bootstrap?.currency_label)}</strong>
        </div>
        <Link to="/checkout" className="gold-btn">{t('cart.checkout')}</Link>
      </div>
    </div>
  )
}
