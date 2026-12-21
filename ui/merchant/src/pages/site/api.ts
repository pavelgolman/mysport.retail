import type { MerchantSite, SiteContent } from '../../types.ts'
import { merchantApi } from '../../services/merchantApi.ts'

export const siteApi = merchantApi.injectEndpoints({
  endpoints: (build) => ({
    getSite: build.query<MerchantSite, void>({
      query: () => '/site',
      providesTags: ['Site'],
    }),
    updateSite: build.mutation<MerchantSite, { content: SiteContent }>({
      query: (body) => ({ url: '/site', method: 'PUT', body }),
      invalidatesTags: ['Site'],
    }),
  }),
})

export const { useGetSiteQuery, useUpdateSiteMutation } = siteApi
