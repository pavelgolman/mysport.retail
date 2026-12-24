import { useState } from 'react'
import { useApp } from '../AppContext'
import { useI18n } from '../i18n/I18nContext'
import { childCategories, rootCategories } from '../lib/categories'
import { Icon } from './Icons'
import { Photo } from './Photo'
import { Sheet } from './Sheet'

export function CategorySheet({ open, onClose, value, onPick }: { open: boolean; onClose: () => void; value: string; onPick: (id: string) => void }) {
  const { t } = useI18n()
  const { categories } = useApp()
  const [expanded, setExpanded] = useState<number | null>(null)
  const pick = (id: string) => {
    onPick(id)
    onClose()
  }

  return (
    <Sheet open={open} onClose={onClose} title={t('shop.pick_category')}>
      <ul className="tree">
        <li><div><button type="button" className="tree-pick" aria-current={value === ''} onClick={() => pick('')}><span className="thumb"><Icon name="grid" size={20} /></span>{t('shop.all_categories')}</button></div></li>
        {rootCategories(categories).map((category) => {
          const children = childCategories(categories, category.id)
          const unfolded = expanded === category.id
          return (
            <li key={category.id}>
              <div>
                <button type="button" className="tree-pick" aria-current={value === String(category.id)} onClick={() => pick(String(category.id))}>
                  <span className="thumb"><Photo src={category.main_image?.url} /></span>{category.name}
                </button>
                {children.length > 0 ? (
                  <button type="button" className={`icon-btn ${unfolded ? 'up' : ''}`} aria-expanded={unfolded} aria-label={t('shop.open_category', { name: category.name })} onClick={() => setExpanded(unfolded ? null : category.id)}>
                    <Icon name="down" size={20} />
                  </button>
                ) : null}
              </div>
              {unfolded ? <ul>{children.map((child) => <li key={child.id}><button type="button" className="tree-pick" aria-current={value === String(child.id)} onClick={() => pick(String(child.id))}>{child.name}</button></li>)}</ul> : null}
            </li>
          )
        })}
      </ul>
    </Sheet>
  )
}
