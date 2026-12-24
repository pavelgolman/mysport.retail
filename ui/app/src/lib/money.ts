const formatter = new Intl.NumberFormat('uk-UA', { minimumFractionDigits: 0, maximumFractionDigits: 2 })

export function formatMoney(value: string | number | null | undefined, currencyLabel = 'грн') {
  const amount = Number(value ?? 0)
  return `${formatter.format(Number.isFinite(amount) ? amount : 0)}\u00a0${currencyLabel}`
}

export function productPhotos(product: { main_image: { id: number; url: string } | null; photos: { id: number; url: string }[] }) {
  const main = product.main_image
  return main ? [main, ...product.photos.filter((photo) => photo.id !== main.id)] : product.photos
}
