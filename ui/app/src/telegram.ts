import { getPrefs } from './lib/prefs'

export type TelegramUser = {
  id: number
  first_name?: string
  last_name?: string
  username?: string
  language_code?: string
  photo_url?: string
}

type ContactEvent = { responseUnsafe?: { contact?: { phone_number?: string } } }

type TelegramWebApp = {
  ready: () => void
  expand: () => void
  close: () => void
  initData: string
  initDataUnsafe: { user?: TelegramUser; start_param?: string }
  platform: string
  colorScheme: 'light' | 'dark'
  isVersionAtLeast: (version: string) => boolean
  onEvent: (event: string, handler: () => void) => void
  offEvent: (event: string, handler: () => void) => void
  setHeaderColor: (color: string) => void
  setBackgroundColor: (color: string) => void
  setBottomBarColor: (color: string) => void
  disableVerticalSwipes: () => void
  enableClosingConfirmation: () => void
  disableClosingConfirmation: () => void
  openTelegramLink: (url: string) => void
  openLink: (url: string) => void
  requestContact: (callback: (sent: boolean, event?: ContactEvent) => void) => void
  BackButton: {
    show: () => void
    hide: () => void
    onClick: (handler: () => void) => void
    offClick: (handler: () => void) => void
  }
  HapticFeedback: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy') => void
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void
    selectionChanged: () => void
  }
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp }
  }
}

export function telegramApp() {
  return window.Telegram?.WebApp ?? null
}

/** The SDK script also loads in a plain browser, where it reports an unknown platform. */
export function insideTelegram() {
  const app = telegramApp()
  return Boolean(app && app.platform !== 'unknown')
}

function supports(version: string) {
  return insideTelegram() && Boolean(telegramApp()?.isVersionAtLeast(version))
}

export function bootTelegram() {
  const app = telegramApp()
  if (!app) return
  app.ready()
  app.expand()
  // Sheets, the photo viewer and swipe-to-remove own vertical and horizontal drags.
  if (supports('7.7')) app.disableVerticalSwipes()
}

export function paintTelegram(background: string, bottom: string) {
  const app = telegramApp()
  if (!app || !insideTelegram()) return
  if (supports('6.1')) {
    app.setHeaderColor(background)
    app.setBackgroundColor(background)
  }
  if (supports('7.10')) app.setBottomBarColor(bottom)
}

export function telegramUser() {
  return telegramApp()?.initDataUnsafe.user ?? null
}

export function startParam() {
  return telegramApp()?.initDataUnsafe.start_param ?? null
}

export function setClosingConfirmation(enabled: boolean) {
  if (!supports('6.2')) return
  if (enabled) telegramApp()?.enableClosingConfirmation()
  else telegramApp()?.disableClosingConfirmation()
}

export function canRequestPhone() {
  return supports('6.9')
}

export function requestPhone(): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      telegramApp()?.requestContact((sent, event) => {
        const phone = event?.responseUnsafe?.contact?.phone_number
        resolve(sent && phone ? `+${phone.replace(/\D/g, '')}` : null)
      })
    } catch {
      resolve(null)
    }
  })
}

function haptics() {
  return supports('6.1') && getPrefs().haptics ? telegramApp()?.HapticFeedback : undefined
}

export function haptic(style: 'light' | 'medium' | 'heavy' = 'light') {
  haptics()?.impactOccurred(style)
}

export function hapticSelect() {
  haptics()?.selectionChanged()
}

export function hapticResult(type: 'error' | 'success' | 'warning') {
  haptics()?.notificationOccurred(type)
}
