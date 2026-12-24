import { useI18n } from '../i18n/I18nContext'
import { hapticSelect } from '../telegram'
import { Icon } from './Icons'

type StepperProps = { value: number; max: number; onChange: (value: number) => void; onRemove: () => void }

export function Stepper({ value, max, onChange, onRemove }: StepperProps) {
  const { t } = useI18n()
  // When stock has dropped below the chosen quantity, one tap goes straight to what is left.
  const lower = Math.min(value - 1, max)
  const step = (next: number) => {
    hapticSelect()
    if (next < 1) onRemove()
    else onChange(next)
  }

  return (
    <div className="stepper" role="group" aria-label={t('qty.value', { count: value })}>
      <button type="button" onClick={() => step(lower)} aria-label={t(lower > 0 ? 'qty.minus' : 'cart.remove')}>
        <Icon name={lower > 0 ? 'minus' : 'trash'} size={18} />
      </button>
      <span key={value} aria-live="polite">{value}</span>
      <button type="button" onClick={() => step(value + 1)} disabled={value >= max} aria-label={t('qty.plus')}>
        <Icon name="plus" size={18} />
      </button>
    </div>
  )
}
