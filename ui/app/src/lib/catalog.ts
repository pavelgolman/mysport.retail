export type CatalogFilters = {
  q: string
  category_id: string
  sort: string
  in_stock: boolean
  price_min: string
  price_max: string
  colors: string[]
  sizes: string[]
}

export const SORTS = ['', 'popular', 'price_asc', 'price_desc'] as const

export function readFilters(params: URLSearchParams): CatalogFilters {
  return {
    q: params.get('q') ?? '',
    category_id: params.get('category_id') ?? '',
    sort: params.get('sort') ?? '',
    in_stock: params.get('in_stock') === '1',
    price_min: params.get('price_min') ?? '',
    price_max: params.get('price_max') ?? '',
    colors: params.getAll('colors[]'),
    sizes: params.getAll('sizes[]'),
  }
}

export function writeFilters(filters: CatalogFilters) {
  const params = new URLSearchParams()
  if (filters.q) params.set('q', filters.q)
  if (filters.category_id) params.set('category_id', filters.category_id)
  if (filters.sort) params.set('sort', filters.sort)
  if (filters.in_stock) params.set('in_stock', '1')
  if (filters.price_min) params.set('price_min', filters.price_min)
  if (filters.price_max) params.set('price_max', filters.price_max)
  filters.colors.forEach((value) => params.append('colors[]', value))
  filters.sizes.forEach((value) => params.append('sizes[]', value))
  return params
}

export const NO_FILTERS = { in_stock: false, price_min: '', price_max: '', colors: [] as string[], sizes: [] as string[] }

export function countFilters(filters: CatalogFilters) {
  return Number(filters.in_stock) + Number(Boolean(filters.price_min || filters.price_max)) + filters.colors.length + filters.sizes.length
}
