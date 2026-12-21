import { useCallback, useMemo } from 'react'
import { useLocale } from '../locales/LocaleContext.tsx'
import type { ManagerLocale } from '../locales/locales.ts'
import { merchantDictionaries } from './merchant.ts'

type Dict = Record<string, unknown>
export type TParams = Record<string, string | number | null | undefined>
type Params = TParams

const CHAINS: Record<ManagerLocale, Dict[]> = {
  ua: [merchantDictionaries.ua],
}

function lookup(dict: Dict, path: string[]): unknown {
  let node: unknown = dict
  for (const part of path) {
    if (!node || typeof node !== 'object') {
      return undefined
    }
    node = (node as Dict)[part]
  }
  return node
}

function resolve(chain: Dict[], key: string): unknown {
  const path = key.split('.')
  for (const dict of chain) {
    const value = lookup(dict, path)
    if (value !== undefined && value !== null && typeof value !== 'object') {
      return value
    }
    if (Array.isArray(value)) {
      return value
    }
  }
  return undefined
}

function interpolate(template: string, params?: Params): string {
  if (!params) {
    return template
  }
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, name: string) => {
    const value = params[name]
    return value === undefined || value === null ? '' : String(value)
  })
}

export type TFunction = (key: string, params?: Params) => string

export function useT() {
  const { locale } = useLocale()
  const chain = CHAINS[locale] ?? CHAINS.ua

  const t = useCallback<TFunction>(
    (key, params) => {
      const value = resolve(chain, key)
      if (typeof value === 'string') {
        return interpolate(value, params)
      }
      if (typeof value === 'number') {
        return String(value)
      }
      return key
    },
    [chain],
  )

  const tList = useCallback(
    (key: string): string[] => {
      const value = resolve(chain, key)
      return Array.isArray(value) ? value.map(String) : []
    },
    [chain],
  )

  return useMemo(() => ({ t, tList, locale }), [t, tList, locale])
}
