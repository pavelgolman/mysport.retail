import { useCallback, useState } from 'react'
import { readJson, writeJson } from './storage'

export type CatalogPrefs = {
  view: 'grid' | 'list'
  density: 'comfortable' | 'compact'
  inStockOnly: boolean
}

const KEY = 'premium_catalog_prefs'
const defaults: CatalogPrefs = { view: 'grid', density: 'comfortable', inStockOnly: false }

export function useCatalogPrefs() {
  const [prefs, setPrefs] = useState<CatalogPrefs>(() => ({ ...defaults, ...readJson<Partial<CatalogPrefs>>(KEY, {}) }))

  const update = useCallback((patch: Partial<CatalogPrefs>) => {
    setPrefs((current) => {
      const next = { ...current, ...patch }
      writeJson(KEY, next)
      return next
    })
  }, [])

  return [prefs, update] as const
}
