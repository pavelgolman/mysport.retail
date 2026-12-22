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
  currency?: string | null
}

export type StoreContacts = {
  phone_display?: string
  phone_tel?: string
  email?: string
  address?: string
  hours?: string
  maps_url?: string
  maps_embed?: string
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
  landing_domain?: string | null
  name: string
  theme: string
  contacts?: StoreContacts | null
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
