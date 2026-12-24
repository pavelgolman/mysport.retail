import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import type { ProductListResponse } from '@mysport/store-core'
import { useApp } from '../AppContext'
import { Empty, LoadError, Section } from '../components/Blocks'
import { Icon } from '../components/Icons'
import { Photo } from '../components/Photo'
import { ProductPrice } from '../components/Price'
import { ViewedRail } from '../components/ViewedRail'
import { useI18n } from '../i18n/I18nContext'
import { rootCategories } from '../lib/categories'
import { clearSearches, rememberSearch, useSearches } from '../lib/history'
import { productPhotos } from '../lib/money'
import { seedQuery, useQuery } from '../lib/query'
import { useDebounced } from '../lib/useDebounced'
import { useGo } from '../lib/transition'

/** Survives a visit to a product, so going back shows the same results. */
let draft = ''

export function SearchPage() {
  const { t, tn } = useI18n()
  const { go, back } = useGo()
  const { categories } = useApp()
  const { state } = useLocation()
  const searches = useSearches()
  const input = useRef<HTMLInputElement>(null)
  const [text, setText] = useState<string>(() => state?.q ?? draft)
  const query = useDebounced(text.trim(), 220)
  const enough = query.length >= 2
  const { data, error, reload } = useQuery<ProductListResponse>(enough ? `/api/shop/products?q=${encodeURIComponent(query)}&limit=8` : null)
  const matched = text.trim().length >= 2 ? categories.filter((category) => category.name.toLowerCase().includes(text.trim().toLowerCase())).slice(0, 4) : []

  useEffect(() => {
    draft = text
  }, [text])

  useEffect(() => {
    if (!input.current?.value) input.current?.focus()
  }, [])

  const submit = (value: string) => {
    rememberSearch(value)
    draft = ''
    go(`/shop?q=${encodeURIComponent(value.trim())}`, { replace: true, kind: 'tab' })
  }

  return (
    <div className="screen search">
      <form
        className="search-bar"
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          if (text.trim()) submit(text)
        }}
      >
        <label>
          <Icon name="search" size={20} />
          <input ref={input} type="search" value={text} onChange={(event) => setText(event.target.value)} placeholder={t('search.placeholder')} aria-label={t('search.title')} enterKeyHint="search" autoComplete="off" />
          {text ? <button type="button" onClick={() => { setText(''); input.current?.focus() }} aria-label={t('clear')}><Icon name="close" size={18} /></button> : null}
        </label>
        <button type="button" className="link" onClick={() => { draft = ''; back() }}>{t('close')}</button>
      </form>

      {text.trim().length < 2 ? (
        <>
          {searches.length > 0 ? (
            <Section title={t('search.recent')} action={{ label: t('clear'), run: clearSearches }}>
              <div className="wrap">{searches.map((item) => <button key={item} type="button" className="option" onClick={() => setText(item)}>{item}</button>)}</div>
            </Section>
          ) : null}
          <Section title={t('search.categories')}>
            <div className="wrap">
              {rootCategories(categories).slice(0, 12).map((category) => (
                <button key={category.id} type="button" className="option" onClick={() => go(`/shop?category_id=${category.id}`, { replace: true, kind: 'tab' })}>{category.name}</button>
              ))}
            </div>
          </Section>
          <ViewedRail />
        </>
      ) : (
        <>
          {matched.length > 0 ? (
            <div className="menu">
              {matched.map((category) => (
                <button key={category.id} type="button" onClick={() => go(`/shop?category_id=${category.id}`, { replace: true, kind: 'tab' })}>
                  <Icon name="grid" size={20} />{category.name}<Icon name="chevron" size={18} />
                </button>
              ))}
            </div>
          ) : null}
          {error ? <LoadError onRetry={reload} /> : null}
          <ul className="results" aria-busy={!data}>
            {data
              ? data.data.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    className="line-product"
                    onClick={(event) => {
                      rememberSearch(text)
                      seedQuery(`/api/shop/products/${product.id}`, product)
                      go(`/products/${product.id}`, { source: event.currentTarget.querySelector<HTMLElement>('.thumb') })
                    }}
                  >
                    <span className="thumb" data-photo={product.id}><Photo src={productPhotos(product)[0]?.url} /></span>
                    <span><span className="card-name">{product.name}</span><ProductPrice product={product} /></span>
                  </button>
                </li>
              ))
              : error ? null : Array.from({ length: 5 }, (_, index) => <li key={index} className="line-product skeleton"><span className="thumb" /><span><i /><i className="short" /></span></li>)}
          </ul>
          {data && data.total > data.data.length ? <button type="button" className="btn wide" onClick={() => submit(text)}>{tn('show', data.total)}</button> : null}
          {data?.total === 0 && matched.length === 0 ? <Empty icon="search" title={t('search.empty', { q: query })} hint={t('search.empty_hint')} /> : null}
        </>
      )}
    </div>
  )
}
