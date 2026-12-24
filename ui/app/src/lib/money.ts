export function formatMoney(value: string | number | null | undefined, currencyLabel = 'грн') {
  const amount = Number(value ?? 0)
  const formatted = new Intl.NumberFormat('uk-UA', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0)

  return `${formatted} ${currencyLabel}`
}

export function productImage(product: { main_image: { url: string } | null; photos: { url: string }[] }) {
  return product.main_image?.url ?? product.photos[0]?.url ?? 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 200"><rect width="160" height="200" fill="#1a1c22"/><path d="M36 132l28-34 20 24 18-20 24 30H36z" fill="#2a2d36"/><circle cx="60" cy="70" r="12" fill="#2a2d36"/></svg>')
}
