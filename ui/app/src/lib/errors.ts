/** The API answers in English. Known messages become a translation key, the rest a general one. */
export function errorText(error: unknown, t: (path: string, vars?: Record<string, string>) => string) {
  const message = error instanceof Error ? error.message : ''
  const named = /^Not enough stock for (?!this product)(.+)\.$/.exec(message)
  if (named) return t('errors.stock_named', { name: named[1] })
  if (message.startsWith('Not enough stock')) return t('errors.stock')
  if (message.startsWith('Compare list')) return t('errors.compare_limit')
  if (message.startsWith('Cart is empty')) return t('errors.cart_empty')
  return t('errors.generic')
}
