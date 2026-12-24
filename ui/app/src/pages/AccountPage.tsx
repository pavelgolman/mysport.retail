import { useEffect } from 'react'
import { useApp } from '../AppContext'
import { Section, TopBar } from '../components/Blocks'
import { ContactLinks } from '../components/ContactLinks'
import { Icon, type IconName } from '../components/Icons'
import { OrderProgress } from '../components/OrderProgress'
import { ViewedRail } from '../components/ViewedRail'
import { useI18n } from '../i18n/I18nContext'
import { useQuery } from '../lib/query'
import { useGo } from '../lib/transition'
import { syncOrders, useUpdates } from '../lib/updates'
import { telegramUser } from '../telegram'
import type { OrderListResponse } from '../types'

export function AccountPage() {
  const { t } = useI18n()
  const { go } = useGo()
  const { customer, compare } = useApp()
  const unread = useUpdates().filter((item) => !item.read).length
  const orders = useQuery<OrderListResponse>('/api/shop/orders', true).data
  const active = orders?.data.find((order) => order.status === 'new' || order.status === 'processing')
  const photo = telegramUser()?.photo_url
  const name = customer?.name ?? t('account.guest')

  useEffect(() => {
    if (orders) syncOrders(orders.data)
  }, [orders])

  const links: { path: string; icon: IconName; label: string; count?: number; alert?: boolean }[] = [
    { path: '/orders', icon: 'box', label: t('orders.title'), count: orders?.total },
    { path: '/updates', icon: 'bell', label: t('updates.title'), count: unread, alert: true },
    { path: '/compare', icon: 'compare', label: t('compare.title'), count: compare.length },
    { path: '/settings', icon: 'filter', label: t('settings.title') },
  ]

  return (
    <div className="screen account">
      <TopBar title={t('account.title')} back={false} />
      <div className="person">
        <span className="avatar">{photo ? <img src={photo} alt="" /> : name.slice(0, 1).toUpperCase()}</span>
        <div>
          <h2>{name}</h2>
          <p className="muted">{[customer?.telegram_username ? `@${customer.telegram_username}` : null, customer?.phone].filter(Boolean).join(' · ')}</p>
        </div>
      </div>
      {active ? (
        <button type="button" className="order-status" onClick={() => go(`/orders/${active.id}`)}>
          <strong>{t('orders.one', { id: active.id })}<Icon name="chevron" size={18} /></strong>
          <OrderProgress status={active.status} />
        </button>
      ) : null}
      <div className="menu">
        {links.map((link) => (
          <button key={link.path} type="button" onClick={() => go(link.path)}>
            <Icon name={link.icon} />{link.label}{link.count ? <em className={link.alert ? 'alert' : ''}>{link.count}</em> : null}<Icon name="chevron" size={18} />
          </button>
        ))}
      </div>
      <ViewedRail />
      <Section title={t('account.support')}><ContactLinks /></Section>
    </div>
  )
}
