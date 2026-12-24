import { createApi } from '@reduxjs/toolkit/query/react'
import type { AdminUser } from '../types.ts'
import { adminBaseQuery } from './base.ts'

export type LoginResponse = {
  token_type: string
  access_token: string
  expires_in: number
  user: AdminUser
}

export const adminApi = createApi({
  reducerPath: 'adminApi',
  baseQuery: adminBaseQuery,
  tagTypes: ['Me', 'Merchants', 'Stores', 'StoreWebhooks', 'MerchantUsers', 'MerchantUserInvites', 'Settings', 'SettingsWebhooks'],
  endpoints: (build) => ({
    login: build.mutation<LoginResponse, { email: string; password: string }>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
    }),
    me: build.query<AdminUser, void>({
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

export const { useLoginMutation, useLazyMeQuery, useLogoutMutation } = adminApi
