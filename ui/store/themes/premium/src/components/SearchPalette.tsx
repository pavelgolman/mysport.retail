import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, useShop, type ProductListResponse, type ShopProduct } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { productImage } from '../lib/money'
import { clearSearches, rememberSearch, useRecentSearches, useRecentlyViewed } from '../lib/recent'
import { Sheet } from '../ui/Sheet'
import { useUi } from '../ui/UiContext'
import { Icon } from './Icons'
import { Price } from './Price'

type Item =
  | { kind: 'product'; key: string; product: ShopProduct }
  | { kind: 'category'; key: string; id: number; name: string; count?: number }
  | { kind: 'query'; key: string; query: string }

function Highlight({ text, query }: { text: string; query: string }) {
  const index = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1
  if (index < 0) return <>{text}</>
  return <>{text.slice(0, index)}<mark>{text.slice(index, index + query.length)}</mark>{text.slice(index + query.length)}</>
}

/** Command-palette style search with instant suggestions. */
export function SearchPalette() {
  const { t } = useI18n()
  const { categories } = useShop()
  const { searchOpen, setSearchOpen } = useUi()
  const navigate = useNavigate()
  const recentSearches = useRecentSearches()
  const viewed = useRecentlyViewed()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<{ q: string; items: ShopProduct[]; total: number } | null>(null)
  const [activeState, setActiveState] = useState({ key: '', index: 0 })
  const listRef = useRef<HTMLDivElement>(null)
  const trimmed = query.trim()

  useEffect(() => {
    if (trimmed.length < 2) return
    let cancelled = false
    const timer = window.setTimeout(() => {
      api<ProductListResponse>(`/api/shop/products?${new URLSearchParams({ q: trimmed, limit: '6' })}`, { auth: false })
        .then((payload) => { if (!cancelled) setResults({ q: trimmed, items: payload.data, total: payload.total }) })
        .catch(() => { if (!cancelled) setResults({ q: trimmed, items: [], total: 0 }) })
    }, 180)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [trimmed])

  const matchedCategories = useMemo(() => {
    if (trimmed.length < 2) return []
    const needle = trimmed.toLowerCase()
    return categories.filter((category) => category.name.toLowerCase().includes(needle)).slice(0, 4)
  }, [categories, trimmed])

  const popular = useMemo(
    () => [...categories].filter((c) => !c.parent_id).sort((a, b) => (b.products_count ?? 0) - (a.products_count ?? 0)).slice(0, 6),
    [categories],
  )

  const loading = trimmed.length >= 2 && results?.q !== trimmed
  const products = trimmed.length >= 2 && results?.q === trimmed ? results.items : []

  const items: Item[] = trimmed.length >= 2
    ? [
        ...matchedCategories.map((c): Item => ({ kind: 'category', key: `c${c.id}`, id: c.id, name: c.name, count: c.products_count })),
        ...products.map((product): Item => ({ kind: 'product', key: `p${product.id}`, product })),
        { kind: 'query', key: 'all', query: trimmed },
      ]
    : [
        ...recentSearches.map((q): Item => ({ kind: 'query', key: `q${q}`, query: q })),
        ...viewed.slice(0, 4).map((product): Item => ({ kind: 'product', key: `v${product.id}`, product })),
        ...popular.map((c): Item => ({ kind: 'category', key: `pc${c.id}`, id: c.id, name: c.name, count: c.products_count })),
      ]

  const activeKey = `${trimmed}|${results?.q ?? ''}|${results?.items.length ?? 0}`
  const active = activeState.key === activeKey ? activeState.index : 0
  const setActive = (index: number) => setActiveState({ key: activeKey, index })

  const close = () => {
    setSearchOpen(false)
    setQuery('')
    setResults(null)
  }

  const go = (item: Item) => {
    if (trimmed) rememberSearch(trimmed)
    close()
    if (item.kind === 'product') navigate(`/products/${item.product.id}`)
    else if (item.kind === 'category') navigate(`/shop?category_id=${item.id}`)
    else {
      rememberSearch(item.query)
      navigate(`/shop?q=${encodeURIComponent(item.query)}`)
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const next = (active + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % Math.max(items.length, 1)
      setActive(next)
      listRef.current?.querySelector(`[data-index="${next}"]`)?.scrollIntoView({ block: 'nearest' })
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (items[active]) go(items[active])
      else if (trimmed) go({ kind: 'query', key: 'all', query: trimmed })
    }
  }

  let index = -1
  const row = (item: Item, content: ReactNode) => {
    index += 1
    const current = index
    return (
      <li key={item.key} role="option" id={`sr-${current}`} aria-selected={current === active}>
        <button type="button" data-index={current} className={`sr-item${current === active ? ' is-active' : ''}`} onMouseMove={() => setActive(current)} onClick={() => go(item)}>
          {content}
        </button>
      </li>
    )
  }

  const renderGroup = (title: string, group: Item[], action?: ReactNode) => group.length ? (
    <section className="sr-group">
      <div className="sr-group-head"><h3>{title}</h3>{action}</div>
      <ul role="listbox" aria-label={title}>
        {group.map((item) => {
          if (item.kind === 'product') {
            return row(item, <>
              <img src={productImage(item.product)} alt="" />
              <span className="sr-text"><strong><Highlight text={item.product.name} query={trimmed} /></strong><small>{item.product.categories[0]?.name}</small></span>
              <Price product={item.product} />
            </>)
          }
          if (item.kind === 'category') {
            return row(item, <>
              <span className="sr-icon"><Icon name="catalog" size={18} /></span>
              <span className="sr-text"><strong><Highlight text={item.name} query={trimmed} /></strong></span>
              {typeof item.count === 'number' ? <small className="muted">{item.count}</small> : null}
            </>)
          }
          return row(item, <>
            <span className="sr-icon"><Icon name={item.key === 'all' ? 'arrowRight' : 'clock'} size={18} /></span>
            <span className="sr-text"><strong>{item.key === 'all' ? t('search.see_all', { q: item.query }) : item.query}</strong></span>
          </>)
        })}
      </ul>
    </section>
  ) : null

  const groups = trimmed.length >= 2
    ? <>
        {renderGroup(t('search.categories'), items.filter((i) => i.kind === 'category'))}
        {renderGroup(t('search.products'), items.filter((i) => i.kind === 'product'))}
        {!loading && products.length === 0 && matchedCategories.length === 0 ? (
          <div className="sr-empty"><strong>{t('search.nothing', { q: trimmed })}</strong><p className="muted">{t('search.nothing_hint')}</p></div>
        ) : null}
        {renderGroup('', items.filter((i) => i.kind === 'query'))}
      </>
    : <>
        {renderGroup(t('search.recent_searches'), items.filter((i) => i.kind === 'query'),
          <button type="button" className="link-btn" onClick={clearSearches}>{t('search.clear_recent')}</button>)}
        {renderGroup(t('search.recently_viewed'), items.filter((i) => i.kind === 'product'))}
        {renderGroup(t('search.popular'), items.filter((i) => i.kind === 'category'))}
      </>

  return (
    <Sheet open={searchOpen} onClose={close} placement="top" label={t('search.open')} className="search-sheet">
      <div className="sr-field">
        <Icon name="search" />
        <input
          autoFocus
          type="search"
          enterKeyHint="search"
          role="combobox"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-activedescendant={items.length ? `sr-${active}` : undefined}
          placeholder={t('search.placeholder')}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onKeyDown}
        />
        {loading ? <span className="spinner-sm" aria-hidden="true" /> : null}
        <button type="button" className="sr-esc" onClick={close}>Esc</button>
      </div>
      <div className="sr-results" ref={listRef}>{groups}</div>
      <div className="sr-foot only-desktop">{t('search.keys')}</div>
    </Sheet>
  )
}
