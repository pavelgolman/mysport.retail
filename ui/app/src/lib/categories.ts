import type { ShopCategory } from '@mysport/store-core'

export function rootCategories(categories: ShopCategory[]): ShopCategory[] {
  const ids = new Set(categories.map((category) => category.id))
  return categories
    .filter((category) => category.parent_id === null || !ids.has(category.parent_id))
    .sort((left, right) => left.name.localeCompare(right.name, 'uk'))
}
