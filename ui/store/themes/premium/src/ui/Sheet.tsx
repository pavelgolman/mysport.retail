import { useEffect, useRef, type ReactNode } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { Icon } from '../components/Icons'

type SheetProps = {
  open: boolean
  onClose: () => void
  /** right — drawer, bottom — mobile sheet, center — modal */
  placement?: 'right' | 'left' | 'bottom' | 'center' | 'top'
  label: string
  title?: ReactNode
  footer?: ReactNode
  className?: string
  children: ReactNode
}

/**
 * Native <dialog> with modal semantics: focus trap, Esc, inert background
 * and top-layer stacking come from the platform.
 */
export function Sheet({ open, onClose, placement = 'right', label, title, footer, className = '', children }: SheetProps) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      document.documentElement.classList.add('scroll-locked')
    }
    if (!open && dialog.open) {
      dialog.close()
    }
    if (!open) document.documentElement.classList.remove('scroll-locked')
  }, [open])

  useEffect(() => () => document.documentElement.classList.remove('scroll-locked'), [])

  return (
    <dialog
      ref={ref}
      className={`sheet sheet-${placement} ${className}`}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      {open ? (
        <div className="sheet-body">
          {title !== undefined ? (
            <header className="sheet-head">
              <h2>{title}</h2>
              <button type="button" className="icon-btn" onClick={onClose} aria-label={t('close')}>
                <Icon name="close" />
              </button>
            </header>
          ) : null}
          <div className="sheet-content">{children}</div>
          {footer ? <footer className="sheet-foot">{footer}</footer> : null}
        </div>
      ) : null}
    </dialog>
  )
}
