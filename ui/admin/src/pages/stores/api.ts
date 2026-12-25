import type { Paginated, Store, StoreWebhookInfo } from '../../types.ts'
import { adminApi } from '../../services/adminApi.ts'

export type StorePayload = {
  merchant_id: number
  domain: string
  landing_domain?: string | null
  name: string
  theme: string
  telegram_bot_name?: string | null
  telegram_bot_token?: string | null
  telegram_dev_auth?: boolean
}

export type StoreDeliveryPayload = {
  delivery_novaposhta?: boolean
  delivery_meest?: boolean
  delivery_ukrposhta?: boolean
  delivery_pickup?: boolean
  novaposhta_api_key?: string | null
  ukrposhta_bearer?: string | null
  meest_login?: string | null
  meest_password?: string | null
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
    updateStoreDelivery: build.mutation<Store, StoreDeliveryPayload & { id: number }>({
      query: ({ id, ...body }) => ({ url: `/stores/${id}/delivery`, method: 'PUT', body }),
      invalidatesTags: ['Stores'],
    }),
    deleteStore: build.mutation<void, number>({
      query: (id) => ({ url: `/stores/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Stores'],
    }),
    uploadStoreLogo: build.mutation<Store, { id: number; file: File }>({
      query: ({ id, file }) => {
        const body = new FormData()
        body.append('logo', file)
        return { url: `/stores/${id}/logo`, method: 'POST', body }
      },
      invalidatesTags: ['Stores'],
    }),
    deleteStoreLogo: build.mutation<Store, number>({
      query: (id) => ({ url: `/stores/${id}/logo`, method: 'DELETE' }),
      invalidatesTags: ['Stores'],
    }),
    getStoreWebhook: build.query<StoreWebhookInfo, number | string>({
      query: (id) => `/stores/${id}/telegram/webhook`,
      providesTags: ['StoreWebhooks'],
    }),
    registerStoreWebhook: build.mutation<StoreWebhookInfo, number>({
      query: (id) => ({ url: `/stores/${id}/telegram/webhook`, method: 'POST' }),
      invalidatesTags: ['StoreWebhooks'],
    }),
  }),
})

export const {
  useGetStoresQuery,
  useGetStoreQuery,
  useCreateStoreMutation,
  useUpdateStoreMutation,
  useUpdateStoreDeliveryMutation,
  useDeleteStoreMutation,
  useUploadStoreLogoMutation,
  useDeleteStoreLogoMutation,
  useLazyGetStoreWebhookQuery,
  useRegisterStoreWebhookMutation,
} = storesApi
