import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import { rootCategories } from '../lib/categories'
import { useShop } from '../store/ShopContext'

export function Footer() {
  const { t, messages } = useI18n()
  const { bootstrap, categories } = useShop()
  const contacts = bootstrap?.store.contacts

  return (
    <>
      <section className="features">
        <div className="container feature-grid">
          {messages.features.map((item, index) => (
            <div className="feature" key={item.title}>
              <img src={`https://nest-frontend-v6.vercel.app/assets/imgs/theme/icons/icon-${index + 1}.svg`} alt="" />
              <div>
                <strong>{item.title}</strong>
                <div>{item.text}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <div className="logo">
              <strong>{bootstrap?.merchant.name}</strong>
            </div>
            <p>{t('footer.newsletter')}</p>
            {contacts?.address ? <p style={{ whiteSpace: 'pre-line' }}>{contacts.address}</p> : null}
            {contacts?.phone_display ? (
              <p>
                {contacts.phone_tel ? <a href={`tel:${contacts.phone_tel}`}>{contacts.phone_display}</a> : contacts.phone_display}
              </p>
            ) : null}
            {contacts?.email ? <p><a href={`mailto:${contacts.email}`}>{contacts.email}</a></p> : null}
            {contacts?.hours ? <p style={{ whiteSpace: 'pre-line' }}>{contacts.hours}</p> : null}
          </div>
          <div>
            <h4>{t('footer.company')}</h4>
            <Link to="/">{t('footer.about')}</Link>
            <Link to="/shop">{t('footer.delivery')}</Link>
            <span>{t('footer.privacy')}</span>
            <span>{t('footer.terms')}</span>
            <span>{t('footer.contacts')}</span>
          </div>
          <div>
            <h4>{t('footer.account')}</h4>
            <Link to="/login">{t('nav.login')}</Link>
            <Link to="/cart">{t('nav.cart')}</Link>
            <Link to="/wishlist">{t('nav.wishlist')}</Link>
            <Link to="/compare">{t('nav.compare')}</Link>
          </div>
          <div>
            <h4>{t('footer.popular')}</h4>
            {rootCategories(categories).map((category) => (
              <Link key={category.id} to={`/shop?category_id=${category.id}`}>{category.name}</Link>
            ))}
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© 2026 {bootstrap?.merchant.name}. {t('footer.rights')}</span>
          <span>{bootstrap?.currency} / {bootstrap?.currency_label}</span>
        </div>
      </footer>
      <nav className="mobile-bar">
        <Link to="/">{t('nav.home')}</Link>
        <Link to="/shop">{t('nav.shop')}</Link>
        <Link to="/wishlist">{t('nav.wishlist')}</Link>
        <Link to="/cart">{t('nav.cart')}</Link>
      </nav>
    </>
  )
}
