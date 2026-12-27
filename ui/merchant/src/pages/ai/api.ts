import type { MerchantAiSettings } from '../../types.ts'
import { merchantApi } from '../../services/merchantApi.ts'

export const aiApi = merchantApi.injectEndpoints({
  endpoints: (build) => ({
    getAi: build.query<MerchantAiSettings, void>({
      query: () => '/ai',
      providesTags: ['Ai'],
    }),
    updateAi: build.mutation<MerchantAiSettings, Partial<MerchantAiSettings> & { api_key?: string; embedding_api_key?: string }>({
      query: (body) => ({ url: '/ai', method: 'PUT', body }),
      invalidatesTags: ['Ai'],
    }),
    indexAi: build.mutation<{ indexed: number; skipped: number; products: number; settings: MerchantAiSettings }, void>({
      query: () => ({ url: '/ai/index', method: 'POST' }),
      invalidatesTags: ['Ai'],
    }),
  }),
})

export const { useGetAiQuery, useUpdateAiMutation, useIndexAiMutation } = aiApi
