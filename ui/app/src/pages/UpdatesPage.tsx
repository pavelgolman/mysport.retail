import { useEffect, useState } from 'react'
import { Empty, TopBar } from '../components/Blocks'
import { Icon } from '../components/Icons'
import { Photo } from '../components/Photo'
import { useMoney } from '../components/Price'
import { useI18n } from '../i18n/I18nContext'
import { formatDate } from '../lib/date'
import { useGo } from '../lib/transition'
import { markUpdatesRead, useUpdates } from '../lib/updates'

export function UpdatesPage() {
  const { t } = useI18n()
  const { go } = useGo()
  const money = useMoney()
  const updates = useUpdates()
  // Opening the screen clears the badge, but new items stay highlighted during this visit.
  const [fresh] = useState(() => new Set(updates.filter((item) => !item.read).map((item) => item.id)))

  useEffect(markUpdatesRead, [])

  return (
    <div className="screen">
      <TopBar title={t('updates.title')} />
      {updates.length === 0 ? <Empty icon="bell" title={t('updates.empty')} hint={t('updates.empty_hint')} /> : null}
      <ul className="results">
        {updates.map((item) => (
          <li key={item.id}>
            <button type="button" className={`line-product ${fresh.has(item.id) ? 'fresh' : ''}`} onClick={() => go(item.type === 'order' ? `/orders/${item.orderId}` : `/products/${item.productId}`)}>
              <span className="thumb">{item.type === 'order' ? <Icon name="box" /> : <Photo src={item.image} />}</span>
              <span>
                <strong>
                  {item.type === 'order'
                    ? t('updates.order', { id: item.orderId, status: t(`orders.status.${item.status}`).toLowerCase() })
                    : t(`updates.${item.type}`, { price: money(item.price) })}
                </strong>
                {item.type === 'order' ? null : <span className="card-name">{item.name}</span>}
                <span className="muted">{formatDate(item.at)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
