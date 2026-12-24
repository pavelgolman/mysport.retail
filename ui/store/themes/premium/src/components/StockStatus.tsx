import { useI18n } from '../i18n/I18nContext'

export function StockStatus({ left, inStock = left > 0 }: { left: number; inStock?: boolean }) {
  const { t } = useI18n()
  const tone = !inStock ? 'out' : left <= 3 ? 'low' : 'in'
  const label = !inStock ? t('product.out_of_stock') : left <= 3 ? t('product.low_stock', { count: left }) : t('product.in_stock')
  return <span className={`stock stock-${tone}`}><i aria-hidden="true" />{label}</span>
}
