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

export type MerchantSettings = {
  host_promo?: string | null
  host_shop?: string | null
}

export type Merchant = {
  id: number
  key: string
  name: string
  settings?: MerchantSettings | null
  logo?: MediaItem | null
}

export type Store = {
  id: number
  merchant_id: number
  domain: string
  name: string
  merchant?: Merchant | null
  logo?: MediaItem | null
}

export type MerchantUser = {
  id: number
  merchant_id: number
  name: string
  email: string
  phone?: string | null
  status: 'active' | 'blocked'
  merchant?: Merchant | null
}

export type AdminUser = {
  id: number
  name?: string
  email?: string
  phone?: string | null
  status?: string
}
