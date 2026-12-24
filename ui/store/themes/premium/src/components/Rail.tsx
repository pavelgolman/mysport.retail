import { useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import { Icon } from './Icons'

/** Horizontal scroll-snap shelf; touch swipes natively, arrows on desktop. */
export function Rail({ title, link, children }: { title: string; link?: string; children: ReactNode }) {
  const { t } = useI18n()
  const track = useRef<HTMLDivElement>(null)
  const scroll = (direction: 1 | -1) => {
    const el = track.current
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: 'smooth' })
  }

  return (
    <section className="rail container">
      <div className="section-head">
        <h2 className="h-section">{title}</h2>
        <div className="section-tools">
          {link ? <Link to={link} className="link-arrow">{t('home.view_all')} →</Link> : null}
          <button type="button" className="icon-btn icon-btn-outline only-desktop" onClick={() => scroll(-1)} aria-label={t('home.scroll_prev')}><Icon name="chevronLeft" size={18} /></button>
          <button type="button" className="icon-btn icon-btn-outline only-desktop" onClick={() => scroll(1)} aria-label={t('home.scroll_next')}><Icon name="chevronRight" size={18} /></button>
        </div>
      </div>
      <div className="rail-track" ref={track}>{children}</div>
    </section>
  )
}
