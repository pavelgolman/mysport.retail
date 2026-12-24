import { useEffect, useLayoutEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { useApp } from '../AppContext'
import { UiProvider } from '../UiContext'
import { CardSkeletons, Empty } from '../components/Blocks'
import { BottomNav, rememberTab, TABS } from '../components/BottomNav'
import { useI18n } from '../i18n/I18nContext'
import { closeTop, useHasOverlay } from '../lib/backStack'
import { pathFromStartParam } from '../lib/share'
import { routeSettled, useGo } from '../lib/transition'
import { insideTelegram, startParam, telegramApp } from '../telegram'

/** Screens with their own bottom bar or keyboard: tabs would compete with the main action. */
const WITHOUT_NAV = /^\/(products|checkout|search)/

const positions = new Map<string, number>()
let startParamUsed = false

/** Returning to a screen or a tab puts it back where it was left; a new screen opens at the top. */
function useScrollMemory() {
  const location = useLocation()
  const type = useNavigationType()
  const keys = useRef<string[]>([])

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    const save = () => keys.current.forEach((key) => positions.set(key, window.scrollY))
    window.addEventListener('scroll', save, { passive: true })
    return () => window.removeEventListener('scroll', save)
  }, [])

  useLayoutEffect(() => {
    const saved = type === 'POP' ? positions.get(location.key) : location.state?.tab ? positions.get(location.pathname) : 0
    keys.current = [location.key, location.pathname]
    rememberTab(location.pathname, location.search)
    window.scrollTo({ top: saved ?? 0, behavior: 'instant' })
    routeSettled()
  }, [location, type])
}

function useBackButton() {
  const { pathname } = useLocation()
  const { back } = useGo()
  const overlay = useHasOverlay()
  const visible = overlay || !TABS.includes(pathname)

  useEffect(() => {
    const app = telegramApp()
    if (!app || !insideTelegram()) return
    const onBack = () => {
      if (!closeTop()) back()
    }
    if (visible) app.BackButton.show()
    else app.BackButton.hide()
    app.BackButton.onClick(onBack)
    return () => app.BackButton.offClick(onBack)
  }, [back, visible])
}

/** Lifts bottom bars above the on-screen keyboard where the browser does not resize the page. */
function useKeyboardInset() {
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    const update = () => {
      const hidden = window.innerHeight - viewport.height - viewport.offsetTop
      document.documentElement.style.setProperty('--keyboard', `${viewport.scale === 1 && hidden > 120 ? hidden : 0}px`)
    }
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
    }
  }, [])
}

export function AppLayout() {
  const { t } = useI18n()
  const { ready, error, bootstrap } = useApp()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useScrollMemory()
  useBackButton()
  useKeyboardInset()

  useEffect(() => {
    if (!ready || startParamUsed) return
    startParamUsed = true
    const path = pathFromStartParam(startParam())
    if (path && pathname === '/') void navigate(path)
  }, [navigate, pathname, ready])

  if (!ready) {
    return (
      <div className="app boot" role="status" aria-label={t('loading')}>
        <i className="bone title" />
        <i className="bone field" />
        <div className="grid"><CardSkeletons count={4} /></div>
      </div>
    )
  }

  if (error || !bootstrap) {
    const text = error === 'telegram' ? t('auth_required') : error === 'Shop was not found.' ? t('empty_shop') : t('errors.load')
    return <div className="app"><Empty icon="bag" title={text} action={{ label: t('retry'), run: () => window.location.reload() }} /></div>
  }

  const nav = !WITHOUT_NAV.test(pathname)
  return (
    <UiProvider>
      <div className={`app ${nav ? 'with-nav' : ''}`}>
        <main><Outlet /></main>
        {nav ? <BottomNav /> : null}
      </div>
    </UiProvider>
  )
}
