import { useEffect, useState } from 'react'
import { api, type ProductListResponse, type ShopProduct } from '@mysport/store-core'

/** Simple product list fetch for rails and suggestions. */
export function useProducts(query: string) {
  const [state, setState] = useState<{ query: string; items: ShopProduct[] | null }>({ query, items: null })

  useEffect(() => {
    let cancelled = false
    api<ProductListResponse>(`/api/shop/products?${query}`, { auth: false })
      .then((payload) => { if (!cancelled) setState({ query, items: payload.data }) })
      .catch(() => { if (!cancelled) setState({ query, items: [] }) })
    return () => { cancelled = true }
  }, [query])

  return state.query === query ? state.items : null
}
