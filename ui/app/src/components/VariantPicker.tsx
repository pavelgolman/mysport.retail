import type { ShopProduct } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { findStock, productColors, productSizes } from '../lib/variants'
import { hapticSelect } from '../telegram'

type VariantPickerProps = { product: ShopProduct; stockId: number | null; onChange: (stockId: number) => void }

export function VariantPicker({ product, stockId, onChange }: VariantPickerProps) {
  const { t } = useI18n()
  const colors = productColors(product)
  const sizes = productSizes(product)
  const selected = product.stocks.find((stock) => stock.id === stockId)

  const pick = (stock: ReturnType<typeof findStock>) => {
    if (!stock) return
    hapticSelect()
    onChange(stock.id)
  }

  return (
    <>
      {colors.length > 0 ? (
        <fieldset className="options">
          <legend>{t('product.color')}</legend>
          <div className="wrap">
            {colors.map((color) => {
              // Keep the size when this colour has it in stock, otherwise move to one that is available.
              const same = selected ? findStock(product, { color, size: selected.size }) : undefined
              const any = findStock(product, { color })
              return (
                <button key={color} type="button" className="option" aria-pressed={selected?.color === color} disabled={!any || any.left <= 0} onClick={() => pick(same && same.left > 0 ? same : any)}>
                  {color}
                </button>
              )
            })}
          </div>
        </fieldset>
      ) : null}
      {sizes.length > 0 ? (
        <fieldset className="options">
          <legend>{t('product.size')}</legend>
          <div className="wrap">
            {sizes.map((size) => {
              const stock = findStock(product, colors.length > 0 && selected ? { size, color: selected.color } : { size })
              return (
                <button key={size} type="button" className="option" aria-pressed={selected?.size === size} disabled={!stock || stock.left <= 0} onClick={() => pick(stock)}>
                  {size}
                </button>
              )
            })}
          </div>
        </fieldset>
      ) : null}
    </>
  )
}
