import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { useApp } from '../AppContext'
import { CardSkeletons, Empty, LoadError } from '../components/Blocks'
import { CategorySheet } from '../components/CategorySheet'
import { FilterSheet } from '../components/FilterSheet'
import { Icon } from '../components/Icons'
import { useMoney } from '../components/Price'
import { ProductCard } from '../components/ProductCard'
import { Sheet } from '../components/Sheet'
import { useI18n } from '../i18n/I18nContext'
import { countFilters, NO_FILTERS, readFilters, SORTS, writeFilters, type CatalogFilters } from '../lib/catalog'
import { childCategories, rootCategories } from '../lib/categories'
import { setPrefs, usePrefs } from '../lib/prefs'
import { useProductPages } from '../lib/query'
import { useGo } from '../lib/transition'
import { hapticSelect } from '../telegram'

type Panel = 'categories' | 'filters' | 'sort' | null

export function ShopPage() {
  const { t, tn } = useI18n()
  const { go } = useGo()
  const money = useMoney()
  const { categories } = useApp()
  const { density } = usePrefs()
  const { state } = useLocation()
  const [params, setParams] = useSearchParams()
  const [panel, setPanel] = useState<Panel>(state?.categories ? 'categories' : null)
  const sentinel = useRef<HTMLDivElement>(null)
  const filters = useMemo(() => readFilters(params), [params])
  const { pages, error, loading, hasMore, loadMore, reload } = useProductPages(writeFilters(filters).toString())

  const category = categories.find((item) => String(item.id) === filters.category_id)
  const parent = category && categories.find((item) => item.id === category.parent_id)
  const children = category ? childCategories(categories, category.id) : rootCategories(categories)
  // On the deepest level show siblings, so switching never needs a step back.
  const quick = children.length > 0 ? children : category?.parent_id ? childCategories(categories, category.parent_id) : []
  const count = countFilters(filters)

  const apply = (next: Partial<CatalogFilters>) => {
    hapticSelect()
    setParams(writeFilters({ ...filters, ...next }), { replace: true })
  }

  useEffect(() => {
    const target = sentinel.current
    if (!target || !hasMore || loading || error) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && loadMore(), { rootMargin: '900px' })
    observer.observe(target)
    return () => observer.disconnect()
  }, [error, hasMore, loadMore, loading])

  const applied: { key: string; label: string; next: Partial<CatalogFilters> }[] = [
    ...(filters.in_stock ? [{ key: 'stock', label: t('shop.in_stock'), next: { in_stock: false } }] : []),
    ...(filters.price_min || filters.price_max ? [{
      key: 'price',
      label: [filters.price_min && t('shop.price_chip_from', { value: money(filters.price_min) }), filters.price_max && t('shop.price_chip_to', { value: money(filters.price_max) })].filter(Boolean).join(' '),
      next: { price_min: '', price_max: '' },
    }] : []),
    ...filters.colors.map((value) => ({ key: `c-${value}`, label: value, next: { colors: filters.colors.filter((item) => item !== value) } })),
    ...filters.sizes.map((value) => ({ key: `s-${value}`, label: value, next: { sizes: filters.sizes.filter((item) => item !== value) } })),
  ]

  return (
    <div className="screen shop">
      <header className="top root">
        <button type="button" className="title-pick" onClick={() => setPanel('categories')} aria-haspopup="dialog">
          <h1>{category?.name ?? t('shop.title')}</h1><Icon name="down" size={20} />
        </button>
        <button type="button" className="icon-btn" onClick={() => go('/search', { state: { q: filters.q } })} aria-label={t('search.title')}><Icon name="search" /></button>
      </header>

      {filters.q ? (
        <button type="button" className="query" onClick={() => apply({ q: '' })} aria-label={t('shop.remove_filter', { name: filters.q })}>
          «{filters.q}»<Icon name="close" size={16} />
        </button>
      ) : null}

      {quick.length > 0 ? (
        <div className="strip" key={filters.category_id}>
          {parent ? <button type="button" onClick={() => apply({ category_id: String(parent.id) })}><Icon name="back" size={16} />{parent.name}</button> : null}
          {quick.map((item) => (
            <button key={item.id} type="button" aria-pressed={String(item.id) === filters.category_id} onClick={() => apply({ category_id: String(item.id) })}>{item.name}</button>
          ))}
        </div>
      ) : null}

      <div className="tools">
        <button type="button" className={count > 0 ? 'on' : ''} onClick={() => setPanel('filters')} aria-label={count > 0 ? t('shop.filters_count', { count }) : t('shop.filters')}>
          <Icon name="filter" size={18} />{t('shop.filters')}{count > 0 ? <em>{count}</em> : null}
        </button>
        <button type="button" onClick={() => setPanel('sort')}><Icon name="sort" size={18} />{t(`shop.sorts.${filters.sort || 'new'}`)}</button>
        <button type="button" className="last" aria-label={t('shop.density')} onClick={() => { hapticSelect(); setPrefs({ density: density === 2 ? 3 : 2 }) }}>
          <Icon name={density === 2 ? 'cells3' : 'cells2'} size={20} />
        </button>
      </div>

      <div className="found">
        <p aria-live="polite">{pages ? tn('goods', pages.total) : '\u00a0'}</p>
        {applied.length > 0 ? (
          <div className="wrap">
            {applied.map((item) => (
              <button key={item.key} type="button" className="applied" onClick={() => apply(item.next)} aria-label={t('shop.remove_filter', { name: item.label })}>
                {item.label}<Icon name="close" size={14} />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {pages?.total === 0 ? (
        <Empty icon="search" title={filters.q && count === 0 ? t('search.empty', { q: filters.q }) : t('shop.empty')} hint={count > 0 ? t('shop.empty_hint') : t('search.empty_hint')} action={count > 0 ? { label: t('shop.reset'), run: () => apply(NO_FILTERS) } : { label: t('shop.pick_category'), run: () => setPanel('categories') }} />
      ) : (
        <div className={density === 3 ? 'grid dense' : 'grid'}>
          {pages?.items.map((product, index) => <ProductCard key={product.id} product={product} swipe compact={density === 3} eager={index < 4} />)}
          {(!pages && !error) || (hasMore && !error) ? <CardSkeletons count={pages ? 2 : 6} /> : null}
        </div>
      )}
      {error ? <LoadError onRetry={pages ? loadMore : reload} /> : null}
      <div ref={sentinel} />

      <CategorySheet open={panel === 'categories'} onClose={() => setPanel(null)} value={filters.category_id} onPick={(id) => apply({ category_id: id, ...NO_FILTERS })} />
      <FilterSheet open={panel === 'filters'} onClose={() => setPanel(null)} filters={filters} onApply={apply} />
      <Sheet open={panel === 'sort'} onClose={() => setPanel(null)} title={t('shop.sort')}>
        <div className="menu">
          {SORTS.map((sort) => (
            <button key={sort} type="button" aria-pressed={filters.sort === sort} onClick={() => { apply({ sort }); setPanel(null) }}>
              {t(`shop.sorts.${sort || 'new'}`)}{filters.sort === sort ? <Icon name="check" /> : null}
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  )
}
