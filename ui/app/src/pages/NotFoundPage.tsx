import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'

export function NotFoundPage() {
  const { t } = useI18n()
  return (
    <div className="empty-state">
      <p>{t('not_found')}</p>
      <Link to="/" className="gold-btn">{t('back_home')}</Link>
    </div>
  )
}
