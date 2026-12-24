import { insideTelegram, paintTelegram, telegramApp } from '../telegram'
import { getPrefs, subscribePrefs } from './prefs'

const media = window.matchMedia('(prefers-color-scheme: dark)')

function applyTheme() {
  const { theme } = getPrefs()
  const system = insideTelegram() ? telegramApp()?.colorScheme : media.matches ? 'dark' : 'light'
  const resolved = theme === 'auto' ? system ?? 'light' : theme
  document.documentElement.dataset.theme = resolved

  const styles = getComputedStyle(document.documentElement)
  const background = styles.getPropertyValue('--bg').trim()
  paintTelegram(background, styles.getPropertyValue('--surface').trim())
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background)
}

export function startTheme() {
  applyTheme()
  subscribePrefs(applyTheme)
  media.addEventListener('change', applyTheme)
  if (insideTelegram()) telegramApp()?.onEvent('themeChanged', applyTheme)
}
