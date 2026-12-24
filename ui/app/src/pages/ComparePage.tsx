import { useState } from 'react'
import type { ShopProduct } from '@mysport/store-core'
import { useApp } from '../AppContext'
import { useUi } from '../UiContext'
import { CardSkeletons, Empty, TopBar } from '../components/Blocks'
import { Icon } from '../components/Icons'
import { useMoney } from '../components/Price'
import { ProductCard } from '../components/ProductCard'
import { useI18n } from '../i18n/I18nContext'
import { useGo } from '../lib/transition'
import { productColors, productSizes } from '../lib/variants'

export function ComparePage() {
  const { t } = useI18n()
  const { go } = useGo()
  const money = useMoney()
  const { compare, listsReady } = useApp()
  const { toggleComparison } = useUi()
  const [onlyDifferent, setOnlyDifferent] = useState(false)

  if (!listsReady) return <div className="screen"><TopBar title={t('compare.title')} /><div className="grid"><CardSkeletons count={2} /></div></div>
  if (compare.length === 0) {
    return <div className="screen"><TopBar title={t('compare.title')} /><Empty icon="compare" title={t('compare.empty')} hint={t('compare.empty_hint')} action={{ label: t('cart.continue'), run: () => go('/shop', { kind: 'tab' }) }} /></div>
  }

  const rows: { key: string; value: (product: ShopProduct) => string }[] = [
    { key: 'price', value: (product) => (product.price === null ? '—' : money(product.price)) },
    { key: 'stock', value: (product) => t(product.in_stock ? 'product.in_stock' : 'product.out_of_stock') },
    { key: 'colors', value: (product) => productColors(product).join(', ') || '—' },
    { key: 'sizes', value: (product) => productSizes(product).join(', ') || '—' },
    { key: 'category', value: (product) => product.categories.map((category) => category.name).join(', ') || '—' },
    { key: 'description', value: (product) => product.description || '—' },
  ]
  const shown = onlyDifferent && compare.length > 1 ? rows.filter((row) => new Set(compare.map(row.value)).size > 1) : rows

  return (
    <div className="screen">
      <TopBar title={t('compare.title')} />
      {compare.length > 1 ? (
        <label className="switch-row">{t('compare.differences')}<input type="checkbox" role="switch" checked={onlyDifferent} onChange={(event) => setOnlyDifferent(event.target.checked)} /></label>
      ) : null}
      <div className="compare" tabIndex={0} role="region" aria-label={t('compare.title')}>
        <table>
          <thead>
            <tr>
              {compare.map((product) => (
                <th key={product.id} scope="col">
                  <ProductCard product={product} />
                  <button type="button" className="link" onClick={() => toggleComparison(product)}><Icon name="close" size={16} />{t('cart.remove')}</button>
                </th>
              ))}
            </tr>
          </thead>
          {shown.map((row) => (
            <tbody key={row.key}>
              <tr><th colSpan={compare.length} scope="rowgroup"><span>{t(`compare.${row.key}`)}</span></th></tr>
              <tr>{compare.map((product) => <td key={product.id}>{row.value(product)}</td>)}</tr>
            </tbody>
          ))}
        </table>
      </div>
      {shown.length === 0 ? <p className="muted">{t('compare.same')}</p> : null}
    </div>
  )
}
