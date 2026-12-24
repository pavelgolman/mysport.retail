import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  api,
  getAuthToken,
  setAuthToken,
  type Dashboard,
  type MerchantUser,
  type Paginated,
  type Store,
} from './api'
import { t } from './i18n'
import { bootTelegram, telegramApp, telegramStartCode } from './telegram'

type AppState = {
  ready: boolean
  error: string | null
  needsInvite: boolean
  user: MerchantUser | null
  stores: Store[]
  storeId: number | null
  dashboard: Dashboard | null
  setStoreId: (id: number) => void
  submitInvite: (code: string) => Promise<void>
  refreshDashboard: () => Promise<void>
}

const AppContext = createContext<AppState | null>(null)
const STORE_KEY = 'business_store_id'

async function loginTelegram(code?: string) {
  const initData = telegramApp()?.initData?.trim() ?? ''
  if (initData) {
    return api<{ access_token: string; user: MerchantUser }>('/api/merchant/auth/telegram', {
      method: 'POST',
      auth: false,
      body: { init_data: initData, ...(code ? { code } : {}) },
    })
  }

  const devId = Number(import.meta.env.VITE_DEV_TELEGRAM_ID ?? 0)
  if (Number.isFinite(devId) && devId > 0) {
    return api<{ access_token: string; user: MerchantUser }>('/api/merchant/auth/telegram', {
      method: 'POST',
      auth: false,
      body: {
        telegram_id: devId,
        name: import.meta.env.VITE_DEV_TELEGRAM_NAME || `Telegram ${devId}`,
        ...(code ? { code } : {}),
      },
    })
  }

  throw new Error(t('auth_error'))
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [needsInvite, setNeedsInvite] = useState(false)
  const [user, setUser] = useState<MerchantUser | null>(null)
  const [stores, setStores] = useState<Store[]>([])
  const [storeId, setStoreIdState] = useState<number | null>(null)
  const [dashboard, setDashboard] = useState<Dashboard | null>(null)

  const setStoreId = useCallback((id: number) => {
    localStorage.setItem(STORE_KEY, String(id))
    setStoreIdState(id)
  }, [])

  const loadWorkspace = useCallback(async (nextStoreId?: number | null) => {
    const [me, storePayload] = await Promise.all([
      api<MerchantUser>('/api/merchant/auth/me'),
      api<Paginated<Store>>('/api/merchant/stores?limit=100'),
    ])
    const saved = Number(localStorage.getItem(STORE_KEY) || 0)
    const selected = nextStoreId
      ?? storePayload.data.find((store) => store.id === saved)?.id
      ?? storePayload.data[0]?.id
      ?? null
    if (selected) localStorage.setItem(STORE_KEY, String(selected))
    const dash = await api<Dashboard>(`/api/merchant/dashboard${selected ? `?store_id=${selected}` : ''}`)
    setUser(me)
    setStores(storePayload.data)
    setStoreIdState(selected)
    setDashboard(dash)
    setNeedsInvite(false)
    setError(null)
    document.title = me.merchant?.name || 'Business'
  }, [])

  const refreshDashboard = useCallback(async () => {
    const dash = await api<Dashboard>(`/api/merchant/dashboard${storeId ? `?store_id=${storeId}` : ''}`)
    setDashboard(dash)
  }, [storeId])

  const submitInvite = useCallback(async (code: string) => {
    const session = await loginTelegram(code.trim())
    setAuthToken(session.access_token)
    await loadWorkspace()
    setReady(true)
  }, [loadWorkspace])

  useEffect(() => {
    bootTelegram()
    let cancelled = false

    async function boot() {
      try {
        if (getAuthToken()) {
          try {
            await loadWorkspace()
            if (!cancelled) setReady(true)
            return
          } catch {
            setAuthToken(null)
          }
        }

        const code = telegramStartCode() || String(import.meta.env.VITE_DEV_INVITE_CODE ?? '').trim()
        try {
          const session = await loginTelegram(code || undefined)
          if (cancelled) return
          setAuthToken(session.access_token)
          await loadWorkspace()
        } catch (err) {
          const inviteNeeded = err instanceof Error && (
            err.message.includes('Invite code') || err.message.includes('invite')
          )
          const status = (err as { status?: number }).status
          if (!cancelled && (inviteNeeded || status === 422)) {
            setNeedsInvite(true)
            setError(null)
          } else if (!cancelled) {
            setError(err instanceof Error ? err.message : t('auth_error'))
          }
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : t('auth_error'))
      } finally {
        if (!cancelled) setReady(true)
      }
    }

    void boot()
    return () => {
      cancelled = true
    }
  }, [loadWorkspace])

  useEffect(() => {
    if (!ready || !user || !storeId) return
    void refreshDashboard()
  }, [ready, user, storeId, refreshDashboard])

  const value = useMemo<AppState>(() => ({
    ready,
    error,
    needsInvite,
    user,
    stores,
    storeId,
    dashboard,
    setStoreId,
    submitInvite,
    refreshDashboard,
  }), [ready, error, needsInvite, user, stores, storeId, dashboard, setStoreId, submitInvite, refreshDashboard])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error('App is not ready')
  return value
}
