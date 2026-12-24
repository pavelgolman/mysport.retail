import { useI18n } from '../i18n/I18nContext'
import { swatchColor, type useVariants } from '../lib/variants'

type Variants = ReturnType<typeof useVariants>

/** Colour + size choice. Unavailable options stay visible but struck through. */
export function VariantPicker({ variants, compact = false }: { variants: Variants; compact?: boolean }) {
  const { t } = useI18n()
  const { colors, sizes, color, size, pickColor, pickSize, colorAvailable, sizeAvailable } = variants

  return (
    <div className={`variants${compact ? ' is-compact' : ''}`}>
      {colors.length > 0 ? (
        <fieldset className="variant-group">
          <legend>{t('product.color')}{!compact && color ? <span>: {color}</span> : null}</legend>
          <div className="variant-options">
            {colors.map((value) => {
              const swatch = swatchColor(value)
              const available = colorAvailable(value)
              return (
                <button
                  key={value}
                  type="button"
                  className={`chip${swatch ? ' chip-swatch' : ''}${color === value ? ' is-selected' : ''}${available ? '' : ' is-unavailable'}`}
                  aria-pressed={color === value}
                  aria-label={available ? value : `${value} — ${t('product.unavailable')}`}
                  title={value}
                  onClick={() => pickColor(value)}
                >
                  {swatch ? <i style={{ background: swatch }} /> : null}
                  {swatch && compact ? null : <span>{value}</span>}
                </button>
              )
            })}
          </div>
        </fieldset>
      ) : null}
      {sizes.length > 0 ? (
        <fieldset className="variant-group">
          <legend>{t('product.size')}{!compact && size ? <span>: {size}</span> : null}</legend>
          <div className="variant-options">
            {sizes.map((value) => {
              const available = sizeAvailable(value)
              return (
                <button
                  key={value}
                  type="button"
                  className={`chip${size === value ? ' is-selected' : ''}${available ? '' : ' is-unavailable'}`}
                  aria-pressed={size === value}
                  aria-label={available ? value : `${value} — ${t('product.unavailable')}`}
                  onClick={() => pickSize(value)}
                >
                  <span>{value}</span>
                </button>
              )
            })}
          </div>
        </fieldset>
      ) : null}
    </div>
  )
}
