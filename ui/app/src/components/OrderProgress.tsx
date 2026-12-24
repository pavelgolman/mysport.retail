import { useI18n } from '../i18n/I18nContext'
import type { OrderStatus } from '../types'
import { Icon } from './Icons'

const STEPS = ['new', 'processing', 'done'] as const

export function OrderProgress({ status }: { status: OrderStatus }) {
  const { t } = useI18n()
  if (status === 'cancelled') return <p className="cancelled"><Icon name="close" size={20} />{t('orders.status.cancelled')}</p>
  const current = STEPS.indexOf(status)
  return (
    <ol className="progress">
      {STEPS.map((step, index) => (
        <li key={step} className={index <= current ? 'reached' : ''} aria-current={index === current ? 'step' : undefined}>
          <i>{index < current || status === 'done' ? <Icon name="check" size={14} /> : null}</i>{t(`orders.status.${step}`)}
        </li>
      ))}
    </ol>
  )
}
