import { useHref, useLocation } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useI18n } from '../i18n/I18nContext'
import { useGo } from '../lib/transition'
import { useUpdates } from '../lib/updates'
import { hapticSelect } from '../telegram'
import { Icon, type IconName } from './Icons'

export const TABS = ['/', '/shop', '/cart', '/wishlist', '/account']

const items: { path: string; key: string; icon: IconName }[] = [
  { path: '/', key: 'home', icon: 'home' },
  { path: '/shop', key: 'shop', icon: 'grid' },
  { path: '/cart', key: 'cart', icon: 'bag' },
  { path: '/wishlist', key: 'wishlist', icon: 'heart' },
  { path: '/account', key: 'account', icon: 'user' },
]

/** Search string of every tab, so a tab opens where the buyer left it. */
const lastSearch = new Map<string, string>()

export function rememberTab(pathname: string, search: string) {
  if (TABS.includes(pathname)) lastSearch.set(pathname, search)
}

function Tab({ path, label, icon, badge, dot }: { path: string; label: string; icon: IconName; badge?: number; dot?: boolean }) {
  const { pathname } = useLocation()
  const { go } = useGo()
  const href = useHref(path)
  const active = pathname === path

  return (
    <a
      href={href}
      aria-current={active ? 'page' : undefined}
      onClick={(event) => {
        event.preventDefault()
        hapticSelect()
        if (active) window.scrollTo({ top: 0, behavior: 'smooth' })
        else go(path + (lastSearch.get(path) ?? ''), { kind: 'tab', state: { tab: true } })
      }}
    >
      <Icon name={icon} filled={active && icon !== 'bag'} />
      <span>{label}</span>
      {badge ? <em key={badge}>{badge > 99 ? '99+' : badge}</em> : dot ? <em className="dot" /> : null}
    </a>
  )
}

export function BottomNav() {
  const { t } = useI18n()
  const { cart } = useApp()
  const unread = useUpdates().some((item) => !item.read)

  return (
    <nav className="nav">
      {items.map((item) => (
        <Tab key={item.path} path={item.path} label={t(`nav.${item.key}`)} icon={item.icon} badge={item.key === 'cart' ? cart?.count : undefined} dot={item.key === 'account' && unread} />
      ))}
    </nav>
  )
}
