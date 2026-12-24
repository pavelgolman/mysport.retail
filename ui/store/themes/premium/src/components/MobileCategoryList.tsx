import { useI18n } from '../i18n/I18nContext'
import type { CategoryNode } from '../lib/categories'
import { Icon } from './Icons'

/** Progressive disclosure via native <details>: no JS state, keyboard-friendly. */
export function MobileCategoryList({ tree, onSelect }: { tree: CategoryNode[]; onSelect: (id: number | null) => void }) {
  const { t } = useI18n()

  const renderNode = (node: CategoryNode) => node.children.length ? (
    <details key={node.id} className="m-cat">
      <summary>
        <span>{node.name}</span>
        <Icon name="chevronDown" size={18} />
      </summary>
      <div className="m-cat-children">
        <button type="button" className="m-cat-all" onClick={() => onSelect(node.id)}>{t('mega.view_all', { name: node.name })}</button>
        {node.children.map(renderNode)}
      </div>
    </details>
  ) : (
    <button key={node.id} type="button" className="m-cat-leaf" onClick={() => onSelect(node.id)}>
      <span>{node.name}</span>
      {typeof node.products_count === 'number' ? <small>{node.products_count}</small> : null}
    </button>
  )

  return (
    <nav className="m-cats" aria-label={t('nav.catalog')}>
      <button type="button" className="m-cat-leaf is-strong" onClick={() => onSelect(null)}>{t('nav.all_products')}</button>
      {tree.map(renderNode)}
    </nav>
  )
}
