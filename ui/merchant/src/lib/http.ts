export class HttpError extends Error {
  status: number
  data: unknown

  constructor(status: number, data: unknown) {
    const body = data as { message?: string; error?: string } | null
    super(body?.error || body?.message || `HTTP ${status}`)
    this.status = status
    this.data = data
  }
}

export function errorText(err: unknown, fallback: string): string {
  if (err instanceof HttpError) {
    const data = err.data as { error?: string; message?: string; errors?: Record<string, string[]> } | null
    const firstField = data?.errors ? Object.values(data.errors).flat().find(Boolean) : undefined
    return data?.error || firstField || data?.message || fallback
  }
  if (err && typeof err === 'object' && 'data' in err) {
    const data = (err as { data?: { error?: string; message?: string; errors?: Record<string, string[]> } | string }).data
    if (typeof data === 'string' && data.trim()) return data.trim()
    if (data && typeof data === 'object') {
      const firstField = data.errors ? Object.values(data.errors).flat().find(Boolean) : undefined
      return data.error || firstField || data.message || fallback
    }
  }
  if (err && typeof err === 'object' && 'error' in err) {
    const nested = (err as { error?: unknown }).error
    if (nested && nested !== err) return errorText(nested, fallback)
  }
  if (err instanceof Error && err.message) {
    return err.message
  }
  return fallback
}
