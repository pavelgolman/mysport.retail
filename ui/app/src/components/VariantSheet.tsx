import { useState } from 'react'
import type { ShopProduct } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { productPhotos } from '../lib/money'
import { Photo } from './Photo'
import { useMoney } from './Price'
import { Sheet } from './Sheet'
import { StockNote } from './StockNote'
import { VariantPicker } from './VariantPicker'

type VariantSheetProps = {
  product: ShopProduct
  open: boolean
  onClose: () => void
  initial: number | null
  submitLabel: string
  onSubmit: (stockId: number) => void
}

export function VariantSheet({ product, open, onClose, initial, submitLabel, onSubmit }: VariantSheetProps) {
  const { t } = useI18n()
  const money = useMoney()
  const [stockId, setStockId] = useState(initial)
  const stock = product.stocks.find((item) => item.id === stockId)

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t('product.choose')}
      footer={(
        <button
          type="button"
          className="btn primary wide"
          disabled={!stock || stock.left <= 0}
          onClick={() => {
            if (stock) onSubmit(stock.id)
            onClose()
          }}
        >
          {submitLabel}
        </button>
      )}
    >
      <div className="line-product">
        <span className="thumb"><Photo src={productPhotos(product)[0]?.url} /></span>
        <div>
          <strong className="price">{money(stock?.price ?? product.price)}</strong>
          <p>{product.name}</p>
          <StockNote left={stock?.left ?? 0} />
        </div>
      </div>
      <VariantPicker product={product} stockId={stockId} onChange={setStockId} />
    </Sheet>
  )
}
