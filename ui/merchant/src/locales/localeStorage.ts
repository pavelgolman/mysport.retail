import { resolveManagerLocale, type ManagerLocale } from './locales.ts'

const LOCALE_KEY = 'retailMerchantLocale'

export function getStoredManagerLocale(): ManagerLocale {
  return resolveManagerLocale(localStorage.getItem(LOCALE_KEY))
}

export function setStoredManagerLocale(raw?: string | null): void {
  localStorage.setItem(LOCALE_KEY, resolveManagerLocale(raw))
}

export function detectInitialManagerLocale(): ManagerLocale {
  const stored = localStorage.getItem(LOCALE_KEY)
  if (stored) {
    return resolveManagerLocale(stored)
  }
  const nav = typeof navigator !== 'undefined' ? navigator.language : ''
  return resolveManagerLocale(nav)
}
