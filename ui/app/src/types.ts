import type { Media, OrderDelivery } from '@mysport/store-core'

export type OrderStatus = 'new' | 'processing' | 'done' | 'cancelled'

export type OrderItem = {
  id: number
  product_id: number
  product_stock_id: number | null
  name: string
  color: string | null
  size: string | null
  image: Media | null
  quantity: number
  price: string
  total: string
}

export type Order = {
  id: number
  status: OrderStatus
  currency: string
  total: string
  name: string
  phone: string | null
  delivery?: OrderDelivery | null
  created_at: string
  updated_at: string
  items: OrderItem[]
}

export type OrderListResponse = {
  data: Order[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export type CatalogFacets = {
  colors: string[]
  sizes: string[]
  price_min: string | null
  price_max: string | null
}
