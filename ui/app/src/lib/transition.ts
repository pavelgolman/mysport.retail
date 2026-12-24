import { useCallback } from 'react'
import { useNavigate, type NavigateOptions, type To } from 'react-router-dom'

type Kind = 'forward' | 'back' | 'tab'

const PHOTO = 'product-photo'
let settle: (() => void) | null = null

/** Called by the layout once the new screen is committed and its scroll position is restored. */
export function routeSettled() {
  settle?.()
  settle = null
}

function visiblePhoto(id: string) {
  return [...document.querySelectorAll<HTMLElement>(`[data-photo="${id}"]`)].find((element) => {
    const box = element.getBoundingClientRect()
    return box.bottom > 0 && box.top < window.innerHeight && box.right > 0 && box.left < window.innerWidth
  })
}

function run(kind: Kind, change: () => void, source?: HTMLElement | null) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduced || settle) {
    change()
    return
  }

  const hero = document.querySelector<HTMLElement>('[data-hero]')
  const from = kind === 'back' ? hero : source
  const heroId = hero?.dataset.hero
  let target: HTMLElement | null | undefined
  document.documentElement.dataset.nav = kind
  if (from) from.style.viewTransitionName = PHOTO

  const transition = document.startViewTransition(async () => {
    await new Promise<void>((resolve) => {
      settle = resolve
      change()
      window.setTimeout(resolve, 400)
    })
    settle = null
    if (from) {
      from.style.viewTransitionName = ''
      target = kind === 'back' ? (heroId ? visiblePhoto(heroId) : null) : document.querySelector<HTMLElement>('[data-hero]')
      if (target) target.style.viewTransitionName = PHOTO
    }
  })

  // A skipped transition (background tab, fast second tap) still changes the screen.
  transition.ready.catch(() => undefined)
  void transition.finished.catch(() => undefined).then(() => {
    if (target) target.style.viewTransitionName = ''
  })
}

export function useGo() {
  const navigate = useNavigate()

  const go = useCallback((to: To, options: NavigateOptions & { source?: HTMLElement | null; kind?: Kind } = {}) => {
    const { source, kind = 'forward', ...rest } = options
    run(kind, () => void navigate(to, rest), source)
  }, [navigate])

  const back = useCallback(() => {
    // A deep link opens a nested screen first: there is nothing behind it except the home screen.
    const first = (window.history.state?.idx ?? 0) === 0
    run('back', () => void (first ? navigate('/', { replace: true }) : navigate(-1)))
  }, [navigate])

  return { go, back }
}
