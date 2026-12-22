import { Outlet, useLocation } from 'react-router-dom'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { useI18n } from '../i18n/I18nContext'
import { ShopSpinner, useShop } from '@mysport/store-core'

function pageKind(pathname: string) {
  if (pathname === '/') return 'home'
  if (pathname === '/shop') return 'shop'
  if (pathname.startsWith('/products/')) return 'product'
  return 'plain'
}

export function ShopLayout() {
  const { t } = useI18n()
  const { ready, error, bootstrap } = useShop()
  const { pathname } = useLocation()

  if (!ready) return <ShopSpinner />
  if (error || !bootstrap) return <div className="center-page">{t('empty_shop')}</div>

  return (
    <div className={`page page-${pageKind(pathname)}`}>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
