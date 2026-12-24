import { AppProvider } from './AppContext'
import { I18nProvider } from './i18n/I18nContext'
import { AppRouter } from './router'

export default function App() {
  return (
    <I18nProvider>
      <AppProvider>
        <AppRouter />
      </AppProvider>
    </I18nProvider>
  )
}
