import type { Merchant, Paginated } from '../../types.ts'
import { adminApi } from '../../services/adminApi.ts'

export type MerchantPayload = {
  key: string
  name: string
  settings: {
    host_promo?: string | null
    host_shop?: string | null
  }
}

export const merchantsApi = adminApi.injectEndpoints({
  endpoints: (build) => ({
    getMerchants: build.query<Paginated<Merchant>, { page?: number; limit?: number; q?: string }>({
      query: (params) => ({ url: '/merchants', params }),
      providesTags: ['Merchants'],
    }),
    getMerchant: build.query<Merchant, number | string>({
      query: (id) => `/merchants/${id}`,
      providesTags: ['Merchants'],
    }),
    createMerchant: build.mutation<Merchant, MerchantPayload>({
      query: (body) => ({ url: '/merchants', method: 'POST', body }),
      invalidatesTags: ['Merchants'],
    }),
    updateMerchant: build.mutation<Merchant, MerchantPayload & { id: number }>({
      query: ({ id, ...body }) => ({ url: `/merchants/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Merchants'],
    }),
    deleteMerchant: build.mutation<void, number>({
      query: (id) => ({ url: `/merchants/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Merchants'],
    }),
    uploadMerchantLogo: build.mutation<Merchant, { id: number; file: File }>({
      query: ({ id, file }) => {
        const body = new FormData()
        body.append('logo', file)
        return { url: `/merchants/${id}/logo`, method: 'POST', body }
      },
      invalidatesTags: ['Merchants'],
    }),
    deleteMerchantLogo: build.mutation<Merchant, number>({
      query: (id) => ({ url: `/merchants/${id}/logo`, method: 'DELETE' }),
      invalidatesTags: ['Merchants'],
    }),
  }),
})

export const {
  useGetMerchantsQuery,
  useGetMerchantQuery,
  useCreateMerchantMutation,
  useUpdateMerchantMutation,
  useDeleteMerchantMutation,
  useUploadMerchantLogoMutation,
  useDeleteMerchantLogoMutation,
} = merchantsApi
