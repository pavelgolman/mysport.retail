import { useMemo, useState } from 'react'
import type { ShopProduct, ShopStock } from '@mysport/store-core'

function unique(values: (string | null)[]) {
  return Array.from(new Set(values.filter((value): value is string => Boolean(value && value.trim()))))
}

export function stockLabel(stock: Pick<ShopStock, 'color' | 'size' | 'id'>) {
  return [stock.color, stock.size].filter(Boolean).join(' · ') || `#${stock.id}`
}

export function productColors(product: ShopProduct) {
  return unique(product.stocks.map((stock) => stock.color))
}

export function productSizes(product: ShopProduct) {
  return unique(product.stocks.map((stock) => stock.size))
}

/** CSS colour if the stock colour name is a valid CSS value, otherwise null. */
export function swatchColor(name: string) {
  if (typeof CSS === 'undefined' || !CSS.supports) return null
  const value = name.trim().toLowerCase()
  return CSS.supports('color', value) ? value : null
}

/**
 * Variant selection by colour and size. Options that have no stock with
 * the other selected attribute are reported as unavailable, not hidden.
 */
export function useVariants(product: ShopProduct) {
  const colors = useMemo(() => productColors(product), [product])
  const sizes = useMemo(() => productSizes(product), [product])
  const initial = product.stocks.find((stock) => stock.id === product.default_stock_id && stock.left > 0)
    ?? product.stocks.find((stock) => stock.left > 0)
    ?? product.stocks[0]
  const [color, setColor] = useState<string | null>(initial?.color ?? null)
  const [size, setSize] = useState<string | null>(initial?.size ?? null)

  const matches = (stock: ShopStock, nextColor: string | null, nextSize: string | null) =>
    (!colors.length || stock.color === nextColor) && (!sizes.length || stock.size === nextSize)

  const stock = product.stocks.length === 1
    ? product.stocks[0]
    : product.stocks.find((item) => matches(item, color, size)) ?? null

  const colorAvailable = (value: string) =>
    product.stocks.some((item) => item.color === value && item.left > 0 && (!sizes.length || !size || item.size === size))
  const sizeAvailable = (value: string) =>
    product.stocks.some((item) => item.size === value && item.left > 0 && (!colors.length || !color || item.color === color))

  const pickColor = (value: string) => {
    setColor(value)
    if (size && !product.stocks.some((item) => item.color === value && item.size === size && item.left > 0)) {
      const fallback = product.stocks.find((item) => item.color === value && item.left > 0)
      if (fallback) setSize(fallback.size)
    }
  }

  return {
    colors,
    sizes,
    color,
    size,
    stock,
    pickColor,
    pickSize: setSize,
    colorAvailable,
    sizeAvailable,
    hasChoice: product.stocks.length > 1,
  }
}
