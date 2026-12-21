import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { telHref, useSiteContent } from '../content/SiteContentContext'

export function Header() {
  const content = useSiteContent()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const isHome = location.pathname === '/'
  const homeLinks = [
    { href: '/#about', label: content.nav.about },
    { href: '/#catalog', label: content.nav.catalog },
    { href: '/#order', label: content.nav.order },
    { href: '/#delivery', label: content.nav.delivery },
    { href: '/#contacts', label: content.nav.contacts },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.classList.toggle('is-locked', menuOpen)
    return () => document.body.classList.remove('is-locked')
  }, [menuOpen])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    const onResize = () => {
      if (window.innerWidth > 920) setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <header
      className={`header${scrolled || !isHome ? ' is-scrolled' : ''}${menuOpen ? ' is-menu-open' : ''}`}
      id="header"
    >
      <div className="container header__inner">
        <Link to="/" className="logo" aria-label={content.brand.logo_aria}>
          <span className="logo__mark" aria-hidden="true">
            {content.brand.mark}
          </span>
          <span className="logo__text">
            <span className="logo__name">{content.brand.name}</span>
            <span className="logo__sub">{content.brand.subtitle}</span>
          </span>
        </Link>

        <nav
          className={`nav${menuOpen ? ' is-open' : ''}`}
          id="nav"
          aria-label={content.nav.main_aria}
          onClick={(event) => {
            if ((event.target as HTMLElement).closest('a')) setMenuOpen(false)
          }}
        >
          {homeLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
          <a href={telHref(content.phone.tel)} className="nav__phone">
            {content.phone.display}
          </a>
        </nav>

        <a href={telHref(content.phone.tel)} className="header__phone">
          {content.phone.display}
        </a>

        <button
          className="burger"
          id="burger"
          aria-label={menuOpen ? content.nav.menu_close : content.nav.menu_open}
          aria-expanded={menuOpen}
          aria-controls="nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span></span>
          <span></span>
        </button>
      </div>
    </header>
  )
}
