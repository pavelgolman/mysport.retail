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

export type StoreContacts = {
  phone_display?: string
  phone_tel?: string
  email?: string
  address?: string
  hours?: string
  maps_url?: string
  maps_embed?: string
}

export type Store = {
  id: number
  merchant_id: number
  domain: string
  landing_domain?: string | null
  name: string
  theme?: string
  contacts?: StoreContacts | null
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

export type HomeBlockKey =
  | 'hero'
  | 'featured'
  | 'new_in'
  | 'for_you'
  | 'popular'
  | 'deals'
  | 'app_new'
  | 'app_popular'

export type HomeBlock = {
  key: HomeBlockKey
  limit: number
  product_ids: number[]
  products: Product[]
}

export type HomeBlocksPayload = {
  theme: string
  blocks: HomeBlock[]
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

export type MerchantCustomerOrder = {
  id: number
  store_id: number
  name?: string | null
  email?: string | null
  phone?: string | null
  currency?: string | null
  total: string
  status: string
  created_at?: string | null
}

export type MerchantCustomer = {
  id: number
  name?: string | null
  email?: string | null
  phone?: string | null
  telegram_id?: number | null
  telegram_username?: string | null
  orders_count?: number
  created_at?: string | null
  orders?: MerchantCustomerOrder[]
}

export type SiteContent = Record<string, unknown>

export type MerchantSite = {
  merchant_id: number
  landing_domain?: string | null
  content: SiteContent
}

export type AiProvider = 'openai' | 'anthropic'

export type MerchantAiSettings = {
  enabled: boolean
  provider: AiProvider
  model: string
  voice_model: string
  api_key_set: boolean
  instructions?: string | null
  products_count: number
  indexed_count: number
  ready: boolean
}
