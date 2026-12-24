export function telegramBotFromLocation(pathname = window.location.pathname): string | null {
  const segment = pathname.split('/').filter(Boolean)[0] ?? ''
  const name = segment.replace(/^@/, '').trim().toLowerCase()
  return /^[a-z0-9_]{3,64}$/.test(name) ? name : null
}
