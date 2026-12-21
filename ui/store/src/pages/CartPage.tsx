import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import { formatMoney, productImage } from '../lib/money'
import { useShop } from '../store/ShopContext'

export function CartPage() {
  const { t } = useI18n()
  const { cart, bootstrap, listsReady, updateCartItem, removeCartItem, clearCart } = useShop()
  const items = cart?.items ?? []

  if (!listsReady) {
    return <div className="container empty">{t('loading')}</div>
  }

  return (
    <div className="container">
      <div className="page-hero">
        <div className="breadcrumb"><Link to="/">{t('nav.home')}</Link> / {t('cart.title')}</div>
        <h1>{t('cart.title')}</h1>
      </div>
      <div className="toolbar">
        <h4>{t('cart.count', { count: cart?.count ?? 0 })}</h4>
        {items.length > 0 ? <button className="btn-outline" type="button" onClick={() => void clearCart()}>{t('cart.clear')}</button> : null}
      </div>
      {items.length === 0 ? (
        <div className="empty">
          <p>{t('cart.empty')}</p>
          <Link to="/shop" className="btn">{t('cart.continue')}</Link>
        </div>
      ) : (
        <div className="layout-cart">
          <div className="table-wrap">
            <table className="cart-table">
              <thead>
                <tr>
                  <th>{t('cart.product')}</th>
                  <th>{t('cart.price')}</th>
                  <th>{t('cart.quantity')}</th>
                  <th>{t('cart.subtotal')}</th>
                  <th>{t('cart.remove')}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="cart-product">
                        <img className="thumb-sm" src={productImage(item.product)} alt="" />
                        <Link to={`/products/${item.product.id}`}>{item.product.name}</Link>
                      </div>
                    </td>
                    <td className="price">{formatMoney(item.price, bootstrap?.currency_label)}</td>
                    <td>
                      <input
                        className="qty"
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) => void updateCartItem(item.id, Number(e.target.value) || 1)}
                      />
                    </td>
                    <td className="price">{formatMoney(item.total, bootstrap?.currency_label)}</td>
                    <td>
                      <button type="button" className="btn-outline" onClick={() => void removeCartItem(item.id)}>×</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <aside className="summary">
            <h4>{t('cart.totals')}</h4>
            <p>{t('cart.subtotal')}: <strong>{formatMoney(cart?.subtotal, bootstrap?.currency_label)}</strong></p>
            <p>{t('cart.shipping')}: {t('cart.shipping_free')}</p>
            <p>{t('cart.total')}: <strong className="price">{formatMoney(cart?.subtotal, bootstrap?.currency_label)}</strong></p>
            <Link to="/checkout" className="btn" style={{ width: '100%', marginTop: 12 }}>{t('cart.checkout')}</Link>
          </aside>
        </div>
      )}
    </div>
  )
}
