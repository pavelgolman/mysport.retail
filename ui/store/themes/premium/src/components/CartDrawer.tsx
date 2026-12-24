import { Link } from 'react-router-dom'
import { useShop } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { useProducts } from '../lib/useProducts'
import { Sheet } from '../ui/Sheet'
import { useUi } from '../ui/UiContext'
import { CartLines } from './CartLines'
import { CartSummary } from './CartSummary'
import { Icon } from './Icons'
import { Price } from './Price'
import { productImage } from '../lib/money'

export function CartDrawer() {
  const { t } = useI18n()
  const { cart } = useShop()
  const { cartOpen, setCartOpen } = useUi()
  const count = cart?.count ?? 0

  return (
    <Sheet
      open={cartOpen}
      onClose={() => setCartOpen(false)}
      placement="right"
      label={t('nav.cart')}
      title={t('cart.drawer_title', { count })}
      className="cart-sheet"
      footer={count > 0 ? (
        <>
          <CartSummary compact />
          <Link to="/checkout" className="btn btn-block btn-lg">{t('cart.checkout')}</Link>
          <Link to="/cart" className="btn btn-block btn-ghost">{t('cart.view_cart')}</Link>
        </>
      ) : null}
    >
      {count > 0 ? (
        <>
          <CartLines compact />
          <Suggestions />
        </>
      ) : (
        <div className="empty-state">
          <span className="empty-icon"><Icon name="bag" size={28} /></span>
          <h3>{t('cart.empty')}</h3>
          <p className="muted">{t('cart.empty_text')}</p>
          <Link to="/shop" className="btn">{t('cart.to_catalog')}</Link>
        </div>
      )}
    </Sheet>
  )
}

/** Same-category products not already in the cart. */
export function Suggestions({ title }: { title?: string }) {
  const { t } = useI18n()
  const { cart } = useShop()
  const { add, pendingAdd } = useUi()
  const categoryId = cart?.items[0]?.product.categories[0]?.id
  const list = useProducts(categoryId ? `category_id=${categoryId}&limit=8` : 'limit=8')
  const inCart = new Set(cart?.items.map((item) => item.product.id))
  const items = (list ?? []).filter((product) => !inCart.has(product.id) && product.in_stock).slice(0, 4)

  if (!items.length) return null

  return (
    <section className="suggest">
      <h3>{title ?? t('cart.suggestions')}</h3>
      <ul>
        {items.map((product) => (
          <li key={product.id}>
            <Link to={`/products/${product.id}`}><img src={productImage(product)} alt="" loading="lazy" /></Link>
            <div>
              <Link to={`/products/${product.id}`} className="suggest-name">{product.name}</Link>
              <Price product={product} />
            </div>
            {product.stocks.length > 1 ? (
              <Link to={`/products/${product.id}`} className="icon-btn icon-btn-outline" aria-label={t('product.choose_variant')}><Icon name="chevronRight" size={18} /></Link>
            ) : (
              <button type="button" className="icon-btn icon-btn-outline" disabled={pendingAdd === product.id} aria-label={`${t('product.add_to_cart')}: ${product.name}`} onClick={() => void add(product)}>
                <Icon name="plus" size={18} />
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
