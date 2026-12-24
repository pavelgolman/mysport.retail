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
  telegram_bot_name?: string | null
  telegram_bot_token_set?: boolean
  telegram_dev_auth?: boolean
  contacts?: StoreContacts | null
  merchant?: Merchant | null
  logo?: MediaItem | null
}

export type Settings = {
  telegram_bot_name?: string | null
  telegram_bot_token_set?: boolean
  telegram_dev_auth?: boolean
  brightdata_api_key_set?: boolean
  brightdata_zone?: string | null
  brightdata_country?: string | null
}

export type StoreWebhookInfo = {
  url: string
  pending_update_count: number
  last_error_message?: string | null
  last_error_date?: number | null
  expected_url: string
}

export type MerchantUser = {
  id: number
  merchant_id: number
  name: string
  email: string
  phone?: string | null
  status: 'active' | 'blocked'
  telegram_id?: number | null
  telegram_username?: string | null
  merchant?: Merchant | null
}

export type MerchantUserInvite = {
  id: number
  code: string
  bot_name?: string | null
  telegram_url?: string | null
  used_at?: string | null
  revoked_at?: string | null
  created_at?: string | null
}

export type MerchantUserInviteState = {
  telegram_id?: number | null
  telegram_username?: string | null
  invite: MerchantUserInvite | null
}

export type AdminUser = {
  id: number
  name?: string
  email?: string
  phone?: string | null
  status?: string
}
