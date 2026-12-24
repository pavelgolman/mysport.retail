import { useShop } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { Price } from './Price'

export function CartSummary({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n()
  const { cart } = useShop()

  return (
    <dl className={`summary-list${compact ? ' is-compact' : ''}`}>
      <div><dt>{t('cart.subtotal', { count: cart?.count ?? 0 })}</dt><dd><Price value={cart?.subtotal} /></dd></div>
      <div><dt>{t('cart.shipping')}</dt><dd className="muted">{t('cart.shipping_value')}</dd></div>
      <div className="summary-total"><dt>{t('cart.total')}</dt><dd><Price value={cart?.subtotal} /></dd></div>
    </dl>
  )
}
