import type { Paginated, Store } from '../../types.ts'
import { adminApi } from '../../services/adminApi.ts'

export type StorePayload = {
  merchant_id: number
  domain: string
  name: string
}

export const storesApi = adminApi.injectEndpoints({
  endpoints: (build) => ({
    getStores: build.query<Paginated<Store>, { page?: number; limit?: number; q?: string; merchant_id?: number }>({
      query: (params) => ({ url: '/stores', params }),
      providesTags: ['Stores'],
    }),
    getStore: build.query<Store, number | string>({
      query: (id) => `/stores/${id}`,
      providesTags: ['Stores'],
    }),
    createStore: build.mutation<Store, StorePayload>({
      query: (body) => ({ url: '/stores', method: 'POST', body }),
      invalidatesTags: ['Stores'],
    }),
    updateStore: build.mutation<Store, StorePayload & { id: number }>({
      query: ({ id, ...body }) => ({ url: `/stores/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Stores'],
    }),
    deleteStore: build.mutation<void, number>({
      query: (id) => ({ url: `/stores/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Stores'],
    }),
  }),
})

export const {
  useGetStoresQuery,
  useGetStoreQuery,
  useCreateStoreMutation,
  useUpdateStoreMutation,
  useDeleteStoreMutation,
} = storesApi
