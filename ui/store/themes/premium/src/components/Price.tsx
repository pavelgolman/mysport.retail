import type { ShopProduct } from '@mysport/store-core'
import { useShop } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { formatMoney, priceRange } from '../lib/money'

export function Price({ product, value, className = '' }: { product?: ShopProduct; value?: string | number | null; className?: string }) {
  const { t } = useI18n()
  const { bootstrap } = useShop()
  const label = bootstrap?.currency_label

  if (value !== undefined || !product) {
    return <span className={`price ${className}`}>{formatMoney(value, label)}</span>
  }

  const { min, max } = priceRange(product)
  return (
    <span className={`price ${className}`}>
      {max > min ? <small>{t('product.from')} </small> : null}
      {formatMoney(min, label)}
    </span>
  )
}
