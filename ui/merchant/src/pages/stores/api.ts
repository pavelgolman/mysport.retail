import type { Paginated, Store, StoreContacts } from '../../types.ts'
import { merchantApi } from '../../services/merchantApi.ts'

export const storesApi = merchantApi.injectEndpoints({
  endpoints: (build) => ({
    getStores: build.query<Paginated<Store>, { page?: number; limit?: number; q?: string } | void>({
      query: (params) => ({ url: '/stores', params: params ?? { limit: 100 } }),
      providesTags: ['Stores'],
    }),
    getStore: build.query<Store, number>({
      query: (id) => `/stores/${id}`,
      providesTags: ['Stores'],
    }),
    updateStore: build.mutation<Store, { id: number; landing_domain?: string | null; contacts?: StoreContacts }>({
      query: ({ id, ...body }) => ({ url: `/stores/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Stores'],
    }),
  }),
})

export const { useGetStoresQuery, useGetStoreQuery, useUpdateStoreMutation } = storesApi
