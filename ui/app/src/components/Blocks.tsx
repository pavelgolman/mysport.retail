import type { ReactNode } from 'react'
import type { ProductListResponse, ShopProduct } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { useQuery } from '../lib/query'
import { useGo } from '../lib/transition'
import { insideTelegram } from '../telegram'
import { Icon, type IconName } from './Icons'
import { ProductCard } from './ProductCard'

/** Telegram draws its own back button, so ours appears only in a plain browser. */
export function TopBar({ title, children, back = true }: { title?: string; children?: ReactNode; back?: boolean }) {
  const { t } = useI18n()
  const nav = useGo()
  return (
    <header className={`top ${back ? '' : 'root'}`}>
      {back && !insideTelegram() ? <button type="button" className="icon-btn" onClick={nav.back} aria-label={t('back')}><Icon name="back" /></button> : null}
      <h1>{title}</h1>
      {children}
    </header>
  )
}

export function Section({ title, action, children }: { title: string; action?: { label: string; run: () => void }; children: ReactNode }) {
  return (
    <section className="section">
      <div className="section-head">
        <h2>{title}</h2>
        {action ? <button type="button" className="link" onClick={action.run}>{action.label}</button> : null}
      </div>
      {children}
    </section>
  )
}

export function Empty({ icon, title, hint, action }: { icon: IconName; title: string; hint?: string; action?: { label: string; run: () => void } }) {
  return (
    <div className="empty">
      <Icon name={icon} size={40} />
      <h2>{title}</h2>
      {hint ? <p>{hint}</p> : null}
      {action ? <button type="button" className="btn primary" onClick={action.run}>{action.label}</button> : null}
    </div>
  )
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  const { t } = useI18n()
  return <Empty icon="repeat" title={t('errors.load')} action={{ label: t('retry'), run: onRetry }} />
}

export function CardSkeletons({ count }: { count: number }) {
  return Array.from({ length: count }, (_, index) => (
    <div key={index} className="card skeleton" aria-hidden="true"><div className="card-photo" /><i /><i className="short" /></div>
  ))
}

export function Rail({ products }: { products: ShopProduct[] | undefined }) {
  return (
    <div className="rail">
      {products ? products.map((product) => <ProductCard key={product.id} product={product} />) : <CardSkeletons count={4} />}
    </div>
  )
}

/** A rail that loads itself and disappears when there is nothing to show. */
export function QueryRail({ title, query, exclude = [], action }: { title: string; query: string; exclude?: number[]; action?: { label: string; run: () => void } }) {
  const { data, error } = useQuery<ProductListResponse>(`/api/shop/products?${query}`)
  const products = data?.data.filter((product) => !exclude.includes(product.id))
  if (error || products?.length === 0) return null
  return <Section title={title} action={action}><Rail products={products} /></Section>
}

export function Segmented<T extends string | number>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (value: T) => void; label: string }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option.value} type="button" aria-pressed={option.value === value} onClick={() => onChange(option.value)}>{option.label}</button>
      ))}
    </div>
  )
}
