/** Add a locale here when a new language is ready. */
export const MANAGER_LOCALES = ['ua'] as const

export type ManagerLocale = (typeof MANAGER_LOCALES)[number]

export const MANAGER_LOCALE_LABELS: Record<ManagerLocale, string> = {
  ua: 'UA',
}

export const MANAGER_LOCALE_FLAGS: Record<ManagerLocale, string> = {
  ua: '🇺🇦',
}

export const MANAGER_LOCALE_HTML: Record<ManagerLocale, string> = {
  ua: 'uk',
}

export function resolveManagerLocale(_raw?: string | null): ManagerLocale {
  return 'ua'
}
