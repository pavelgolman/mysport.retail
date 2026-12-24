import { ShopProvider } from '@mysport/store-core'
import { I18nProvider } from './i18n/I18nContext'
import { AppRouter } from './router'
import { UiProvider } from './ui/UiContext'

export default function App() {
  return (
    <I18nProvider>
      <ShopProvider>
        <UiProvider>
          <AppRouter />
        </UiProvider>
      </ShopProvider>
    </I18nProvider>
  )
}
