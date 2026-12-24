import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useShop } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { buildCategoryTree } from '../lib/categories'
import { Sheet } from '../ui/Sheet'
import { useUi } from '../ui/UiContext'
import { CountBadge } from './CountBadge'
import { Icon } from './Icons'
import { MegaMenu } from './MegaMenu'
import { MobileCategoryList } from './MobileCategoryList'

function useHeaderVisibility() {
  const [state, setState] = useState({ hidden: false, scrolled: false })
  const last = useRef(0)

  useEffect(() => {
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const y = window.scrollY
        const delta = y - last.current
        last.current = y
        setState((current) => {
          const hidden = y > 160 && delta > 4 ? true : delta < -4 || y < 160 ? false : current.hidden
          const scrolled = y > 8
          return hidden === current.hidden && scrolled === current.scrolled ? current : { hidden, scrolled }
        })
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return state
}

export function Header() {
  const { t } = useI18n()
  const { bootstrap, categories, cart, wishlist, compare, customer } = useShop()
  const { setSearchOpen, setCartOpen, theme, toggleTheme } = useUi()
  const [megaOpen, setMegaOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { hidden, scrolled } = useHeaderVisibility()
  const navigate = useNavigate()
  const location = useLocation()
  const activeCategory = location.pathname === '/shop' ? new URLSearchParams(location.search).get('category_id') : null
  const brand = bootstrap?.merchant.name ?? t('brand_fallback')
  const tree = buildCategoryTree(categories)
  const signedIn = Boolean(customer && !customer.is_guest)

  return (
    <header className={`site-header${hidden && !megaOpen ? ' is-hidden' : ''}${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container header-row">
        <button className="icon-btn only-mobile" type="button" onClick={() => setMenuOpen(true)} aria-label={t('nav.menu')}>
          <Icon name="menu" />
        </button>
        <Link to="/" className="wordmark" aria-label={brand}>
          {bootstrap?.merchant.logo ? <img src={bootstrap.merchant.logo.url} alt="" /> : null}
          <span>{brand}</span>
        </Link>

        <nav className="primary-nav only-desktop" aria-label={t('nav.catalog')}>
          {tree.length > 0 ? (
            <button
              type="button"
              className={`nav-link${megaOpen ? ' is-open' : ''}`}
              aria-expanded={megaOpen}
              aria-controls="mega-menu"
              onClick={() => setMegaOpen((open) => !open)}
            >
              {t('nav.catalog')}
              <Icon name="chevronDown" size={16} />
            </button>
          ) : null}
          {tree.slice(0, 4).map((category) => (
            <Link
              key={category.id}
              className={`nav-link${activeCategory === String(category.id) ? ' active' : ''}`}
              aria-current={activeCategory === String(category.id) ? 'page' : undefined}
              to={`/shop?category_id=${category.id}`}
              onClick={() => setMegaOpen(false)}
            >
              {category.name}
            </Link>
          ))}
        </nav>

        <button type="button" className="search-trigger" onClick={() => setSearchOpen(true)} aria-label={t('search.open')}>
          <Icon name="search" size={18} />
          <span className="search-trigger-text">{t('search.placeholder')}</span>
          <kbd className="only-desktop">/</kbd>
        </button>

        <div className="header-actions">
          <button type="button" className="icon-btn only-desktop" onClick={toggleTheme} aria-label={theme === 'dark' ? t('nav.theme_light') : t('nav.theme_dark')}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
          {compare.length > 0 ? (
            <Link to="/compare" className="icon-btn only-desktop with-badge" aria-label={`${t('nav.compare')}: ${compare.length}`}>
              <Icon name="compare" />
              <CountBadge value={compare.length} />
            </Link>
          ) : null}
          <Link to="/account" className="icon-btn only-desktop" aria-label={signedIn ? t('nav.account') : t('nav.login')}>
            <Icon name="user" />
          </Link>
          <Link to="/wishlist" className="icon-btn only-desktop with-badge" aria-label={`${t('nav.wishlist')}: ${wishlist.length}`}>
            <Icon name="heart" />
            <CountBadge value={wishlist.length} />
          </Link>
          <button type="button" className="icon-btn with-badge" onClick={() => setCartOpen(true)} aria-label={`${t('nav.cart')}: ${cart?.count ?? 0}`}>
            <Icon name="bag" />
            <CountBadge value={cart?.count ?? 0} />
          </button>
        </div>
      </div>

      {megaOpen ? <MegaMenu tree={tree} onClose={() => setMegaOpen(false)} /> : null}

      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} placement="left" label={t('nav.menu')} title={brand}>
        <MobileCategoryList
          tree={tree}
          onSelect={(id) => {
            setMenuOpen(false)
            navigate(id ? `/shop?category_id=${id}` : '/shop')
          }}
        />
        <div className="menu-links">
          <Link to="/account" onClick={() => setMenuOpen(false)}><Icon name="user" />{signedIn ? t('nav.account') : t('nav.login')}</Link>
          <Link to="/compare" onClick={() => setMenuOpen(false)}><Icon name="compare" />{t('nav.compare')}{compare.length ? ` · ${compare.length}` : ''}</Link>
          <button type="button" onClick={toggleTheme}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
            {theme === 'dark' ? t('nav.theme_light') : t('nav.theme_dark')}
          </button>
        </div>
      </Sheet>
    </header>
  )
}
