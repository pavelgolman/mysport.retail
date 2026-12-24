import { useApp } from '../AppContext'
import { t } from '../i18n'

export function AccountPage() {
  const { user } = useApp()

  return (
    <div className="stack">
      <h2>{user?.name}</h2>
      <dl className="info-list">
        <div><dt>{t('account.merchant')}</dt><dd>{user?.merchant?.name || '—'}</dd></div>
        <div><dt>{t('account.email')}</dt><dd>{user?.email || '—'}</dd></div>
        <div><dt>{t('account.telegram')}</dt><dd>{user?.telegram_id ?? '—'}</dd></div>
        <div><dt>{t('account.username')}</dt><dd>{user?.telegram_username ? `@${user.telegram_username}` : '—'}</dd></div>
      </dl>
    </div>
  )
}
