import { I18nProvider } from './i18n/I18nContext'
import { ShopProvider } from '@mysport/store-core'
import { AppRouter } from './router'

export default function App() {
  return (
    <I18nProvider>
      <ShopProvider>
        <AppRouter />
      </ShopProvider>
    </I18nProvider>
  )
}
