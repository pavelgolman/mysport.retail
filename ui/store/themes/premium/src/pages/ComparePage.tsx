import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useShop, type ShopProduct } from '@mysport/store-core'
import { EmptyState } from '../components/EmptyState'
import { Icon } from '../components/Icons'
import { Price } from '../components/Price'
import { StockStatus } from '../components/StockStatus'
import { useI18n } from '../i18n/I18nContext'
import { productImage } from '../lib/money'
import { productColors, productSizes } from '../lib/variants'
import { useUi } from '../ui/UiContext'

type Row = { key: string; label: string; value: (p: ShopProduct) => string; render?: (p: ShopProduct) => ReactNode }

export function ComparePage() {
  const { t } = useI18n()
  const { compare, listsReady } = useShop()
  const { compareToggle, add, pendingAdd } = useUi()
  const [onlyDiff, setOnlyDiff] = useState(false)

  if (!listsReady) return <div className="container page-pad"><div className="skeleton" style={{ height: 320 }} /></div>

  if (compare.length === 0) {
    return (
      <div className="container page-pad">
        <h1 className="h-page">{t('compare.title')}</h1>
        <EmptyState icon="compare" title={t('compare.empty')} text={t('compare.empty_text')}>
          <Link to="/shop" className="btn">{t('cart.to_catalog')}</Link>
        </EmptyState>
      </div>
    )
  }

  const rows: Row[] = [
    { key: 'price', label: t('compare.price'), value: (p) => p.price ?? '', render: (p) => <Price product={p} /> },
    { key: 'category', label: t('compare.category'), value: (p) => p.categories.map((c) => c.name).join(', ') || '—' },
    { key: 'stock', label: t('compare.availability'), value: (p) => `${p.in_stock}-${p.left}`, render: (p) => <StockStatus left={p.left} inStock={p.in_stock} /> },
    { key: 'colors', label: t('compare.colors'), value: (p) => productColors(p).join(', ') || '—' },
    { key: 'sizes', label: t('compare.sizes'), value: (p) => productSizes(p).join(', ') || '—' },
    { key: 'variants', label: t('compare.variants'), value: (p) => String(p.stocks.length) },
    { key: 'description', label: t('compare.description'), value: (p) => p.description ?? '—', render: (p) => <span className="clamp-4">{p.description || '—'}</span> },
  ]
  const shown = onlyDiff && compare.length > 1 ? rows.filter((row) => new Set(compare.map(row.value)).size > 1) : rows

  return (
    <div className="container page-pad">
      <div className="page-title-row">
        <h1 className="h-page">{t('compare.title')} <span className="muted">{compare.length}</span></h1>
        {compare.length > 1 ? (
          <label className="switch">
            <input type="checkbox" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} />
            <span className="switch-ui" aria-hidden="true" />{t('compare.only_diff')}
          </label>
        ) : null}
      </div>
      <div className="compare-scroll" tabIndex={0} role="region" aria-label={t('compare.title')}>
        <table className="compare" style={{ ['--cols' as string]: compare.length }}>
          <thead>
            <tr>
              <th scope="col"><span className="sr-only">{t('compare.photo')}</span></th>
              {compare.map((product) => (
                <th key={product.id} scope="col">
                  <div className="compare-head">
                    <button type="button" className="icon-btn compare-remove" onClick={() => void compareToggle(product)} aria-label={`${t('compare.remove')}: ${product.name}`}><Icon name="close" size={16} /></button>
                    <Link to={`/products/${product.id}`}><img src={productImage(product)} alt="" loading="lazy" /></Link>
                    <Link to={`/products/${product.id}`} className="compare-name">{product.name}</Link>
                    {product.in_stock && product.stocks.length <= 1 ? (
                      <button type="button" className="btn btn-sm" disabled={pendingAdd === product.id} onClick={() => void add(product, 1, product.default_stock_id)}>{t('product.add_short')}</button>
                    ) : (
                      <Link to={`/products/${product.id}`} className="btn btn-sm btn-ghost">{product.in_stock ? t('product.choose_variant') : t('product.details')}</Link>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.key}>
                <th scope="row">{row.label}</th>
                {compare.map((product) => <td key={product.id}>{row.render ? row.render(product) : row.value(product)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
