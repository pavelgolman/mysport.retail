import { createApi } from '@reduxjs/toolkit/query/react'
import type { MerchantUser } from '../types.ts'
import { merchantBaseQuery } from './base.ts'

export type LoginResponse = {
  token_type: string
  access_token: string
  expires_in: number
  user: MerchantUser
}

export const merchantApi = createApi({
  reducerPath: 'merchantApi',
  baseQuery: merchantBaseQuery,
  tagTypes: ['Me', 'Stores', 'Categories', 'Products', 'Warehouses', 'Stocks', 'Site', 'Home', 'Ai', 'Customers'],
  endpoints: (build) => ({
    login: build.mutation<LoginResponse, { email: string; password: string }>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
    }),
    me: build.query<MerchantUser, void>({
      query: () => '/auth/me',
      providesTags: ['Me'],
    }),
    logout: build.mutation<{ message: string }, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
    }),
  }),
})

export const { useLoginMutation, useLazyMeQuery, useLogoutMutation } = merchantApi
