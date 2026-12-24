import { useI18n } from '../i18n/I18nContext'

export function StockNote({ left }: { left: number }) {
  const { t } = useI18n()
  if (left <= 0) return <span className="stock out">{t('product.out_of_stock')}</span>
  if (left <= 3) return <span className="stock low">{t('product.low_stock', { count: left })}</span>
  return <span className="stock">{t('product.in_stock')}</span>
}
