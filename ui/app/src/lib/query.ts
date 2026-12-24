import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { api } from '@mysport/store-core'
import type { ProductListResponse, ShopProduct } from '@mysport/store-core'

type Entry = { data?: unknown; error?: string; at: number; loading: boolean }

const STALE_MS = 60_000
const EMPTY: Entry = { at: 0, loading: false }
const entries = new Map<string, Entry>()
const listeners = new Set<() => void>()

function write(key: string, patch: Partial<Entry>) {
  entries.set(key, { ...(entries.get(key) ?? EMPTY), ...patch })
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

async function load(key: string, request: () => Promise<unknown>) {
  if (entries.get(key)?.loading) return
  write(key, { loading: true, error: undefined })
  try {
    write(key, { data: await request(), at: Date.now(), loading: false })
  } catch (error) {
    write(key, { loading: false, error: error instanceof Error ? error.message : 'Request failed' })
  }
}

function useEntry(key: string | null) {
  return useSyncExternalStore(subscribe, () => (key ? entries.get(key) ?? EMPTY : EMPTY))
}

/** Puts known data on screen at once. It stays stale, so the next reader still refreshes it. */
export function seedQuery(path: string, data: unknown) {
  write(path, { data, at: 0 })
}

export function invalidateQueries(prefix: string) {
  for (const [key, entry] of entries) {
    if (key.startsWith(prefix)) entries.set(key, { ...entry, at: 0 })
  }
}

/** GET with a memory cache: instant on return, refreshed in the background. */
export function useQuery<T>(path: string | null, auth = false) {
  const entry = useEntry(path)

  const reload = useCallback(() => {
    if (path) void load(path, () => api<T>(path, { auth }))
  }, [path, auth])

  useEffect(() => {
    if (!path) return
    const refresh = () => {
      if (document.visibilityState === 'visible' && Date.now() - (entries.get(path)?.at ?? 0) > STALE_MS) reload()
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [path, reload])

  return {
    data: entry.data as T | undefined,
    error: entry.data === undefined ? entry.error : undefined,
    loading: entry.loading || (path !== null && entry.data === undefined && !entry.error),
    reload,
  }
}

type Pages = { items: ShopProduct[]; total: number; page: number; last: number }

export function useProductPages(query: string) {
  const key = `pages:${query}`
  const entry = useEntry(key)
  const pages = entry.data as Pages | undefined

  const loadPage = useCallback((page: number) => load(key, async () => {
    const payload = await api<ProductListResponse>(`/api/shop/products?${query}${query ? '&' : ''}limit=24&page=${page}`, { auth: false })
    const previous = page > 1 ? (entries.get(key)?.data as Pages | undefined)?.items ?? [] : []
    const seen = new Set(previous.map((item) => item.id))
    return {
      items: [...previous, ...payload.data.filter((item) => !seen.has(item.id))],
      total: payload.total,
      page: payload.current_page,
      last: payload.last_page,
    } satisfies Pages
  }), [key, query])

  useEffect(() => {
    const current = entries.get(key)
    // Refreshing a deep list would drop the scroll position, so only the first page revalidates.
    const deep = ((current?.data as Pages | undefined)?.page ?? 0) > 1
    if (!current?.data || (!deep && Date.now() - current.at > STALE_MS)) void loadPage(1)
  }, [key, loadPage])

  const hasMore = pages !== undefined && pages.page < pages.last
  const loadMore = useCallback(() => {
    const current = entries.get(key)?.data as Pages | undefined
    if (current && current.page < current.last) void loadPage(current.page + 1)
  }, [key, loadPage])

  return { pages, error: entry.error, loading: entry.loading, hasMore, loadMore, reload: () => void loadPage(1) }
}
