import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const homeLinks = [
  { href: '/#about', label: 'Про нас' },
  { href: '/#catalog', label: 'Асортимент' },
  { href: '/#order', label: 'Як замовити' },
  { href: '/#delivery', label: 'Доставка' },
  { href: '/#contacts', label: 'Контакти' },
]

export function Header() {
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const isHome = location.pathname === '/'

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
        <Link to="/" className="logo" aria-label="Будинок Тканини — на початок">
          <span className="logo__mark" aria-hidden="true">
            Б
          </span>
          <span className="logo__text">
            <span className="logo__name">Будинок Тканини</span>
            <span className="logo__sub">тканини · фурнітура</span>
          </span>
        </Link>

        <nav
          className={`nav${menuOpen ? ' is-open' : ''}`}
          id="nav"
          aria-label="Головна навігація"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest('a')) setMenuOpen(false)
          }}
        >
          {homeLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
          <a href="tel:+380505989670" className="nav__phone">
            050 598 96 70
          </a>
        </nav>

        <a href="tel:+380505989670" className="header__phone">
          050 598 96 70
        </a>

        <button
          className="burger"
          id="burger"
          aria-label={menuOpen ? 'Закрити меню' : 'Відкрити меню'}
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
