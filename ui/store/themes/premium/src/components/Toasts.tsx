import { useI18n } from '../i18n/I18nContext'
import { useUi } from '../ui/UiContext'
import { Icon } from './Icons'

export function Toasts() {
  const { t } = useI18n()
  const { toasts, dismiss } = useUi()

  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.tone}`}>
          {toast.tone === 'success' ? <Icon name="check" size={18} /> : null}
          <span>{toast.message}</span>
          {toast.action ? (
            <button type="button" className="toast-action" onClick={() => { toast.action?.run(); dismiss(toast.id) }}>
              {toast.action.label}
            </button>
          ) : null}
          <button type="button" className="toast-close" onClick={() => dismiss(toast.id)} aria-label={t('close')}>
            <Icon name="close" size={16} />
          </button>
        </div>
      ))}
    </div>
  )
}
