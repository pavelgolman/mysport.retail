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

export type MerchantUser = {
  id: number
  merchant_id?: number
  name?: string
  email?: string
  phone?: string | null
  status?: string
  merchant?: Merchant | null
}
