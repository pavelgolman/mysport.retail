import type { ShopCategory } from '@mysport/store-core'

export type CategoryNode = ShopCategory & {
  children: CategoryNode[]
}

export type FlatCategory = ShopCategory & {
  depth: number
}

export function buildCategoryTree(categories: ShopCategory[]): CategoryNode[] {
  const nodes = new Map<number, CategoryNode>()

  for (const category of categories) {
    nodes.set(category.id, { ...category, children: [] })
  }

  const roots: CategoryNode[] = []

  for (const node of nodes.values()) {
    const parent = node.parent_id ? nodes.get(node.parent_id) : undefined
    if (parent) parent.children.push(node)
    else roots.push(node)
  }

  const sortNodes = (items: CategoryNode[]) => {
    items.sort((left, right) => left.name.localeCompare(right.name, 'uk'))
    items.forEach((item) => sortNodes(item.children))
  }

  sortNodes(roots)

  return roots
}

export function flattenCategoryTree(nodes: CategoryNode[], depth = 0): FlatCategory[] {
  return nodes.flatMap((node) => [
    { id: node.id, name: node.name, parent_id: node.parent_id, main_image: node.main_image, products_count: node.products_count, depth },
    ...flattenCategoryTree(node.children, depth + 1),
  ])
}

export function categoryAncestorIds(categories: ShopCategory[], categoryId: number): number[] {
  const byId = new Map(categories.map((category) => [category.id, category]))
  const ids: number[] = []
  let current = byId.get(categoryId)

  while (current) {
    ids.unshift(current.id)
    current = current.parent_id ? byId.get(current.parent_id) : undefined
  }

  return ids
}

export function rootCategories(categories: ShopCategory[]): ShopCategory[] {
  return buildCategoryTree(categories).map(({ children: _children, ...category }) => category)
}
