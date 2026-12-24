import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import { Sheet } from '../ui/Sheet'
import { useUi } from '../ui/UiContext'
import { PurchasePanel } from './PurchasePanel'
import { Gallery } from './Gallery'

export function QuickView() {
  const { t } = useI18n()
  const { quickView, setQuickView } = useUi()

  return (
    <Sheet open={Boolean(quickView)} onClose={() => setQuickView(null)} placement="center" label={t('product.quick_view')} title={t('product.quick_view')} className="quick-sheet">
      {quickView ? (
        <div className="quick" key={quickView.id}>
          <Gallery product={quickView} compact />
          <div className="quick-info">
            <h2 className="h-display">{quickView.name}</h2>
            <PurchasePanel product={quickView} />
            <Link to={`/products/${quickView.id}`} className="link-arrow">{t('product.details')} →</Link>
          </div>
        </div>
      ) : null}
    </Sheet>
  )
}
