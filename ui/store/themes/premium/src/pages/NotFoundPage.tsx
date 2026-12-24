import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { useI18n } from '../i18n/I18nContext'
import { useUi } from '../ui/UiContext'

export function NotFoundPage() {
  const { t } = useI18n()
  const { setSearchOpen } = useUi()
  return (
    <div className="container page-pad">
      <EmptyState icon="search" title={t('not_found')} text={t('not_found_text')}>
        <button type="button" className="btn btn-ghost" onClick={() => setSearchOpen(true)}>{t('nav.search')}</button>
        <Link to="/" className="btn">{t('back_home')}</Link>
      </EmptyState>
    </div>
  )
}
