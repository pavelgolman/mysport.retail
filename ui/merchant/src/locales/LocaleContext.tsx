import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { getManagerCopy, type ManagerCopy } from './getCopy.ts'
import {
  detectInitialManagerLocale,
  setStoredManagerLocale,
} from './localeStorage.ts'
import { MANAGER_LOCALE_HTML, type ManagerLocale } from './locales.ts'

type LocaleContextValue = {
  locale: ManagerLocale
  setLocale: (locale: ManagerLocale) => void
  copy: ManagerCopy
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<ManagerLocale>(() =>
    detectInitialManagerLocale(),
  )

  const setLocale = useCallback((next: ManagerLocale) => {
    setStoredManagerLocale(next)
    setLocaleState(next)
  }, [])

  const copy = useMemo(() => getManagerCopy(locale), [locale])

  useEffect(() => {
    document.documentElement.lang = MANAGER_LOCALE_HTML[locale]
  }, [locale])

  const value = useMemo(
    () => ({ locale, setLocale, copy }),
    [locale, setLocale, copy],
  )

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  )
}

export function useLocale() {
  const ctx = useContext(LocaleContext)
  if (!ctx) {
    throw new Error('useLocale must be used within LocaleProvider')
  }
  return ctx
}

export function useCopy(): ManagerCopy {
  return useLocale().copy
}
