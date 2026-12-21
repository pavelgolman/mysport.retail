import { resolveManagerLocale, type ManagerLocale } from './locales.ts'
import type { ManagerCopy } from './copy/types.ts'
import { uaCopy } from './copy/ua.ts'

const PACKS: Record<ManagerLocale, ManagerCopy> = {
  ua: uaCopy,
}

export function getManagerCopy(
  locale?: ManagerLocale | string | null,
): ManagerCopy {
  const key = resolveManagerLocale(locale)
  return PACKS[key] ?? PACKS.ua
}

export type { ManagerCopy, ManagerLocale }
