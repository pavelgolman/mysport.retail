import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import { AuthProvider } from './auth/AuthContext.tsx'
import DateLocalizationProvider from './components/DateLocalizationProvider.tsx'
import { FeedbackProvider } from './components/ui/Feedback.tsx'
import { LocaleProvider } from './locales/LocaleContext.tsx'
import { store } from './store.ts'
import { StoreProvider } from './store/StoreContext.tsx'
import AppTheme from './theme/AppTheme.tsx'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <LocaleProvider>
        <AppTheme>
          <DateLocalizationProvider>
            <BrowserRouter>
              <AuthProvider>
                <StoreProvider>
                  <FeedbackProvider>
                    <App />
                  </FeedbackProvider>
                </StoreProvider>
              </AuthProvider>
            </BrowserRouter>
          </DateLocalizationProvider>
        </AppTheme>
      </LocaleProvider>
    </Provider>
  </StrictMode>,
)
