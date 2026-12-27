import type { MerchantCustomer, Paginated } from '../../types.ts'
import { merchantApi } from '../../services/merchantApi.ts'

export const customersApi = merchantApi.injectEndpoints({
  endpoints: (build) => ({
    getCustomers: build.query<Paginated<MerchantCustomer>, { page?: number; limit?: number; q?: string }>({
      query: (params) => ({ url: '/customers', params }),
      providesTags: ['Customers'],
    }),
    getCustomer: build.query<MerchantCustomer, number | string>({
      query: (id) => `/customers/${id}`,
      providesTags: ['Customers'],
    }),
  }),
})

export const { useGetCustomersQuery, useGetCustomerQuery } = customersApi
