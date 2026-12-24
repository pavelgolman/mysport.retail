import { useState } from 'react'
import type { ProductListResponse } from '@mysport/store-core'
import { useApp } from '../AppContext'
import { useI18n } from '../i18n/I18nContext'
import { countFilters, NO_FILTERS, writeFilters, type CatalogFilters } from '../lib/catalog'
import { useQuery } from '../lib/query'
import { useDebounced } from '../lib/useDebounced'
import { sortSizes } from '../lib/variants'
import { hapticSelect } from '../telegram'
import type { CatalogFacets } from '../types'
import { Sheet } from './Sheet'

type FilterSheetProps = { open: boolean; onClose: () => void; filters: CatalogFilters; onApply: (filters: CatalogFilters) => void }

const toggle = (list: string[], value: string) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value])

export function FilterSheet({ open, onClose, filters, onApply }: FilterSheetProps) {
  const { t, tn } = useI18n()
  const { bootstrap } = useApp()
  const [draft, setDraft] = useState(filters)
  const [wasOpen, setWasOpen] = useState(open)
  // Every opening starts from what is applied now, including chips removed on the page.
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setDraft(filters)
  }

  const scope = writeFilters({ ...filters, ...NO_FILTERS, sort: '' }).toString()
  const facets = useQuery<CatalogFacets>(open ? `/api/shop/products/filters?${scope}` : null).data
  const settled = useDebounced(writeFilters({ ...draft, sort: '' }).toString(), 250)
  const { data, loading } = useQuery<ProductListResponse>(open ? `/api/shop/products?${settled}&limit=1` : null)

  const low = Math.floor(Number(facets?.price_min ?? 0))
  const high = Math.ceil(Number(facets?.price_max ?? 0))
  const from = Math.min(high, Math.max(low, Number(draft.price_min || low)))
  const to = Math.min(high, Math.max(low, Number(draft.price_max || high)))
  const patch = (next: Partial<CatalogFilters>) => setDraft((current) => ({ ...current, ...next }))
  const setFrom = (value: number) => patch({ price_min: value <= low ? '' : String(Math.min(value, to)) })
  const setTo = (value: number) => patch({ price_max: value >= high ? '' : String(Math.max(value, from)) })
  const percent = (value: number) => `${high > low ? ((value - low) / (high - low)) * 100 : 0}%`

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t('shop.filters')}
      action={countFilters(draft) > 0 ? <button type="button" className="link" onClick={() => patch(NO_FILTERS)}>{t('clear')}</button> : null}
      footer={(
        <button type="button" className="btn primary wide" aria-busy={loading} disabled={data?.total === 0} onClick={() => { onApply(draft); onClose() }}>
          {data ? (data.total === 0 ? t('shop.empty') : tn('show', data.total)) : t('done')}
        </button>
      )}
    >
      <label className="switch-row">
        {t('shop.in_stock')}
        <input type="checkbox" role="switch" checked={draft.in_stock} onChange={(event) => { hapticSelect(); patch({ in_stock: event.target.checked }) }} />
      </label>

      {high > low ? (
        <fieldset className="options">
          <legend>{t('shop.price', { currency: bootstrap?.currency_label ?? '' })}</legend>
          <div className="price-fields">
            <PriceField label={t('shop.price_from')} value={from} onCommit={setFrom} />
            <PriceField label={t('shop.price_to')} value={to} onCommit={setTo} />
          </div>
          <div className="range" style={{ '--from': percent(from), '--to': percent(to) } as React.CSSProperties}>
            <input type="range" min={low} max={high} value={from} aria-label={t('shop.price_from')} onChange={(event) => setFrom(Number(event.target.value))} />
            <input type="range" min={low} max={high} value={to} aria-label={t('shop.price_to')} onChange={(event) => setTo(Number(event.target.value))} />
          </div>
        </fieldset>
      ) : null}

      <Choices title={t('shop.colors')} values={facets && [...facets.colors].sort((left, right) => left.localeCompare(right, 'uk'))} chosen={draft.colors} onToggle={(value) => patch({ colors: toggle(draft.colors, value) })} />
      <Choices title={t('shop.sizes')} values={facets && sortSizes(facets.sizes)} chosen={draft.sizes} onToggle={(value) => patch({ sizes: toggle(draft.sizes, value) })} />
    </Sheet>
  )
}

/** Commits on blur, so a half-typed number does not jump to the nearest limit. */
function PriceField({ label, value, onCommit }: { label: string; value: number; onCommit: (value: number) => void }) {
  const [text, setText] = useState<string | null>(null)
  return (
    <label>
      {label}
      <input
        inputMode="numeric"
        enterKeyHint="done"
        value={text ?? String(value)}
        onChange={(event) => setText(event.target.value.replace(/\D/g, ''))}
        onBlur={() => {
          if (text) onCommit(Number(text))
          setText(null)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
        }}
      />
    </label>
  )
}

function Choices({ title, values, chosen, onToggle }: { title: string; values: string[] | undefined; chosen: string[]; onToggle: (value: string) => void }) {
  if (!values || values.length === 0) return null
  return (
    <fieldset className="options">
      <legend>{title}</legend>
      <div className="wrap">
        {values.map((value) => (
          <button key={value} type="button" className="option" aria-pressed={chosen.includes(value)} onClick={() => { hapticSelect(); onToggle(value) }}>{value}</button>
        ))}
      </div>
    </fieldset>
  )
}
