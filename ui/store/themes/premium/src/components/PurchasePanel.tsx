import { useState } from 'react'
import { useShop, type ShopProduct } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { useVariants } from '../lib/variants'
import { useUi } from '../ui/UiContext'
import { Icon } from './Icons'
import { Price } from './Price'
import { QtyStepper } from './QtyStepper'
import { StockStatus } from './StockStatus'
import { VariantPicker } from './VariantPicker'

export function PurchasePanel({ product }: { product: ShopProduct }) {
  const { t } = useI18n()
  const { wishlist, compare } = useShop()
  const { add, wish, compareToggle, pendingAdd } = useUi()
  const variants = useVariants(product)
  const [qty, setQty] = useState(1)
  const stock = variants.stock
  const left = stock?.left ?? product.left
  const available = stock ? stock.left > 0 : product.in_stock
  const wished = wishlist.some((item) => item.id === product.id)
  const compared = compare.some((item) => item.id === product.id)
  const busy = pendingAdd === product.id

  return (
    <div className="purchase">
      <div className="purchase-price">
        {stock ? <Price value={stock.price} className="price-lg" /> : <Price product={product} className="price-lg" />}
        <StockStatus left={left} inStock={available} />
      </div>
      {variants.hasChoice ? <VariantPicker variants={variants} /> : null}
      <div className="purchase-actions">
        <QtyStepper value={Math.min(qty, Math.max(left, 1))} max={left} onChange={setQty} disabled={!available} />
        <button
          type="button"
          className={`btn btn-lg btn-grow${busy ? ' is-loading' : ''}`}
          disabled={!available || busy || (variants.hasChoice && !stock)}
          onClick={() => void add(product, Math.min(qty, left), stock?.id ?? product.default_stock_id)}
        >
          <Icon name="bag" size={18} />
          {available ? t('product.add_to_cart') : t('product.unavailable')}
        </button>
      </div>
      <div className="purchase-secondary">
        <button type="button" className={`btn btn-ghost${wished ? ' is-on' : ''}`} aria-pressed={wished} onClick={() => void wish(product)}>
          <Icon name="heart" size={18} />{wished ? t('product.wishlist_remove') : t('product.wishlist_add')}
        </button>
        <button type="button" className={`btn btn-ghost${compared ? ' is-on' : ''}`} aria-pressed={compared} onClick={() => void compareToggle(product)}>
          <Icon name="compare" size={18} />{compared ? t('product.compare_remove') : t('product.compare_add')}
        </button>
      </div>
    </div>
  )
}
