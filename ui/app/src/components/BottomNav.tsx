import { NavLink } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useI18n } from '../i18n/I18nContext'
import { IconCart, IconHeart, IconHome, IconShop, IconUser } from './Icons'

export function BottomNav() {
  const { t } = useI18n()
  const { cart, wishlist } = useApp()

  return (
    <nav className="bottom-nav">
      <NavLink to="/" end>
        <IconHome />
        <span>{t('nav.home')}</span>
      </NavLink>
      <NavLink to="/shop">
        <IconShop />
        <span>{t('nav.shop')}</span>
      </NavLink>
      <NavLink to="/cart" className="nav-cart">
        <IconCart />
        <span>{t('nav.cart')}</span>
        {cart && cart.count > 0 ? <em>{cart.count}</em> : null}
      </NavLink>
      <NavLink to="/wishlist">
        <IconHeart filled={wishlist.length > 0} />
        <span>{t('nav.wishlist')}</span>
      </NavLink>
      <NavLink to="/account">
        <IconUser />
        <span>{t('nav.account')}</span>
      </NavLink>
    </nav>
  )
}
