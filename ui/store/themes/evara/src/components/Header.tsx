import { useState, type FormEvent } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import { buildCategoryTree, flattenCategoryTree } from '../lib/categories'
import { useShop } from '@mysport/store-core'
import { CategoryTree } from './CategoryTree'
import { IconCart, IconHeart, IconMenu, IconUser } from './Icons'

export function Header() {
  const { t } = useI18n()
  const { bootstrap, categories, cart, wishlist, customer } = useShop()
  const [open, setOpen] = useState(false)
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
  }

  const brand = bootstrap?.merchant.name ?? t('brand_fallback')
  const categoryOptions = flattenCategoryTree(buildCategoryTree(categories))
  const phoneDisplay = bootstrap?.store.contacts.phone_display
  const phoneTel = bootstrap?.store.contacts.phone_tel
  const address = bootstrap?.store.contacts.address

  return (
    <>
      <div className="header-top">
        <div className="container">
          <div className="header-top-left">
            {phoneDisplay ? (phoneTel ? <a href={`tel:${phoneTel}`}>{phoneDisplay}</a> : <span>{phoneDisplay}</span>) : null}
            {address ? <span>{address}</span> : <span>{t('header.location')}</span>}
          </div>
          <div className="header-top-right">
            <Link to="/login">{customer && !customer.is_guest ? customer.name : t('nav.login')}</Link>
          </div>
        </div>
      </div>
      <div className="header-middle">
        <div className="container">
          <button className="mobile-toggle" type="button" onClick={() => setOpen(true)} aria-label="menu">
            <IconMenu />
          </button>
          <Link to="/" className="logo">
            {bootstrap?.merchant.logo ? <img src={bootstrap.merchant.logo.url} alt={brand} /> : null}
            <strong>{brand}</strong>
          </Link>
          <form className="search-box" onSubmit={onSearch}>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">{t('all_categories')}</option>
              {categoryOptions.map((category) => (
                <option key={category.id} value={category.id}>
                  {`${'— '.repeat(category.depth)}${category.name}`}
                </option>
              ))}
            </select>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('search_placeholder')} />
            <button className="search-btn" type="submit" aria-label={t('nav.shop')}>⌕</button>
          </form>
          <div className="header-actions">
            <Link to="/wishlist" className="icon-link">
              <IconHeart />
              <span className="badge">{wishlist.length}</span>
            </Link>
            <Link to="/cart" className="icon-link">
              <IconCart />
              <span className="badge">{cart?.count ?? 0}</span>
            </Link>
            <Link to="/login" className="icon-link compare-desktop">
              <IconUser />
            </Link>
          </div>
        </div>
      </div>
      <div className="header-bottom">
        <div className="container">
          <Link to="/shop" className="cats-btn">{t('browse_categories')}</Link>
          <nav className="main-nav">
            <NavLink to="/" end>{t('nav.home')}</NavLink>
            <NavLink to="/shop">{t('nav.shop')}</NavLink>
            <NavLink to="/wishlist">{t('nav.wishlist')}</NavLink>
            <NavLink to="/compare">{t('nav.compare')}</NavLink>
            <NavLink to="/cart">{t('nav.cart')}</NavLink>
          </nav>
          <div className="hotline">
            {t('header.hotline')}
            {phoneDisplay ? <> {phoneTel ? <a href={`tel:${phoneTel}`}>{phoneDisplay}</a> : phoneDisplay}</> : null}
          </div>
        </div>
      </div>
      {open ? (
        <div className="drawer" onClick={() => setOpen(false)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <form className="form" onSubmit={onSearch}>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('search_placeholder')} />
              <button className="btn" type="submit">{t('nav.shop')}</button>
            </form>
            <nav className="sidebar" style={{ marginTop: 16, border: 0, padding: 0 }}>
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
