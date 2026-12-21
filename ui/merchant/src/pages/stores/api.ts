import type { Paginated, Store } from '../../types.ts'
import { merchantApi } from '../../services/merchantApi.ts'

export const storesApi = merchantApi.injectEndpoints({
  endpoints: (build) => ({
    getStores: build.query<Paginated<Store>, { page?: number; limit?: number; q?: string } | void>({
      query: (params) => ({ url: '/stores', params: params ?? { limit: 100 } }),
      providesTags: ['Stores'],
    }),
  }),
})

export const { useGetStoresQuery } = storesApi
