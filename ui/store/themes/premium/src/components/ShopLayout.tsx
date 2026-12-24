import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ShopSpinner, useShop } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { useUi } from '../ui/UiContext'
import { BottomNav } from './BottomNav'
import { CartDrawer } from './CartDrawer'
import { Footer } from './Footer'
import { Header } from './Header'
import { QuickView } from './QuickView'
import { SearchPalette } from './SearchPalette'
import { Toasts } from './Toasts'

export function ShopLayout() {
  const { t } = useI18n()
  const { ready, error, bootstrap } = useShop()
  const { setSearchOpen, setCartOpen, setQuickView } = useUi()
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0 })
    setCartOpen(false)
    setQuickView(null)
  }, [pathname, setCartOpen, setQuickView])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)
      if ((event.key === 'k' && (event.metaKey || event.ctrlKey)) || (event.key === '/' && !typing)) {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setSearchOpen])

  if (!ready) return <ShopSpinner />
  if (error || !bootstrap) return <div className="center-page"><p>{t('empty_shop')}</p></div>

  return (
    <div className="app">
      <a className="skip-link" href="#main">{t('skip_to_content')}</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <BottomNav />
      <CartDrawer />
      <QuickView />
      <SearchPalette />
      <Toasts />
    </div>
  )
}
