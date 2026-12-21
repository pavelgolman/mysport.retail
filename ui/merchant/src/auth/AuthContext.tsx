import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { getManagerCopy } from '../locales/getCopy.ts'
import { getStoredManagerLocale } from '../locales/localeStorage.ts'
import { useLazyMeQuery, useLoginMutation, useLogoutMutation } from '../services/merchantApi.ts'
import type { MerchantUser } from '../types.ts'
import { getToken, setStoredStoreId, setToken } from './authStorage.ts'

type AuthContextValue = {
  isInitialized: boolean
  isAuthenticated: boolean
  user: MerchantUser | null
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isInitialized, setIsInitialized] = useState(false)
  const [user, setUser] = useState<MerchantUser | null>(null)
  const [triggerMe] = useLazyMeQuery()
  const [loginMutation] = useLoginMutation()
  const [logoutMutation] = useLogoutMutation()

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      const token = getToken()
      if (!token) {
        if (!cancelled) {
          setUser(null)
          setIsInitialized(true)
        }
        return
      }

      try {
        const me = await triggerMe().unwrap()
        if (!cancelled) {
          setUser(me)
        }
      } catch {
        if (!cancelled) {
          setToken(null)
          setUser(null)
        }
      } finally {
        if (!cancelled) {
          setIsInitialized(true)
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [triggerMe])

  const login = useCallback(
    async (email: string, password: string) => {
      const { access_token: token, user: nextUser } = await loginMutation({ email, password }).unwrap()
      if (!token) {
        throw new Error(getManagerCopy(getStoredManagerLocale()).auth.tokenMissingFromServer)
      }
      setToken(token)
      setStoredStoreId(null)
      setUser(nextUser)
    },
    [loginMutation],
  )

  const logout = useCallback(async () => {
    try {
      await logoutMutation().unwrap()
    } catch {
      // Token may already be invalid; local session is cleared anyway.
    }
    setToken(null)
    setStoredStoreId(null)
    setUser(null)
  }, [logoutMutation])

  const value = useMemo(
    () => ({
      isInitialized,
      isAuthenticated: Boolean(user),
      user,
      login,
      logout,
    }),
    [isInitialized, user, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
