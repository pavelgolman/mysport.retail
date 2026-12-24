import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import type { CategoryNode } from '../lib/categories'

/** Two-pane catalog: root list on the left, children and imagery on the right. */
export function MegaMenu({ tree, onClose }: { tree: CategoryNode[]; onClose: () => void }) {
  const { t } = useI18n()
  const [activeId, setActiveId] = useState(tree[0]?.id ?? 0)
  const ref = useRef<HTMLDivElement>(null)
  const active = tree.find((node) => node.id === activeId) ?? tree[0]

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (ref.current && !ref.current.contains(target) && !(target as HTMLElement).closest?.('[aria-controls="mega-menu"]')) onClose()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [onClose])

  if (!active) return null

  const tiles = (active.children.length ? active.children : [active]).slice(0, 8)

  return (
    <div className="mega" id="mega-menu" ref={ref}>
      <div className="container mega-inner">
        <ul className="mega-roots">
          {tree.map((node) => (
            <li key={node.id}>
              <Link
                to={`/shop?category_id=${node.id}`}
                className={node.id === active.id ? 'is-active' : ''}
                onClick={onClose}
                onMouseEnter={() => setActiveId(node.id)}
                onFocus={() => setActiveId(node.id)}
              >
                <span>{node.name}</span>
                {typeof node.products_count === 'number' ? <small>{node.products_count}</small> : null}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mega-panel">
          <div className="mega-panel-head">
            <h2>{active.name}</h2>
            <Link to={`/shop?category_id=${active.id}`} className="link-arrow" onClick={onClose}>{t('mega.view_all', { name: active.name })} →</Link>
          </div>
          <div className="mega-tiles">
            {tiles.map((node) => (
              <Link key={node.id} to={`/shop?category_id=${node.id}`} className="mega-tile" onClick={onClose}>
                <span className="mega-tile-media">
                  {node.main_image ? <img src={node.main_image.url} alt="" loading="lazy" /> : <span className="mega-tile-letter">{node.name.slice(0, 1)}</span>}
                </span>
                <span className="mega-tile-name">{node.name}</span>
                {typeof node.products_count === 'number' ? <small>{t('mega.count', { count: node.products_count })}</small> : null}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
