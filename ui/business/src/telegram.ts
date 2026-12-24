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
  initData: string
  initDataUnsafe: { user?: TelegramUser; start_param?: string }
  setHeaderColor: (color: string) => void
  setBackgroundColor: (color: string) => void
  BackButton: {
    show: () => void
    hide: () => void
    onClick: (handler: () => void) => void
    offClick: (handler: () => void) => void
  }
  HapticFeedback?: {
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

export function bootTelegram() {
  const app = telegramApp()
  if (!app) return null
  app.ready()
  app.expand()
  app.setHeaderColor('#0b1220')
  app.setBackgroundColor('#0b1220')
  return app
}

export function hapticSelect() {
  telegramApp()?.HapticFeedback?.selectionChanged()
}

export function telegramStartCode() {
  const fromTelegram = telegramApp()?.initDataUnsafe.start_param?.trim()
  if (fromTelegram) return fromTelegram
  const params = new URLSearchParams(window.location.search)
  return (params.get('code') || params.get('tgWebAppStartParam') || '').trim()
}
