import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, useShop, type ProductListResponse, type ShopProduct } from '@mysport/store-core'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { EmptyState } from '../components/EmptyState'
import { Icon } from '../components/Icons'
import { ProductCard, ProductCardSkeleton } from '../components/ProductCard'
import { useI18n } from '../i18n/I18nContext'
import { buildCategoryTree, categoryAncestorIds, rootCategories, type CategoryNode } from '../lib/categories'
import { priceRange } from '../lib/money'
import { useCatalogPrefs } from '../lib/prefs'
import { productColors, productSizes } from '../lib/variants'
import { Sheet } from '../ui/Sheet'

const PAGE_SIZE = 48

type Refinements = {
  inStock: boolean
  colors: string[]
  sizes: string[]
  min: number | null
  max: number | null
}

function listParam(params: URLSearchParams, key: string) {
  return (params.get(key) ?? '').split(',').filter(Boolean)
}

function numberParam(params: URLSearchParams, key: string) {
  const value = Number(params.get(key))
  return params.get(key) && Number.isFinite(value) ? value : null
}

function applyRefinements(products: ShopProduct[], r: Refinements, skip?: 'colors' | 'sizes') {
  return products.filter((product) => {
    if (r.inStock && !product.in_stock) return false
    const { min, max } = priceRange(product)
    if (r.min !== null && max < r.min) return false
    if (r.max !== null && min > r.max) return false
    if (skip !== 'colors' && r.colors.length && !productColors(product).some((c) => r.colors.includes(c))) return false
    if (skip !== 'sizes' && r.sizes.length && !productSizes(product).some((s) => r.sizes.includes(s))) return false
    return true
  })
}

function facetCounts(products: ShopProduct[], pick: (product: ShopProduct) => string[]) {
  const counts = new Map<string, number>()
  for (const product of products) for (const value of pick(product)) counts.set(value, (counts.get(value) ?? 0) + 1)
  return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0], 'uk', { numeric: true }))
}

export function ShopPage() {
  const { t } = useI18n()
  const { categories } = useShop()
  const [params, setParams] = useSearchParams()
  const [prefs, setPrefs] = useCatalogPrefs()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [state, setState] = useState<{ key: string; items: ShopProduct[]; total: number; page: number; lastPage: number } | null>(null)
  const [loadingMore, setLoadingMore] = useState(false)

  const q = params.get('q') ?? ''
  const categoryId = params.get('category_id') ?? ''
  const sort = params.get('sort') ?? ''
  const refinements: Refinements = {
    inStock: params.has('stock') ? params.get('stock') === '1' : prefs.inStockOnly,
    colors: listParam(params, 'color'),
    sizes: listParam(params, 'size'),
    min: numberParam(params, 'min'),
    max: numberParam(params, 'max'),
  }

  const serverKey = new URLSearchParams({ ...(q ? { q } : {}), ...(categoryId ? { category_id: categoryId } : {}), ...(sort ? { sort } : {}), limit: String(PAGE_SIZE) }).toString()

  useEffect(() => {
    let cancelled = false
    api<ProductListResponse>(`/api/shop/products?${serverKey}`, { auth: false })
      .then((payload) => { if (!cancelled) setState({ key: serverKey, items: payload.data, total: payload.total, page: payload.current_page, lastPage: payload.last_page }) })
      .catch(() => { if (!cancelled) setState({ key: serverKey, items: [], total: 0, page: 1, lastPage: 1 }) })
    return () => { cancelled = true }
  }, [serverKey])

  const loading = state?.key !== serverKey
  const loaded = useMemo(() => (loading ? [] : state?.items ?? []), [loading, state])

  const loadMore = async () => {
    if (!state || state.page >= state.lastPage) return
    setLoadingMore(true)
    try {
      const payload = await api<ProductListResponse>(`/api/shop/products?${serverKey}&page=${state.page + 1}`, { auth: false })
      setState((current) => current && current.key === serverKey
        ? { ...current, items: [...current.items, ...payload.data.filter((p) => !current.items.some((i) => i.id === p.id))], page: payload.current_page, lastPage: payload.last_page }
        : current)
    } finally {
      setLoadingMore(false)
    }
  }

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === '') next.delete(key)
      else next.set(key, value)
    }
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const toggleIn = (key: 'color' | 'size', value: string) => {
    const current = listParam(params, key)
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
    update({ [key]: next.join(',') || null })
  }

  const setInStock = (value: boolean) => {
    setPrefs({ inStockOnly: value })
    update({ stock: value ? '1' : null })
  }

  const visible = applyRefinements(loaded, refinements)
  const colorFacets = facetCounts(applyRefinements(loaded, refinements, 'colors'), productColors)
  const sizeFacets = facetCounts(applyRefinements(loaded, refinements, 'sizes'), productSizes)

  const tree = useMemo(() => buildCategoryTree(categories), [categories])
  const current = categories.find((c) => String(c.id) === categoryId)
  const trail = current ? categoryAncestorIds(categories, current.id).map((id) => categories.find((c) => c.id === id)!).filter(Boolean) : []
  const findNode = (nodes: CategoryNode[]): CategoryNode | undefined => {
    for (const node of nodes) {
      if (String(node.id) === categoryId) return node
      const found = findNode(node.children)
      if (found) return found
    }
    return undefined
  }
  const currentNode = findNode(tree)
  const children = currentNode?.children ?? []

  const refining = refinements.inStock || refinements.colors.length > 0 || refinements.sizes.length > 0 || refinements.min !== null || refinements.max !== null
  const hasMore = Boolean(state && !loading && state.page < state.lastPage)
  const title = q ? t('shop.results_for', { q }) : current?.name ?? t('shop.all')

  const chips: { label: string; clear: () => void }[] = [
    ...(q ? [{ label: `«${q}»`, clear: () => update({ q: null }) }] : []),
    ...(current ? [{ label: current.name, clear: () => update({ category_id: null }) }] : []),
    ...(refinements.inStock ? [{ label: t('shop.in_stock_only'), clear: () => setInStock(false) }] : []),
    ...refinements.colors.map((c) => ({ label: c, clear: () => toggleIn('color', c) })),
    ...refinements.sizes.map((s) => ({ label: s, clear: () => toggleIn('size', s) })),
    ...(refinements.min !== null || refinements.max !== null
      ? [{ label: `${refinements.min ?? 0} – ${refinements.max ?? '∞'}`, clear: () => update({ min: null, max: null }) }]
      : []),
  ]

  const resetAll = () => {
    setPrefs({ inStockOnly: false })
    setParams(new URLSearchParams(sort ? { sort } : {}), { replace: true })
  }

  const filters = (
    <div className="filters">
      <FilterGroup title={t('shop.categories')}>
        <CategoryFilter tree={tree} activeId={categoryId} trail={trail.map((c) => c.id)} onSelect={(id) => update({ category_id: id ? String(id) : null })} />
      </FilterGroup>
      <FilterGroup title={t('shop.availability')}>
        <label className="switch">
          <input type="checkbox" checked={refinements.inStock} onChange={(e) => setInStock(e.target.checked)} />
          <span className="switch-ui" aria-hidden="true" />
          {t('shop.in_stock_only')}
        </label>
      </FilterGroup>
      <FilterGroup title={t('shop.price')}>
        <PriceFilter key={`${refinements.min}-${refinements.max}`} min={refinements.min} max={refinements.max} onApply={(min, max) => update({ min: min === null ? null : String(min), max: max === null ? null : String(max) })} />
      </FilterGroup>
      {colorFacets.length > 0 ? (
        <FilterGroup title={t('shop.colors')}>
          <div className="facet-list">
            {colorFacets.map(([value, count]) => (
              <label key={value} className="check">
                <input type="checkbox" checked={refinements.colors.includes(value)} onChange={() => toggleIn('color', value)} />
                <span>{value}</span><small>{count}</small>
              </label>
            ))}
          </div>
        </FilterGroup>
      ) : null}
      {sizeFacets.length > 0 ? (
        <FilterGroup title={t('shop.sizes')}>
          <div className="facet-chips">
            {sizeFacets.map(([value, count]) => (
              <button key={value} type="button" className={`chip${refinements.sizes.includes(value) ? ' is-selected' : ''}`} aria-pressed={refinements.sizes.includes(value)} onClick={() => toggleIn('size', value)}>
                {value}<small>{count}</small>
              </button>
            ))}
          </div>
        </FilterGroup>
      ) : null}
    </div>
  )

  return (
    <div className="container catalog">
      <header className="catalog-head">
        <Breadcrumbs items={[
          { label: t('shop.title'), to: '/shop' },
          ...trail.map((c) => ({ label: c.name, to: `/shop?category_id=${c.id}` })),
          ...(q ? [{ label: `«${q}»` }] : []),
        ]} />
        <h1 className="h-page">{title}</h1>
        {!loading ? <p className="muted">{t('shop.found', { count: state?.total ?? 0 })}</p> : <p className="muted">&nbsp;</p>}
        {children.length > 0 ? (
          <nav className="subcats" aria-label={t('shop.subcategories')}>
            {children.map((child) => (
              <Link key={child.id} to={`/shop?category_id=${child.id}`} className="subcat">
                <span className="subcat-media">{child.main_image ? <img src={child.main_image.url} alt="" loading="lazy" /> : <span>{child.name.slice(0, 1)}</span>}</span>
                <span>{child.name}</span>
              </Link>
            ))}
          </nav>
        ) : null}
      </header>

      <div className="catalog-layout">
        <aside className="catalog-aside only-desktop" aria-label={t('shop.filters')}>{filters}</aside>

        <section className="catalog-main" aria-busy={loading}>
          <div className="toolbar">
            <button type="button" className="btn btn-ghost btn-sm only-mobile-tablet" onClick={() => setFiltersOpen(true)}>
              <Icon name="filter" size={18} />{t('shop.filters')}{chips.length ? <span className="pill">{chips.length}</span> : null}
            </button>
            <label className="select">
              <span className="sr-only">{t('shop.sort')}</span>
              <select value={sort} onChange={(e) => update({ sort: e.target.value || null })}>
                <option value="">{t('shop.sort_new')}</option>
                <option value="price_asc">{t('shop.sort_price_asc')}</option>
                <option value="price_desc">{t('shop.sort_price_desc')}</option>
              </select>
              <Icon name="chevronDown" size={16} />
            </label>
            <div className="toolbar-spacer" />
            <div className="segmented" role="group" aria-label={t('shop.density')}>
              <button type="button" aria-pressed={prefs.view === 'grid' && prefs.density === 'comfortable'} onClick={() => setPrefs({ view: 'grid', density: 'comfortable' })} aria-label={t('shop.density_comfortable')} title={t('shop.density_comfortable')}>
                <Icon name="grid" size={18} />
              </button>
              <button type="button" className="only-tablet-up" aria-pressed={prefs.view === 'grid' && prefs.density === 'compact'} onClick={() => setPrefs({ view: 'grid', density: 'compact' })} aria-label={t('shop.density_compact')} title={t('shop.density_compact')}>
                <Icon name="catalog" size={18} />
              </button>
              <button type="button" aria-pressed={prefs.view === 'list'} onClick={() => setPrefs({ view: 'list' })} aria-label={t('shop.view_list')} title={t('shop.view_list')}>
                <Icon name="list" size={18} />
              </button>
            </div>
          </div>

          {chips.length > 0 ? (
            <div className="chips-row">
              {chips.map((chip) => (
                <button key={chip.label} type="button" className="filter-chip" onClick={chip.clear} aria-label={t('shop.remove_filter', { name: chip.label })}>
                  {chip.label}<Icon name="close" size={14} />
                </button>
              ))}
              <button type="button" className="link-btn" onClick={resetAll}>{t('shop.reset')}</button>
            </div>
          ) : null}

          {loading ? (
            <div className={`grid-products is-${prefs.view} is-${prefs.density}`}>
              {Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : visible.length === 0 ? (
            q && !refining ? (
              <EmptyState icon="search" title={t('shop.empty_search', { q })} text={t('shop.empty_search_hint')}>
                <button type="button" className="btn btn-ghost" onClick={() => update({ q: null })}>{t('shop.clear_search')}</button>
                {rootCategories(categories).slice(0, 4).map((c) => <Link key={c.id} to={`/shop?category_id=${c.id}`} className="btn btn-ghost">{c.name}</Link>)}
              </EmptyState>
            ) : (
              <EmptyState icon="filter" title={t('shop.empty')} text={hasMore ? t('shop.partial') : t('shop.empty_hint')}>
                {hasMore ? <button type="button" className="btn btn-ghost" onClick={() => void loadMore()} disabled={loadingMore}>{t('shop.load_more')}</button> : null}
                <button type="button" className="btn" onClick={resetAll}>{t('shop.reset')}</button>
              </EmptyState>
            )
          ) : (
            <div className={`grid-products is-${prefs.view} is-${prefs.density}`}>
              {visible.map((product, i) => <ProductCard key={product.id} product={product} priority={i < 4} />)}
            </div>
          )}

          {!loading && state && state.total > 0 ? (
            <div className="pager">
              <p className="muted">{t('shop.shown', { shown: loaded.length, total: state.total })}</p>
              <progress max={state.total} value={loaded.length} aria-hidden="true" />
              {hasMore ? (
                <button type="button" className={`btn btn-ghost${loadingMore ? ' is-loading' : ''}`} onClick={() => void loadMore()} disabled={loadingMore}>{t('shop.load_more')}</button>
              ) : null}
              {refining && hasMore && visible.length > 0 ? <p className="muted small">{t('shop.partial')}</p> : null}
            </div>
          ) : null}
        </section>
      </div>

      <Sheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        placement="bottom"
        label={t('shop.filters')}
        title={t('shop.filters')}
        footer={(
          <div className="sheet-actions">
            <button type="button" className="btn btn-ghost" onClick={resetAll}>{t('shop.reset')}</button>
            <button type="button" className="btn btn-grow" onClick={() => setFiltersOpen(false)}>{t('shop.show_results', { count: visible.length })}</button>
          </div>
        )}
      >
        {filters}
      </Sheet>
    </div>
  )
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="filter-group" open>
      <summary><span>{title}</span><Icon name="chevronDown" size={16} /></summary>
      <div className="filter-body">{children}</div>
    </details>
  )
}

function CategoryFilter({ tree, activeId, trail, onSelect }: { tree: CategoryNode[]; activeId: string; trail: number[]; onSelect: (id: number | null) => void }) {
  const { t } = useI18n()
  const render = (nodes: CategoryNode[], depth: number) => (
    <ul className={depth ? 'cat-sub' : 'cat-list'}>
      {nodes.map((node) => {
        const open = trail.includes(node.id)
        return (
          <li key={node.id}>
            <button type="button" className={String(node.id) === activeId ? 'is-active' : ''} aria-current={String(node.id) === activeId ? 'true' : undefined} onClick={() => onSelect(node.id)}>
              <span>{node.name}</span>
              {typeof node.products_count === 'number' ? <small>{node.products_count}</small> : null}
            </button>
            {open && node.children.length ? render(node.children, depth + 1) : null}
          </li>
        )
      })}
    </ul>
  )

  return (
    <div className="cat-filter">
      <button type="button" className={!activeId ? 'is-active' : ''} onClick={() => onSelect(null)}><span>{t('shop.all')}</span></button>
      {render(tree, 0)}
    </div>
  )
}

function PriceFilter({ min, max, onApply }: { min: number | null; max: number | null; onApply: (min: number | null, max: number | null) => void }) {
  const { t } = useI18n()
  const [from, setFrom] = useState(min === null ? '' : String(min))
  const [to, setTo] = useState(max === null ? '' : String(max))
  const apply = () => onApply(from ? Number(from) : null, to ? Number(to) : null)

  return (
    <form className="price-filter" onSubmit={(e) => { e.preventDefault(); apply() }}>
      <label><span>{t('shop.price_min')}</span><input type="number" inputMode="numeric" min={0} value={from} onChange={(e) => setFrom(e.target.value)} onBlur={apply} /></label>
      <span aria-hidden="true">—</span>
      <label><span>{t('shop.price_max')}</span><input type="number" inputMode="numeric" min={0} value={to} onChange={(e) => setTo(e.target.value)} onBlur={apply} /></label>
    </form>
  )
}
