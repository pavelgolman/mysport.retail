import { fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query'
import { getToken } from '../auth/authStorage.ts'

const apiHost = String(import.meta.env.VITE_API_HOST ?? '').replace(/\/$/, '')

const publicEndpoints = new Set(['login'])

function appendParam(search: URLSearchParams, key: string, value: unknown) {
  if (value === undefined) return
  if (value === null) {
    search.append(key, '')
    return
  }
  if (Array.isArray(value)) {
    value.forEach((item) => appendParam(search, `${key}[]`, item))
    return
  }
  if (typeof value === 'object') {
    Object.entries(value as Record<string, unknown>).forEach(([k, v]) => {
      appendParam(search, `${key}[${k}]`, v)
    })
    return
  }
  search.append(key, String(value))
}

export function serializeLaravelParams(params: Record<string, unknown>): string {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => appendParam(search, k, v))
  return search.toString()
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: `${apiHost}/api/merchant`,
  prepareHeaders: (headers, { endpoint }) => {
    headers.set('Accept', 'application/json')

    if (!publicEndpoints.has(endpoint)) {
      const token = getToken()
      if (token) {
        headers.set('Authorization', `Bearer ${token}`)
      }
    }

    return headers
  },
  paramsSerializer: (params) => serializeLaravelParams(params as Record<string, unknown>),
})

export const merchantBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = (
  args,
  api,
  extra,
) => rawBaseQuery(args, api, extra)
