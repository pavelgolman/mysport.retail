import { createContext, useContext, type ReactNode } from 'react'
import { uk } from './uk'

type Vars = Record<string, string | number>

type I18nValue = {
  t: (path: string, vars?: Vars) => string
  /** Counted phrase from the `plural` section. */
  tn: (key: keyof typeof uk.plural, count: number) => string
}

const rules = new Intl.PluralRules('uk')

function lookup(path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in acc) {
      return (acc as Record<string, unknown>)[key]
    }
    return undefined
  }, uk)
}

function fill(text: string, vars: Vars = {}) {
  return Object.entries(vars).reduce((acc, [key, value]) => acc.replaceAll(`{{${key}}}`, String(value)), text)
}

const value: I18nValue = {
  t: (path, vars) => {
    const found = lookup(path)
    return fill(typeof found === 'string' ? found : path, vars)
  },
  tn: (key, count) => {
    const forms = uk.plural[key]
    const form = rules.select(count)
    return fill(form === 'one' || form === 'few' ? forms[form] : forms.many, { count })
  },
}

const I18nContext = createContext<I18nValue>(value)

export function I18nProvider({ children }: { children: ReactNode }) {
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  return useContext(I18nContext)
}
