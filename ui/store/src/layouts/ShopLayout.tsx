import { Outlet } from 'react-router-dom'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { useI18n } from '../i18n/I18nContext'
import { useShop } from '../store/ShopContext'

export function ShopLayout() {
  const { t } = useI18n()
  const { ready, error, bootstrap } = useShop()

  if (!ready) return <div className="center-page">{t('loading')}</div>
  if (error || !bootstrap) return <div className="center-page">{t('empty_shop')}</div>

  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
