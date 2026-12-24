import { NavLink, useLocation } from 'react-router-dom'
import { useApp } from '../AppContext'
import { t } from '../i18n'
import { hapticSelect } from '../telegram'
import { Icon, type IconName } from './Icons'

const items: { to: string; key: 'home' | 'products' | 'orders' | 'customers' | 'account'; icon: IconName; end?: boolean }[] = [
  { to: '/', key: 'home', icon: 'home', end: true },
  { to: '/products', key: 'products', icon: 'products' },
  { to: '/orders', key: 'orders', icon: 'orders' },
  { to: '/customers', key: 'customers', icon: 'customers' },
  { to: '/account', key: 'account', icon: 'account' },
]

function isActive(pathname: string, to: string, end?: boolean) {
  if (end) return pathname === to
  return pathname === to || pathname.startsWith(`${to}/`)
}

export function BottomNav() {
  const { pathname } = useLocation()
  const { dashboard } = useApp()
  const newOrders = dashboard?.orders_new_count ?? 0

  return (
    <nav className="bottom-nav" aria-label="Menu">
      {items.map((item) => {
        const active = isActive(pathname, item.to, item.end)
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={active ? 'active' : undefined}
            aria-current={active ? 'page' : undefined}
            onClick={() => hapticSelect()}
          >
            <span className="nav-icon">
              <Icon name={item.icon} />
              {item.key === 'orders' && newOrders > 0 ? <em>{newOrders > 99 ? '99+' : newOrders}</em> : null}
            </span>
            <span>{t(`nav.${item.key}`)}</span>
          </NavLink>
        )
      })}
    </nav>
  )
}
