import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useAuth } from '../auth/AuthContext.tsx'
import { getStoredStoreId, setStoredStoreId } from '../auth/authStorage.ts'
import { useGetStoresQuery } from '../pages/stores/api.ts'
import type { Store } from '../types.ts'

type StoreContextValue = {
  stores: Store[]
  store: Store | null
  storeId: number | null
  isLoading: boolean
  setStoreId: (id: number) => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  const { data, isFetching, isSuccess } = useGetStoresQuery({ limit: 100 }, { skip: !isAuthenticated })
  const stores = data?.data ?? []
  const [storeId, setStoreIdState] = useState<number | null>(() => getStoredStoreId())

  useEffect(() => {
    if (!isAuthenticated) {
      setStoreIdState(null)
      return
    }
    if (!isSuccess) return

    if (!stores.length) {
      setStoreIdState(null)
      setStoredStoreId(null)
      return
    }

    const exists = storeId != null && stores.some((item) => item.id === storeId)
    if (!exists) {
      const first = stores[0].id
      setStoreIdState(first)
      setStoredStoreId(first)
    }
  }, [isAuthenticated, isSuccess, stores, storeId])

  const setStoreId = useCallback((id: number) => {
    setStoreIdState(id)
    setStoredStoreId(id)
  }, [])

  const store = useMemo(
    () => stores.find((item) => item.id === storeId) ?? null,
    [stores, storeId],
  )

  const value = useMemo(
    () => ({
      stores,
      store,
      storeId: store?.id ?? null,
      isLoading: isAuthenticated && (isFetching || !isSuccess),
      setStoreId,
    }),
    [stores, store, isAuthenticated, isFetching, isSuccess, setStoreId],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) {
    throw new Error('useStore must be used within StoreProvider')
  }
  return ctx
}
