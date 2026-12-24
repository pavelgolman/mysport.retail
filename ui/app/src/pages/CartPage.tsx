import { useApp } from '../AppContext'
import { Empty, QueryRail, TopBar } from '../components/Blocks'
import { CartLine } from '../components/CartLine'
import { useMoney } from '../components/Price'
import { ViewedRail } from '../components/ViewedRail'
import { useI18n } from '../i18n/I18nContext'
import { useGo } from '../lib/transition'

export function CartPage() {
  const { t, tn } = useI18n()
  const { go } = useGo()
  const money = useMoney()
  const { cart, listsReady } = useApp()
  const items = cart?.items ?? []
  const blocked = items.some((item) => (item.stock?.left ?? item.product.left) < item.quantity)
  const category = items[0]?.product.categories.at(-1)

  if (!listsReady) {
    return (
      <div className="screen cart">
        <TopBar title={t('cart.title')} back={false} />
        {[1, 2, 3].map((key) => <div key={key} className="line-product skeleton"><span className="thumb" /><span><i /><i className="short" /></span></div>)}
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="screen cart">
        <TopBar title={t('cart.title')} back={false} />
        <Empty icon="bag" title={t('cart.empty')} hint={t('cart.empty_hint')} action={{ label: t('cart.continue'), run: () => go('/shop', { kind: 'tab', state: { tab: true } }) }} />
        <ViewedRail />
      </div>
    )
  }

  return (
    <div className="screen cart has-dock">
      <TopBar title={t('cart.title')} back={false}><span className="count">{tn('goods', cart?.count ?? 0)}</span></TopBar>
      <ul className="cart-list">{items.map((item) => <CartLine key={item.id} item={item} />)}</ul>
      <dl className="totals">
        <div><dt>{t('cart.subtotal')}</dt><dd>{money(cart?.subtotal)}</dd></div>
        <div><dt>{t('cart.delivery')}</dt><dd>{t('cart.delivery_value')}</dd></div>
      </dl>
      {category ? <QueryRail title={t('cart.suggestions')} query={`category_id=${category.id}&in_stock=1&sort=popular&limit=10`} exclude={items.map((item) => item.product.id)} /> : null}
      <div className="dock">
        <div className="dock-price"><strong className="price">{money(cart?.subtotal)}</strong><span>{t('cart.total')}</span></div>
        <button type="button" className="btn primary" disabled={blocked} onClick={() => go('/checkout')}>{t('cart.checkout')}</button>
      </div>
    </div>
  )
}
