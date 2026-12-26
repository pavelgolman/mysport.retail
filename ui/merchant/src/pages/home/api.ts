import type { HomeBlocksPayload } from '../../types.ts'
import { merchantApi } from '../../services/merchantApi.ts'

export const homeApi = merchantApi.injectEndpoints({
  endpoints: (build) => ({
    getHome: build.query<HomeBlocksPayload, number>({
      query: (storeId) => `/stores/${storeId}/home`,
      providesTags: ['Home'],
    }),
    updateHome: build.mutation<HomeBlocksPayload, { storeId: number; blocks: Record<string, number[]> }>({
      query: ({ storeId, blocks }) => ({ url: `/stores/${storeId}/home`, method: 'PUT', body: { blocks } }),
      invalidatesTags: ['Home'],
    }),
  }),
})

export const { useGetHomeQuery, useUpdateHomeMutation } = homeApi
