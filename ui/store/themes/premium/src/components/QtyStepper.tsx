import { useI18n } from '../i18n/I18nContext'
import { Icon } from './Icons'

export function QtyStepper({ value, max, onChange, size = 'md', disabled = false }: {
  value: number
  max?: number
  onChange: (value: number) => void
  size?: 'sm' | 'md'
  disabled?: boolean
}) {
  const { t } = useI18n()
  const limit = max && max > 0 ? max : 999

  return (
    <div className={`stepper stepper-${size}`} role="group" aria-label={t('product.quantity')}>
      <button type="button" onClick={() => onChange(Math.max(1, value - 1))} disabled={disabled || value <= 1} aria-label={t('product.decrease')}>
        <Icon name="minus" size={16} />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={limit}
        value={value}
        disabled={disabled}
        aria-label={t('product.quantity')}
        onChange={(event) => {
          const next = Math.floor(Number(event.target.value))
          if (Number.isFinite(next) && next >= 1) onChange(Math.min(next, limit))
        }}
      />
      <button type="button" onClick={() => onChange(Math.min(limit, value + 1))} disabled={disabled || value >= limit} aria-label={t('product.increase')}>
        <Icon name="plus" size={16} />
      </button>
    </div>
  )
}
