import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import type { SerializedError } from '@reduxjs/toolkit'

type ErrorBody = {
  message?: string
  errors?: Record<string, string[] | undefined>
}

export function apiErrorMessage(err: unknown, fallback = 'Помилка'): string {
  if (err && typeof err === 'object' && 'data' in err) {
    const data = (err as FetchBaseQueryError).data as ErrorBody | string | undefined
    if (typeof data === 'string' && data.trim()) {
      return data.trim()
    }
    if (data && typeof data === 'object') {
      const firstField = data.errors
        ? Object.values(data.errors).flat().find(Boolean)
        : undefined
      if (firstField) {
        return firstField
      }
      if (typeof data.message === 'string' && data.message.trim()) {
        return data.message.trim()
      }
    }
  }

  if (err && typeof err === 'object' && 'message' in err) {
    const message = (err as SerializedError | Error).message
    if (typeof message === 'string' && message.trim()) {
      return message.trim()
    }
  }

  return fallback
}
