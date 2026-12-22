import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { uk, type Messages } from './uk'

type I18nValue = {
  locale: 'uk'
  t: (path: string, vars?: Record<string, string | number>) => string
  messages: Messages
}

const I18nContext = createContext<I18nValue | null>(null)

function lookup(source: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in acc) {
      return (acc as Record<string, unknown>)[key]
    }
    return undefined
  }, source)
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const value = useMemo<I18nValue>(() => ({
    locale: 'uk',
    messages: uk,
    t: (path, vars) => {
      const found = lookup(uk, path)
      let text = typeof found === 'string' ? found : path
      if (vars) {
        for (const [key, val] of Object.entries(vars)) {
          text = text.replaceAll(`{{${key}}}`, String(val))
        }
      }
      return text
    },
  }), [])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const value = useContext(I18nContext)
  if (!value) throw new Error('i18n is not ready')
  return value
}
