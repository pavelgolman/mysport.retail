import { Link } from 'react-router-dom'
import { useShop } from '@mysport/store-core'
import { Suggestions } from '../components/CartDrawer'
import { CartLines } from '../components/CartLines'
import { CartSummary } from '../components/CartSummary'
import { EmptyState } from '../components/EmptyState'
import { Icon } from '../components/Icons'
import { useI18n } from '../i18n/I18nContext'

export function CartPage() {
  const { t } = useI18n()
  const { cart, listsReady, clearCart } = useShop()

  if (!listsReady) return <div className="container page-pad"><div className="skeleton" style={{ height: 320 }} /></div>

  if (!cart || cart.count === 0) {
    return (
      <div className="container page-pad">
        <EmptyState icon="bag" title={t('cart.empty')} text={t('cart.empty_text')}>
          <Link to="/shop" className="btn">{t('cart.to_catalog')}</Link>
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="container page-pad">
      <div className="page-title-row">
        <h1 className="h-page">{t('cart.title')} <span className="muted">{cart.count}</span></h1>
        <button type="button" className="link-btn muted" onClick={() => void clearCart()}><Icon name="trash" size={16} />{t('cart.clear')}</button>
      </div>
      <div className="two-col">
        <div>
          <CartLines />
          <Suggestions />
        </div>
        <aside className="summary-card">
          <CartSummary />
          <Link to="/checkout" className="btn btn-block btn-lg">{t('cart.checkout')}<Icon name="arrowRight" size={18} /></Link>
          <Link to="/shop" className="btn btn-block btn-ghost">{t('cart.continue')}</Link>
        </aside>
      </div>
    </div>
  )
}
