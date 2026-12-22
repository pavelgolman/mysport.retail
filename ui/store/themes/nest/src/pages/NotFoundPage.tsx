import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'

export function NotFoundPage() {
  const { t } = useI18n()
  return (
    <div className="container center-page">
      <h1>{t('not_found')}</h1>
      <Link to="/" className="btn">{t('back_home')}</Link>
    </div>
  )
}
