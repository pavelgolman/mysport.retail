import { Link } from 'react-router-dom'
import { useShop } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { rootCategories } from '../lib/categories'
import { Icon } from './Icons'

const YEAR = new Date().getFullYear()

export function Footer() {
  const { t } = useI18n()
  const { bootstrap, categories } = useShop()
  const contacts = bootstrap?.store.contacts
  const brand = bootstrap?.merchant.name ?? t('brand_fallback')
  const roots = rootCategories(categories).slice(0, 6)

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="wordmark">{brand}</Link>
          {contacts?.address ? <p className="muted">{contacts.address}</p> : null}
        </div>
        <nav aria-label={t('nav.catalog')}>
          <h2>{t('nav.catalog')}</h2>
          <ul>
            {roots.map((category) => (
              <li key={category.id}><Link to={`/shop?category_id=${category.id}`}>{category.name}</Link></li>
            ))}
            <li><Link to="/shop">{t('nav.all_products')}</Link></li>
          </ul>
        </nav>
        <nav aria-label={t('footer.shop')}>
          <h2>{t('footer.shop')}</h2>
          <ul>
            <li><Link to="/account">{t('nav.account')}</Link></li>
            <li><Link to="/wishlist">{t('nav.wishlist')}</Link></li>
            <li><Link to="/compare">{t('nav.compare')}</Link></li>
            <li><Link to="/cart">{t('nav.cart')}</Link></li>
          </ul>
        </nav>
        {contacts ? (
          <div>
            <h2>{t('footer.contacts')}</h2>
            <ul className="contact-list">
              {contacts.phone_display ? <li><Icon name="phone" size={16} /><a href={`tel:${contacts.phone_tel}`}>{contacts.phone_display}</a></li> : null}
              {contacts.email ? <li><Icon name="mail" size={16} /><a href={`mailto:${contacts.email}`}>{contacts.email}</a></li> : null}
              {contacts.hours ? <li><Icon name="clock" size={16} /><span>{contacts.hours}</span></li> : null}
              {contacts.maps_url ? <li><Icon name="pin" size={16} /><a href={contacts.maps_url} target="_blank" rel="noreferrer">{contacts.address || 'Google Maps'}</a></li> : null}
            </ul>
          </div>
        ) : null}
      </div>
      <div className="container footer-bottom">
        <span>© {YEAR} {brand}. {t('footer.rights')}</span>
      </div>
    </footer>
  )
}
