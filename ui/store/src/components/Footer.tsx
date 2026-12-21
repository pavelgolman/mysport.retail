import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import { useShop } from '../store/ShopContext'

export function Footer() {
  const { t, messages } = useI18n()
  const { bootstrap, categories } = useShop()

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
            <p>{t('footer.address')}</p>
            <p>{t('footer.phone')}</p>
            <p>{t('footer.email')}</p>
            <p>{t('footer.hours')}</p>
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
            {categories.slice(0, 7).map((category) => (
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
