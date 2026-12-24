import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../AppContext'
import { BottomNav } from '../components/BottomNav'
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
      <main className="app-main">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
