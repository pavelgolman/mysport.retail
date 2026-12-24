import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { useBackHandler } from '../lib/backStack'
import { Icon } from './Icons'

type ViewerProps = { photos: { id: number; url: string }[]; start: number; name: string; onClose: (index: number) => void }
type Point = { x: number; y: number }

const MAX = 4
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

/** Swipe between photos, pinch or double tap to zoom, drag down to close. Buttons cover the same actions. */
export function Viewer({ photos, start, name, onClose }: ViewerProps) {
  const { t } = useI18n()
  const dialog = useRef<HTMLDialogElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const pointers = useRef(new Map<number, Point>())
  const view = useRef({ scale: 1, x: 0, y: 0 })
  const gesture = useRef({ scale: 1, gap: 0, x: 0, y: 0, dismiss: 0, moved: false, tapAt: 0 })
  const [index, setIndex] = useState(start)
  const [zoomed, setZoomed] = useState(false)
  const close = () => onClose(index)

  useBackHandler(true, close)

  useEffect(() => {
    dialog.current?.showModal()
    track.current?.scrollTo({ left: start * track.current.clientWidth, behavior: 'instant' })
  }, [start])

  const image = () => track.current?.children[index]?.querySelector('img') ?? null

  const paint = (animate = false) => {
    const target = image()
    if (!target) return
    const { scale, x, y } = view.current
    target.style.transition = animate ? 'transform .22s ease-out' : 'none'
    target.style.transform = `translate(${x}px, ${y}px) scale(${scale})`
  }

  const zoom = (scale: number, animate = true) => {
    const next = Math.min(MAX, Math.max(1, scale))
    view.current = next === 1 ? { scale: 1, x: 0, y: 0 } : { ...view.current, scale: next }
    clamp()
    paint(animate)
    setZoomed(next > 1)
  }

  const clamp = () => {
    const target = image()
    if (!target) return
    const { scale } = view.current
    const roomX = Math.max(0, (target.clientWidth * scale - window.innerWidth) / 2)
    const roomY = Math.max(0, (target.clientHeight * scale - window.innerHeight) / 2)
    view.current.x = Math.min(roomX, Math.max(-roomX, view.current.x))
    view.current.y = Math.min(roomY, Math.max(-roomY, view.current.y))
  }

  const rebase = () => {
    const [first, second] = [...pointers.current.values()]
    if (!first) return
    gesture.current.scale = view.current.scale
    gesture.current.gap = second ? distance(first, second) : 0
    gesture.current.x = first.x - view.current.x
    gesture.current.y = first.y - view.current.y
  }

  const down = (event: PointerEvent) => {
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    gesture.current.moved = pointers.current.size > 1
    gesture.current.dismiss = 0
    rebase()
  }

  const move = (event: PointerEvent) => {
    const from = pointers.current.get(event.pointerId)
    if (!from) return
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const [first, second] = [...pointers.current.values()]
    if (second && gesture.current.gap > 0) {
      view.current.scale = Math.min(MAX, Math.max(1, gesture.current.scale * (distance(first, second) / gesture.current.gap)))
      clamp()
      paint()
      return
    }
    const dx = first.x - gesture.current.x
    const dy = first.y - gesture.current.y
    if (view.current.scale > 1) {
      gesture.current.moved = true
      view.current.x = dx
      view.current.y = dy
      clamp()
      paint()
    } else {
      if (Math.hypot(dx, dy) > 8) gesture.current.moved = true
      if (dy > 8 && dy > Math.abs(dx) && dialog.current) {
        gesture.current.dismiss = dy
        dialog.current.style.translate = `0 ${dy}px`
        dialog.current.style.opacity = String(Math.max(0.3, 1 - dy / 500))
      }
    }
  }

  const up = (event: PointerEvent) => {
    if (!pointers.current.delete(event.pointerId)) return
    if (pointers.current.size > 0) {
      rebase()
      return
    }
    const cancelled = event.type === 'pointercancel'
    if (dialog.current) {
      dialog.current.style.translate = ''
      dialog.current.style.opacity = ''
    }
    if (!cancelled && gesture.current.dismiss > 110) {
      close()
      return
    }
    setZoomed(view.current.scale > 1)
    if (cancelled || gesture.current.moved) return
    if (event.timeStamp - gesture.current.tapAt < 300) {
      gesture.current.tapAt = 0
      zoom(view.current.scale > 1 ? 1 : 2.5)
    } else {
      gesture.current.tapAt = event.timeStamp
    }
  }

  const show = (next: number) => {
    zoom(1)
    track.current?.scrollTo({ left: next * track.current.clientWidth, behavior: 'smooth' })
  }

  return (
    <dialog
      ref={dialog}
      className="viewer"
      aria-label={name}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight' && index < photos.length - 1) show(index + 1)
        if (event.key === 'ArrowLeft' && index > 0) show(index - 1)
      }}
    >
      <div
        ref={track}
        className={`viewer-track ${zoomed ? 'zoomed' : ''}`}
        onScroll={(event) => {
          const next = Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth)
          if (next !== index) setIndex(next)
        }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {photos.map((photo, position) => (
          <div key={photo.id}><img src={photo.url} alt={`${name}. ${t('product.photo', { index: position + 1, count: photos.length })}`} draggable={false} /></div>
        ))}
      </div>
      <div className="viewer-bar">
        <span>{index + 1} / {photos.length}</span>
        <button type="button" onClick={() => zoom(zoomed ? 1 : 2.5)} aria-label={zoomed ? '−' : '+'}><Icon name={zoomed ? 'minus' : 'plus'} /></button>
        <button type="button" onClick={close} aria-label={t('close')}><Icon name="close" /></button>
      </div>
    </dialog>
  )
}
