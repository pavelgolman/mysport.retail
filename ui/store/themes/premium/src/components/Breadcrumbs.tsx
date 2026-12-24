import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  const { t } = useI18n()
  const all = [{ label: t('nav.home'), to: '/' }, ...items]
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {all.map((item, index) => (
          <li key={`${item.label}-${index}`}>
            {item.to && index < all.length - 1 ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}
