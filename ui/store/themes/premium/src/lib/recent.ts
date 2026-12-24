import { useSyncExternalStore } from 'react'
import type { ShopProduct } from '@mysport/store-core'
import { readJson, writeJson } from './storage'

const VIEWED_KEY = 'premium_recently_viewed'
const SEARCH_KEY = 'premium_recent_searches'
const LIMIT = 12

let viewed = readJson<ShopProduct[]>(VIEWED_KEY, [])
let searches = readJson<string[]>(SEARCH_KEY, [])
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function rememberProduct(product: ShopProduct) {
  viewed = [product, ...viewed.filter((item) => item.id !== product.id)].slice(0, LIMIT)
  writeJson(VIEWED_KEY, viewed)
  emit()
}

export function rememberSearch(query: string) {
  const value = query.trim()
  if (value.length < 2) return
  searches = [value, ...searches.filter((item) => item.toLowerCase() !== value.toLowerCase())].slice(0, 6)
  writeJson(SEARCH_KEY, searches)
  emit()
}

export function clearSearches() {
  searches = []
  writeJson(SEARCH_KEY, searches)
  emit()
}

export function useRecentlyViewed(excludeId?: number) {
  const items = useSyncExternalStore(subscribe, () => viewed)
  return excludeId ? items.filter((item) => item.id !== excludeId) : items
}

export function useRecentSearches() {
  return useSyncExternalStore(subscribe, () => searches)
}
