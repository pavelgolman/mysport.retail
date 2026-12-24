import { NavLink } from 'react-router-dom'
import { useShop } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { useUi } from '../ui/UiContext'
import { CountBadge } from './CountBadge'
import { Icon } from './Icons'

/** Thumb-zone navigation for phones; hidden from tablet width up. */
export function BottomNav() {
  const { t } = useI18n()
  const { cart, wishlist } = useShop()
  const { setSearchOpen, setCartOpen } = useUi()

  return (
    <nav className="bottom-nav" aria-label={t('nav.menu')}>
      <NavLink to="/" end><Icon name="home" /><span>{t('nav.home')}</span></NavLink>
      <NavLink to="/shop"><Icon name="catalog" /><span>{t('nav.catalog')}</span></NavLink>
      <button type="button" onClick={() => setSearchOpen(true)}><Icon name="search" /><span>{t('nav.search')}</span></button>
      <NavLink to="/wishlist">
        <span className="with-badge"><Icon name="heart" /><CountBadge value={wishlist.length} /></span>
        <span>{t('nav.wishlist')}</span>
      </NavLink>
      <button type="button" onClick={() => setCartOpen(true)}>
        <span className="with-badge"><Icon name="bag" /><CountBadge value={cart?.count ?? 0} /></span>
        <span>{t('nav.cart')}</span>
      </button>
    </nav>
  )
}
