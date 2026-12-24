const formatter = new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

export function formatDate(value: string) {
  return formatter.format(new Date(value))
}
