export type Media = {
  id: number
  url: string
  file_name: string
  mime_type: string
  size: number
}

export type ShopCategory = {
  id: number
  name: string
  parent_id: number | null
  main_image: Media | null
  products_count?: number
}

export type ShopStock = {
  id: number
  color: string | null
  size: string | null
  price: string
  left: number
}

export type ShopProduct = {
  id: number
  name: string
  description: string | null
  price: string | null
  left: number
  in_stock: boolean
  default_stock_id: number | null
  main_image: Media | null
  photos: Media[]
  categories: ShopCategory[]
  stocks: ShopStock[]
}

export type ShopBootstrap = {
  host: string
  locale: string
  currency: string
  currency_label: string
  merchant: {
    id: number
    key: string
    name: string
    logo: { id: number; url: string } | null
  }
  store: {
    id: number
    name: string
    domain: string
    landing_domain?: string | null
    theme: string
    contacts: {
      phone_display: string
      phone_tel: string
      email: string
      address: string
      hours: string
      maps_url: string
      maps_embed: string
    }
    delivery_methods?: ShopDeliveryMethod[]
  }
}

export type DeliveryMethodId = 'novaposhtaua' | 'meestexpress' | 'ukrposhta' | 'pickup'

export type ShopPickupContact = {
  id: number
  address: string
  hours: string
  phone_display: string
}

export type ShopDeliveryMethod = {
  id: DeliveryMethodId
  lookup: boolean
  address?: string
  hours?: string
  contacts?: ShopPickupContact[]
}

export type DeliveryPayload = {
  delivery_method?: DeliveryMethodId
  store_contact_id?: number
  delivery_city?: string
  delivery_city_ref?: string
  delivery_point?: string
  delivery_point_ref?: string
}

export type OrderDelivery = {
  delivery_method?: DeliveryMethodId | string | null
  store_contact_id?: number | null
  delivery_city?: string | null
  delivery_point?: string | null
  delivery_address?: string | null
}

export type Customer = {
  id: number
  name: string | null
  email: string | null
  phone: string | null
  telegram_id: number | null
  telegram_username: string | null
  is_guest: boolean
}

export type CartItem = {
  id: number
  quantity: number
  price: string
  total: string
  stock: { id: number; color: string | null; size: string | null; left: number } | null
  product: ShopProduct
}

export type CartPayload = {
  id: number
  count: number
  subtotal: string
  currency: string
  items: CartItem[]
}

export type ProductListResponse = {
  data: ShopProduct[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export type ShopHomeBlock =
  | 'hero'
  | 'featured'
  | 'new_in'
  | 'for_you'
  | 'popular'
  | 'deals'
  | 'app_new'
  | 'app_popular'

export type ShopHomeResponse = {
  theme: string
  blocks: Partial<Record<ShopHomeBlock, ShopProduct[]>>
}
