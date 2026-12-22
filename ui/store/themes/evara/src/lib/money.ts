export function formatMoney(value: string | number | null | undefined, currencyLabel = 'грн') {
  const amount = Number(value ?? 0)
  const formatted = new Intl.NumberFormat('uk-UA', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0)

  return `${formatted} ${currencyLabel}`
}

export function productImage(product: { main_image: { url: string } | null; photos: { url: string }[] }) {
  return product.main_image?.url ?? product.photos[0]?.url ?? 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" rx="16" fill="#f4f6fa"/><path d="M40 108l24-28 18 20 16-18 22 26H40z" fill="#d9e2ea"/><circle cx="62" cy="58" r="10" fill="#d9e2ea"/></svg>')
}
