import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { useBackHandler } from '../lib/backStack'
import { Icon } from './Icons'

type SheetProps = {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  action?: ReactNode
}

/** Bottom sheet on a native dialog: focus, Escape and inert background come from the browser. */
export function Sheet({ open, onClose, title, children, footer, action }: SheetProps) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  const drag = useRef<{ y: number; at: number; moved: number } | null>(null)
  const pressedOutside = useRef(false)
  const [used, setUsed] = useState(open)
  if (open && !used) setUsed(true)

  useBackHandler(open, onClose)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const move = (event: PointerEvent) => {
    if (!drag.current || !ref.current) return
    drag.current.moved = Math.max(0, event.clientY - drag.current.y)
    ref.current.style.translate = `0 ${drag.current.moved}px`
  }

  const drop = (event: PointerEvent) => {
    if (!drag.current || !ref.current) return
    const { moved, at } = drag.current
    const speed = moved / Math.max(1, event.timeStamp - at)
    drag.current = null
    ref.current.style.transition = ''
    ref.current.style.translate = ''
    if (event.type !== 'pointercancel' && (moved > 110 || (moved > 30 && speed > 0.6))) onClose()
  }

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onPointerDown={(event) => {
        pressedOutside.current = event.target === ref.current
      }}
      onClick={(event) => {
        // The click that ends a long press started on the page, not on the backdrop.
        if (event.target === ref.current && pressedOutside.current) onClose()
        pressedOutside.current = false
      }}
    >
      {used ? (
        <div className="sheet-body">
          <header
            className="sheet-head"
            onPointerDown={(event) => {
              if ((event.target as HTMLElement).closest('button')) return
              drag.current = { y: event.clientY, at: event.timeStamp, moved: 0 }
              event.currentTarget.setPointerCapture(event.pointerId)
              if (ref.current) ref.current.style.transition = 'none'
            }}
            onPointerMove={move}
            onPointerUp={drop}
            onPointerCancel={drop}
          >
            <h2>{title}</h2>
            {action}
            <button type="button" className="icon-btn" onClick={onClose} aria-label={t('close')}><Icon name="close" size={20} /></button>
          </header>
          <div className="sheet-scroll">{children}</div>
          {footer ? <footer className="sheet-foot">{footer}</footer> : null}
        </div>
      ) : null}
    </dialog>
  )
}
