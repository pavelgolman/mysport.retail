import { useState, type FormEvent } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import { buildCategoryTree, flattenCategoryTree } from '../lib/categories'
import { useShop } from '@mysport/store-core'
import { CategoryTree } from './CategoryTree'
import { IconCart, IconHeart, IconMenu, IconSearch, IconUser } from './Icons'

export function Header() {
  const { t } = useI18n()
  const { bootstrap, categories, cart, wishlist, customer } = useShop()
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const navigate = useNavigate()

  const onSearch = (event: FormEvent) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (categoryId) params.set('category_id', categoryId)
    navigate(`/shop?${params.toString()}`)
    setOpen(false)
    setSearchOpen(false)
  }

  const brand = bootstrap?.merchant.name ?? t('brand_fallback')
  const categoryOptions = flattenCategoryTree(buildCategoryTree(categories))

  return (
    <>
      <div className="announce">{t('header.announce')}</div>
      <header className="site-header">
        <div className="container">
          <div className="header-left">
            <button className="mobile-toggle" type="button" onClick={() => setOpen(true)} aria-label="menu">
              <IconMenu />
            </button>
            <Link to="/" className="logo">
              {bootstrap?.merchant.logo ? <img src={bootstrap.merchant.logo.url} alt={brand} /> : null}
              <strong>{brand}</strong>
            </Link>
          </div>
          <nav className="main-nav">
            <NavLink to="/" end>{t('nav.home')}</NavLink>
            <NavLink to="/shop">{t('nav.shop')}</NavLink>
            <NavLink to="/wishlist">{t('nav.wishlist')}</NavLink>
            <NavLink to="/compare">{t('nav.compare')}</NavLink>
          </nav>
          <div className="header-actions">
            <button className="search-btn" type="button" onClick={() => setSearchOpen(true)} aria-label={t('search_placeholder')}>
              <IconSearch />
            </button>
            <Link to="/login" className="icon-link" aria-label={customer && !customer.is_guest ? (customer.name ?? t('nav.login')) : t('nav.login')}>
              <IconUser />
            </Link>
            <Link to="/wishlist" className="icon-link" aria-label={t('nav.wishlist')}>
              <IconHeart />
              <span className="badge">{wishlist.length}</span>
            </Link>
            <Link to="/cart" className="icon-link" aria-label={t('nav.cart')}>
              <IconCart />
              <span className="badge">{cart?.count ?? 0}</span>
            </Link>
          </div>
        </div>
      </header>
      {searchOpen ? (
        <div className="search-panel" onClick={() => setSearchOpen(false)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={onSearch}>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">{t('all_categories')}</option>
              {categoryOptions.map((category) => (
                <option key={category.id} value={category.id}>
                  {`${'— '.repeat(category.depth)}${category.name}`}
                </option>
              ))}
            </select>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('search_placeholder')} autoFocus />
            <button className="btn" type="submit">{t('nav.shop')}</button>
          </form>
        </div>
      ) : null}
      {open ? (
        <div className="drawer" onClick={() => setOpen(false)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <form className="form" onSubmit={onSearch}>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('search_placeholder')} />
              <button className="btn" type="submit">{t('nav.shop')}</button>
            </form>
            <nav className="sidebar" style={{ marginTop: 16 }}>
              <Link to="/" onClick={() => setOpen(false)}>{t('nav.home')}</Link>
              <Link to="/shop" onClick={() => setOpen(false)}>{t('nav.shop')}</Link>
              <CategoryTree
                categories={categories}
                onSelect={(id) => {
                  navigate(id ? `/shop?category_id=${id}` : '/shop')
                  setOpen(false)
                }}
              />
              <Link to="/login" onClick={() => setOpen(false)}>{t('nav.login')}</Link>
            </nav>
          </div>
        </div>
      ) : null}
    </>
  )
}
