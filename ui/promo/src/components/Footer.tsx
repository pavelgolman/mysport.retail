import { telHref, useSiteContent } from '../content/SiteContentContext'

const YEAR = new Date().getFullYear()

export function Footer() {
  const content = useSiteContent()

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <span className="logo__mark" aria-hidden="true">
            {content.brand.mark}
          </span>
          <div>
            <p className="footer__name">{content.brand.name}</p>
            <p className="footer__tag">{content.footer.tag}</p>
          </div>
        </div>
        <nav className="footer__nav" aria-label={content.nav.footer_aria}>
          <a href="/#about">{content.nav.about}</a>
          <a href="/#catalog">{content.nav.catalog}</a>
          <a href="/#order">{content.nav.order}</a>
          <a href="/#delivery">{content.nav.delivery}</a>
          <a href="/#contacts">{content.nav.contacts}</a>
        </nav>
        <div className="footer__contact">
          <a href={telHref(content.phone.tel)}>{content.phone.display}</a>
          <span>{content.footer.address}</span>
        </div>
      </div>
      <div className="container footer__bottom">
        <span>
          © {YEAR} {content.brand.name}. {content.footer.rights}
        </span>
        <a href="/#top">{content.footer.top}</a>
      </div>
    </footer>
  )
}
