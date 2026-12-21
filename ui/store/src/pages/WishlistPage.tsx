import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import { formatMoney, productImage } from '../lib/money'
import { useShop } from '../store/ShopContext'

export function WishlistPage() {
  const { t } = useI18n()
  const { wishlist, bootstrap, listsReady, addToCart, toggleWishlist } = useShop()

  if (!listsReady) {
    return <div className="container empty">{t('loading')}</div>
  }

  return (
    <div className="container">
      <div className="page-hero">
        <div className="breadcrumb"><Link to="/">{t('nav.home')}</Link> / {t('wishlist.title')}</div>
        <h1>{t('wishlist.title')}</h1>
      </div>
      {wishlist.length === 0 ? <div className="empty">{t('wishlist.empty')}</div> : (
        <div className="table-wrap">
          <table className="cart-table">
            <thead>
              <tr>
                <th>{t('cart.product')}</th>
                <th>{t('cart.price')}</th>
                <th>{t('wishlist.stock')}</th>
                <th>{t('wishlist.action')}</th>
                <th>{t('cart.remove')}</th>
              </tr>
            </thead>
            <tbody>
              {wishlist.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <img className="thumb-sm" src={productImage(product)} alt="" />
                      <Link to={`/products/${product.id}`}>{product.name}</Link>
                    </div>
                  </td>
                  <td className="price">{formatMoney(product.price, bootstrap?.currency_label)}</td>
                  <td className={product.in_stock ? 'status-in' : 'status-out'}>
                    {product.in_stock ? t('product.in_stock') : t('product.out_of_stock')}
                  </td>
                  <td>
                    {product.in_stock ? (
                      <button className="btn" type="button" onClick={() => void addToCart(product)}>{t('product.add_to_cart')}</button>
                    ) : t('wishlist.contact')}
                  </td>
                  <td>
                    <button className="btn-outline" type="button" onClick={() => void toggleWishlist(product)}>×</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
