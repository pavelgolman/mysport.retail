import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import { formatMoney, productImage } from '../lib/money'
import { useShop } from '../store/ShopContext'

export function ComparePage() {
  const { t } = useI18n()
  const { compare, bootstrap, listsReady, addToCart, toggleCompare } = useShop()

  if (!listsReady) {
    return <div className="container empty">{t('loading')}</div>
  }

  return (
    <div className="container">
      <div className="page-hero">
        <div className="breadcrumb"><Link to="/">{t('nav.home')}</Link> / {t('compare.title')}</div>
        <h1>{t('compare.title')}</h1>
      </div>
      {compare.length === 0 ? <div className="empty">{t('compare.empty')}</div> : (
        <div className="table-wrap">
          <table>
            <tbody>
              <tr>
                <th>{t('compare.preview')}</th>
                {compare.map((product) => (
                  <td key={product.id}><img className="thumb-sm" src={productImage(product)} alt="" /></td>
                ))}
              </tr>
              <tr>
                <th>{t('compare.name')}</th>
                {compare.map((product) => (
                  <td key={product.id}><Link to={`/products/${product.id}`}>{product.name}</Link></td>
                ))}
              </tr>
              <tr>
                <th>{t('compare.price')}</th>
                {compare.map((product) => (
                  <td key={product.id} className="price">{formatMoney(product.price, bootstrap?.currency_label)}</td>
                ))}
              </tr>
              <tr>
                <th>{t('compare.description')}</th>
                {compare.map((product) => (
                  <td key={product.id}>{product.description || '—'}</td>
                ))}
              </tr>
              <tr>
                <th>{t('compare.stock')}</th>
                {compare.map((product) => (
                  <td key={product.id} className={product.in_stock ? 'status-in' : 'status-out'}>
                    {product.in_stock ? t('product.in_stock') : t('product.out_of_stock')}
                  </td>
                ))}
              </tr>
              <tr>
                <th>{t('wishlist.action')}</th>
                {compare.map((product) => (
                  <td key={product.id}>
                    <button className="btn" type="button" disabled={!product.in_stock} onClick={() => void addToCart(product)}>
                      {t('product.add_to_cart')}
                    </button>
                  </td>
                ))}
              </tr>
              <tr>
                <th>{t('compare.remove')}</th>
                {compare.map((product) => (
                  <td key={product.id}>
                    <button className="btn-outline" type="button" onClick={() => void toggleCompare(product)}>×</button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
