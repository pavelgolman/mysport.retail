import { useI18n } from '../i18n/I18nContext'
import { telegramUser } from '../telegram'
import { useApp } from '../AppContext'

export function AccountPage() {
  const { t } = useI18n()
  const { customer, bootstrap } = useApp()
  const tg = telegramUser()
  const photo = tg?.photo_url

  return (
    <div className="stack">
      <section className="profile-card">
        <div className="avatar">
          {photo ? <img src={photo} alt="" /> : (customer?.name ?? 'T').slice(0, 1)}
        </div>
        <div>
          <h2>{customer?.name ?? t('account.guest')}</h2>
          <p className="muted">{bootstrap?.store.name}</p>
        </div>
      </section>
      <dl className="info-list">
        <div>
          <dt>{t('account.telegram')}</dt>
          <dd>{customer?.telegram_id ?? '—'}</dd>
        </div>
        <div>
          <dt>{t('account.username')}</dt>
          <dd>{customer?.telegram_username ? `@${customer.telegram_username}` : '—'}</dd>
        </div>
        <div>
          <dt>{t('checkout.phone')}</dt>
          <dd>{customer?.phone ?? '—'}</dd>
        </div>
      </dl>
      <p className="muted">{t('account.orders_hint')}</p>
    </div>
  )
}
