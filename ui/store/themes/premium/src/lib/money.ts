import type { ShopProduct } from '@mysport/store-core'

const formatter = new Intl.NumberFormat('uk-UA', { minimumFractionDigits: 0, maximumFractionDigits: 2 })

export function formatMoney(value: string | number | null | undefined, currencyLabel = 'грн') {
  const amount = Number(value ?? 0)
  return `${formatter.format(Number.isFinite(amount) ? amount : 0)} ${currencyLabel}`
}

const placeholder = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#ebe8e1"/><path d="M150 300l40-48 30 34 26-28 54 62H150z" fill="#d6d1c6"/><circle cx="182" cy="212" r="16" fill="#d6d1c6"/></svg>',
)

export function productImage(product: Pick<ShopProduct, 'main_image' | 'photos'>) {
  return product.main_image?.url ?? product.photos[0]?.url ?? placeholder
}

export function productGallery(product: Pick<ShopProduct, 'main_image' | 'photos'>) {
  const urls = [product.main_image?.url, ...product.photos.map((photo) => photo.url)].filter((url): url is string => Boolean(url))
  const unique = Array.from(new Set(urls))
  return unique.length ? unique : [placeholder]
}

export function secondImage(product: Pick<ShopProduct, 'main_image' | 'photos'>) {
  const gallery = productGallery(product)
  return gallery.length > 1 ? gallery[1] : null
}

export function priceRange(product: ShopProduct) {
  const prices = product.stocks.map((stock) => Number(stock.price)).filter((price) => Number.isFinite(price))
  if (!prices.length) return { min: Number(product.price ?? 0), max: Number(product.price ?? 0) }
  return { min: Math.min(...prices), max: Math.max(...prices) }
}
