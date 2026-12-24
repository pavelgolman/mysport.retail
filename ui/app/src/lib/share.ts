import { telegramBotFromLocation } from '../bot'
import { insideTelegram, telegramApp } from '../telegram'

/** Opens the Telegram chat picker, the system share sheet, or copies the link. Resolves to true when copied. */
export async function shareProduct(product: { id: number; name: string }): Promise<boolean> {
  const url = `https://t.me/${telegramBotFromLocation()}?startapp=product_${product.id}`
  if (insideTelegram()) {
    telegramApp()?.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(product.name)}`)
    return false
  }
  if (navigator.share) {
    await navigator.share({ title: product.name, url }).catch(() => undefined)
    return false
  }
  await navigator.clipboard.writeText(url)
  return true
}

/** `?startapp=product_12` and friends. */
export function pathFromStartParam(param: string | null) {
  const match = /^(product|category|order)_(\d+)$/.exec(param ?? '')
  if (!match) return param === 'cart' ? '/cart' : null
  const [, type, id] = match
  if (type === 'product') return `/products/${id}`
  if (type === 'order') return `/orders/${id}`
  return `/shop?category_id=${id}`
}
