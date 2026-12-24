import type { ReactNode } from 'react'
import { Icon, type IconName } from './Icons'

export function EmptyState({ icon, title, text, children }: { icon: IconName; title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><Icon name={icon} size={28} /></span>
      <h2>{title}</h2>
      {text ? <p className="muted">{text}</p> : null}
      {children ? <div className="empty-actions">{children}</div> : null}
    </div>
  )
}
