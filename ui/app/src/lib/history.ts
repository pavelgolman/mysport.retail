import type { ShopProduct } from '@mysport/store-core'
import { createStored } from './storage'

/** Price is left out on purpose: a stored price goes stale. */
export type ViewedProduct = { id: number; name: string; image: string | null; category_id: number | null }

const viewed = createStored<ViewedProduct[]>('viewed', [])
const searches = createStored<string[]>('searches', [])

export const useViewed = viewed.use
export const useSearches = searches.use

export function rememberViewed(product: ShopProduct) {
  const entry: ViewedProduct = {
    id: product.id,
    name: product.name,
    image: product.main_image?.url ?? product.photos[0]?.url ?? null,
    category_id: product.categories[0]?.id ?? null,
  }
  viewed.set([entry, ...viewed.get().filter((item) => item.id !== product.id)].slice(0, 20))
}

export function rememberSearch(query: string) {
  const value = query.trim()
  if (value.length < 2) return
  searches.set([value, ...searches.get().filter((item) => item.toLowerCase() !== value.toLowerCase())].slice(0, 8))
}

export function clearSearches() {
  searches.set([])
}

export function clearHistory() {
  viewed.set([])
  searches.set([])
}
