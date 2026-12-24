export type TelegramUser = {
  id: number
  first_name?: string
  last_name?: string
  username?: string
  language_code?: string
  photo_url?: string
}

type TelegramWebApp = {
  ready: () => void
  expand: () => void
  close: () => void
  initData: string
  initDataUnsafe: { user?: TelegramUser }
  colorScheme: 'light' | 'dark'
  themeParams: Record<string, string | undefined>
  setHeaderColor: (color: string) => void
  setBackgroundColor: (color: string) => void
  BackButton: {
    show: () => void
    hide: () => void
    onClick: (handler: () => void) => void
    offClick: (handler: () => void) => void
  }
  HapticFeedback: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy') => void
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void
  }
  MainButton: {
    setText: (text: string) => void
    show: () => void
    hide: () => void
    enable: () => void
    disable: () => void
    onClick: (handler: () => void) => void
    offClick: (handler: () => void) => void
    showProgress: (leaveActive?: boolean) => void
    hideProgress: () => void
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

export function bootTelegram() {
  const app = telegramApp()
  if (!app) return null
  app.ready()
  app.expand()
  app.setHeaderColor('#0c0d10')
  app.setBackgroundColor('#0c0d10')
  return app
}

export function telegramUser() {
  return telegramApp()?.initDataUnsafe.user ?? null
}

export function haptic(style: 'light' | 'medium' | 'heavy' = 'light') {
  telegramApp()?.HapticFeedback.impactOccurred(style)
}

export function hapticSuccess() {
  telegramApp()?.HapticFeedback.notificationOccurred('success')
}
