import type { ShopProduct } from '@mysport/store-core'
import { useApp } from '../AppContext'
import { useUi } from '../UiContext'
import { useI18n } from '../i18n/I18nContext'
import { shareProduct } from '../lib/share'
import { useGo } from '../lib/transition'
import { Icon } from './Icons'
import { Sheet } from './Sheet'

export function ProductMenu({ product, open, onClose }: { product: ShopProduct; open: boolean; onClose: () => void }) {
  const { t } = useI18n()
  const { go } = useGo()
  const { wishlist, compare } = useApp()
  const { quickAdd, toggleWish, toggleComparison, toast } = useUi()
  const wished = wishlist.some((item) => item.id === product.id)
  const compared = compare.some((item) => item.id === product.id)
  const then = (action: () => void) => () => {
    onClose()
    action()
  }

  return (
    <Sheet open={open} onClose={onClose} title={product.name}>
      <div className="menu">
        <button type="button" onClick={then(() => go(`/products/${product.id}`))}><Icon name="open" />{t('product.open')}</button>
        <button type="button" disabled={!product.in_stock} onClick={then(() => quickAdd(product))}><Icon name="bag" />{t('product.add')}</button>
        <button type="button" onClick={then(() => toggleWish(product))}><Icon name="heart" filled={wished} />{t(wished ? 'product.from_wishlist' : 'product.to_wishlist')}</button>
        <button type="button" onClick={then(() => toggleComparison(product))}><Icon name="compare" />{t(compared ? 'product.from_compare' : 'product.to_compare')}</button>
        <button type="button" onClick={then(() => void shareProduct(product).then((copied) => copied && toast({ text: t('link_copied') })))}><Icon name="share" />{t('product.share')}</button>
      </div>
    </Sheet>
  )
}
