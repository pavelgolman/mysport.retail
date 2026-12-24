import { Empty, TopBar } from '../components/Blocks'
import { useI18n } from '../i18n/I18nContext'
import { useGo } from '../lib/transition'

export function NotFoundPage() {
  const { t } = useI18n()
  const { go } = useGo()
  return <div className="screen"><TopBar /><Empty icon="search" title={t('not_found')} action={{ label: t('back_home'), run: () => go('/', { replace: true }) }} /></div>
}
