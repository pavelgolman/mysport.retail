import type { ShopCategory } from '@mysport/store-core'

const byName = (left: ShopCategory, right: ShopCategory) => left.name.localeCompare(right.name, 'uk')

export function rootCategories(categories: ShopCategory[]): ShopCategory[] {
  const ids = new Set(categories.map((category) => category.id))
  return categories
    .filter((category) => category.parent_id === null || !ids.has(category.parent_id))
    .sort(byName)
}

export function childCategories(categories: ShopCategory[], parentId: number): ShopCategory[] {
  return categories.filter((category) => category.parent_id === parentId).sort(byName)
}
