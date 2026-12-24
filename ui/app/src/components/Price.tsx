import type { ShopProduct } from '@mysport/store-core'
import { useApp } from '../AppContext'
import { useI18n } from '../i18n/I18nContext'
import { formatMoney } from '../lib/money'
import { hasPriceRange } from '../lib/variants'

export function useMoney() {
  const { bootstrap } = useApp()
  return (value: string | number | null | undefined) => formatMoney(value, bootstrap?.currency_label)
}

export function ProductPrice({ product }: { product: ShopProduct }) {
  const { t } = useI18n()
  const money = useMoney()
  if (product.price === null) return null
  return <strong className="price">{hasPriceRange(product) ? <small>{t('from')} </small> : null}{money(product.price)}</strong>
}
