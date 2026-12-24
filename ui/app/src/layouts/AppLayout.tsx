import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { BottomNav } from '../components/BottomNav'
import { IconBack } from '../components/Icons'
import { useI18n } from '../i18n/I18nContext'
import { telegramApp } from '../telegram'
import { useApp } from '../AppContext'

export function AppLayout() {
  const { t } = useI18n()
  const { ready, error, bootstrap } = useApp()
  const location = useLocation()
  const navigate = useNavigate()
  const nested = location.pathname !== '/' && !['/shop', '/cart', '/wishlist', '/account'].includes(location.pathname)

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
    return (
      <div className="boot-screen">
        <div className="boot-mark" />
        <p>{t('loading')}</p>
      </div>
    )
  }

  if (error || !bootstrap) {
    return (
      <div className="boot-screen">
        <p>{error === 'telegram' ? t('auth_required') : t('empty_shop')}</p>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        {nested ? (
          <button type="button" className="icon-btn" onClick={() => navigate(-1)} aria-label="Back">
            <IconBack />
          </button>
        ) : (
          <div className="brand-mark">{bootstrap.merchant.logo ? <img src={bootstrap.merchant.logo.url} alt="" /> : bootstrap.store.name.slice(0, 1)}</div>
        )}
        <div>
          <p className="eyebrow">{bootstrap.merchant.name}</p>
          <h1>{bootstrap.store.name}</h1>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
