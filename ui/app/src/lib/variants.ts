import type { ShopProduct, ShopStock } from '@mysport/store-core'

type Variant = { color: string | null; size: string | null }

const collator = new Intl.Collator('uk', { numeric: true })
const SIZES = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL']

export function sortSizes(sizes: string[]) {
  return [...sizes].sort((left, right) => {
    const a = SIZES.indexOf(left.toUpperCase())
    const b = SIZES.indexOf(right.toUpperCase())
    return a >= 0 && b >= 0 ? a - b : collator.compare(left, right)
  })
}

const unique = (values: (string | null)[]) => [...new Set(values.filter((value): value is string => Boolean(value)))]

export function productColors(product: ShopProduct) {
  return unique(product.stocks.map((stock) => stock.color))
}

export function productSizes(product: ShopProduct) {
  return sortSizes(unique(product.stocks.map((stock) => stock.size)))
}

export function variantLabel(variant: Variant | null | undefined) {
  return [variant?.color, variant?.size].filter(Boolean).join(', ')
}

/** The same colour and size can be stored in several warehouses: take an available one, then the cheapest. */
export function findStock(product: ShopProduct, wanted: Partial<Variant>): ShopStock | undefined {
  return product.stocks
    .filter((stock) => (wanted.color === undefined || stock.color === wanted.color) && (wanted.size === undefined || stock.size === wanted.size))
    .sort((left, right) => Number(right.left > 0) - Number(left.left > 0) || Number(left.price) - Number(right.price))[0]
}

export function needsChoice(product: ShopProduct) {
  return new Set(product.stocks.filter((stock) => stock.left > 0).map((stock) => `${stock.color}|${stock.size}`)).size > 1
}

export function hasPriceRange(product: ShopProduct) {
  const available = product.stocks.filter((stock) => stock.left > 0)
  return new Set((available.length > 0 ? available : product.stocks).map((stock) => stock.price)).size > 1
}
