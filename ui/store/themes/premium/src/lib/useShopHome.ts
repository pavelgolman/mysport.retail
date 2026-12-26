import { useEffect, useState } from 'react'
import { api, type ShopHomeResponse, type ShopProduct } from '@mysport/store-core'

export function useShopHome() {
  const [home, setHome] = useState<ShopHomeResponse | null>(null)

  useEffect(() => {
    let cancelled = false
    api<ShopHomeResponse>('/api/shop/home', { auth: false })
      .then((payload) => { if (!cancelled) setHome(payload) })
      .catch(() => { if (!cancelled) setHome({ theme: '', blocks: {} }) })
    return () => { cancelled = true }
  }, [])

  const block = (key: keyof ShopHomeResponse['blocks']): ShopProduct[] | null =>
    home === null ? null : home.blocks[key] ?? []

  return { home, block }
}
