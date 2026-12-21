export type Paginated<T> = {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export type MediaItem = {
  id: number
  url: string
  file_name: string
  mime_type?: string | null
  size?: number
}

export type Merchant = {
  id: number
  key: string
  name: string
  logo?: MediaItem | null
}

export type Store = {
  id: number
  merchant_id: number
  domain: string
  name: string
  logo?: MediaItem | null
}

export type Category = {
  id: number
  store_id: number
  name: string
  parent_id?: number | null
  parent?: Category | null
  main_media_id?: number | null
  main_image?: MediaItem | null
  photos?: MediaItem[]
}

export type Warehouse = {
  id: number
  store_id: number
  name: string
  address: string
  logo?: MediaItem | null
}

export type Product = {
  id: number
  store_id: number
  name: string
  description?: string | null
  is_active: boolean
  main_media_id?: number | null
  main_image?: MediaItem | null
  photos?: MediaItem[]
  categories?: Category[]
  category_ids?: number[]
}

export type ProductStock = {
  id: number
  product_id: number
  warehouse_id: number
  warehouse?: Warehouse | null
  color?: string | null
  size?: string | null
  price: string | number
  quantity: number
  sold: number
  left: number
}

export type MerchantUser = {
  id: number
  merchant_id?: number
  name?: string
  email?: string
  phone?: string | null
  status?: string
  merchant?: Merchant | null
}

export type SiteContent = Record<string, unknown>

export type MerchantSite = {
  merchant_id: number
  host_promo?: string | null
  content: SiteContent
}
