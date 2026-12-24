import { useEffect } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../AppContext'
import { t } from '../i18n'
import { telegramApp } from '../telegram'
import { InvitePage } from '../pages/InvitePage'

const roots = ['/', '/products', '/orders', '/customers', '/account']

export function AppLayout() {
  const { ready, error, needsInvite, user } = useApp()
  const location = useLocation()
  const navigate = useNavigate()
  const nested = !roots.includes(location.pathname)

  useEffect(() => {
    const app = telegramApp()
    if (!app) return
    const onBack = () => navigate(-1)
    if (nested) {
      app.BackButton.show()
      app.BackButton.onClick(onBack)
    } else {
      app.BackButton.hide()
    }
    return () => {
      app.BackButton.offClick(onBack)
    }
  }, [navigate, nested])

  if (!ready) {
    return <div className="boot-screen"><div className="boot-mark" /><p>{t('loading')}</p></div>
  }

  if (needsInvite) return <InvitePage />

  if (error || !user) {
    return <div className="boot-screen"><p>{error || t('auth_error')}</p></div>
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        {nested ? (
          <button type="button" className="icon-btn" onClick={() => navigate(-1)} aria-label="Back">←</button>
        ) : (
          <div className="brand-mark">{(user.merchant?.name || user.name).slice(0, 1)}</div>
        )}
        <div>
          <p className="eyebrow">Business</p>
          <h1>{user.merchant?.name || user.name}</h1>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
      <nav className="bottom-nav">
        <NavLink to="/" end><span>{t('nav.home')}</span></NavLink>
        <NavLink to="/products"><span>{t('nav.products')}</span></NavLink>
        <NavLink to="/orders"><span>{t('nav.orders')}</span></NavLink>
        <NavLink to="/customers"><span>{t('nav.customers')}</span></NavLink>
        <NavLink to="/account"><span>{t('nav.account')}</span></NavLink>
      </nav>
    </div>
  )
}
