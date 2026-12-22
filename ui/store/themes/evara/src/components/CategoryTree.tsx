import { useEffect, useMemo, useState } from 'react'
import type { ShopCategory } from '@mysport/store-core'
import { useI18n } from '../i18n/I18nContext'
import { buildCategoryTree, categoryAncestorIds, type CategoryNode } from '../lib/categories'

type CategoryTreeProps = {
  categories: ShopCategory[]
  activeId?: string
  onSelect: (categoryId: number | null) => void
}

export function CategoryTree({ categories, activeId = '', onSelect }: CategoryTreeProps) {
  const { t } = useI18n()
  const tree = useMemo(() => buildCategoryTree(categories), [categories])
  const selectedId = activeId ? Number(activeId) : null
  const [expanded, setExpanded] = useState<number[]>([])

  useEffect(() => {
    const roots = tree.map((node) => node.id)
    const path = selectedId ? categoryAncestorIds(categories, selectedId) : []
    setExpanded((current) => Array.from(new Set([...(current.length ? current : roots), ...path])))
  }, [categories, selectedId, tree])

  const toggle = (id: number) => {
    setExpanded((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  const expand = (id: number) => {
    setExpanded((current) => (current.includes(id) ? current : [...current, id]))
  }

  return (
    <div className="cat-tree">
      <button type="button" className={!selectedId ? 'active' : ''} onClick={() => onSelect(null)}>
        {t('home.all')}
      </button>
      {tree.map((node) => (
        <CategoryBranch
          key={node.id}
          node={node}
          selectedId={selectedId}
          expanded={expanded}
          onSelect={onSelect}
          onToggle={toggle}
          onExpand={expand}
        />
      ))}
    </div>
  )
}

function CategoryBranch({
  node,
  selectedId,
  expanded,
  onSelect,
  onToggle,
  onExpand,
}: {
  node: CategoryNode
  selectedId: number | null
  expanded: number[]
  onSelect: (categoryId: number | null) => void
  onToggle: (id: number) => void
  onExpand: (id: number) => void
}) {
  const { t } = useI18n()
  const hasChildren = node.children.length > 0
  const open = expanded.includes(node.id)

  return (
    <div className="cat-tree-node">
      <div className="cat-tree-row">
        {hasChildren ? (
          <button
            type="button"
            className="cat-tree-toggle"
            aria-expanded={open}
            aria-label={open ? t('shop.collapse') : t('shop.expand')}
            onClick={() => onToggle(node.id)}
          >
            {open ? '−' : '+'}
          </button>
        ) : (
          <span className="cat-tree-toggle is-leaf" />
        )}
        <button
          type="button"
          className={selectedId === node.id ? 'active' : ''}
          onClick={() => {
            onSelect(node.id)
            if (hasChildren) onExpand(node.id)
          }}
        >
          {node.name}
        </button>
      </div>
      {hasChildren && open ? (
        <div className="cat-tree-children">
          {node.children.map((child) => (
            <CategoryBranch
              key={child.id}
              node={child}
              selectedId={selectedId}
              expanded={expanded}
              onSelect={onSelect}
              onToggle={onToggle}
              onExpand={onExpand}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}
