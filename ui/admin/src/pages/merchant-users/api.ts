import type { MerchantUser, MerchantUserInvite, MerchantUserInviteState, Paginated } from '../../types.ts'
import { adminApi } from '../../services/adminApi.ts'

export type MerchantUserPayload = {
  merchant_id: number
  name: string
  email: string
  phone?: string | null
  status?: 'active' | 'blocked'
  password?: string
}

export const merchantUsersApi = adminApi.injectEndpoints({
  endpoints: (build) => ({
    getMerchantUsers: build.query<
      Paginated<MerchantUser>,
      { page?: number; limit?: number; q?: string; merchant_id?: number }
    >({
      query: (params) => ({ url: '/merchant-users', params }),
      providesTags: ['MerchantUsers'],
    }),
    getMerchantUser: build.query<MerchantUser, number | string>({
      query: (id) => `/merchant-users/${id}`,
      providesTags: ['MerchantUsers'],
    }),
    createMerchantUser: build.mutation<MerchantUser, MerchantUserPayload>({
      query: (body) => ({ url: '/merchant-users', method: 'POST', body }),
      invalidatesTags: ['MerchantUsers'],
    }),
    updateMerchantUser: build.mutation<MerchantUser, MerchantUserPayload & { id: number }>({
      query: ({ id, ...body }) => ({ url: `/merchant-users/${id}`, method: 'PUT', body }),
      invalidatesTags: ['MerchantUsers'],
    }),
    deleteMerchantUser: build.mutation<void, number>({
      query: (id) => ({ url: `/merchant-users/${id}`, method: 'DELETE' }),
      invalidatesTags: ['MerchantUsers'],
    }),
    getMerchantUserInvite: build.query<MerchantUserInviteState, number | string>({
      query: (id) => `/merchant-users/${id}/invite`,
      providesTags: ['MerchantUserInvites'],
    }),
    createMerchantUserInvite: build.mutation<MerchantUserInvite, number>({
      query: (id) => ({ url: `/merchant-users/${id}/invite`, method: 'POST' }),
      invalidatesTags: ['MerchantUserInvites', 'MerchantUsers'],
    }),
    unlinkMerchantUserTelegram: build.mutation<void, number>({
      query: (id) => ({ url: `/merchant-users/${id}/telegram`, method: 'DELETE' }),
      invalidatesTags: ['MerchantUserInvites', 'MerchantUsers'],
    }),
  }),
})

export const {
  useGetMerchantUsersQuery,
  useGetMerchantUserQuery,
  useCreateMerchantUserMutation,
  useUpdateMerchantUserMutation,
  useDeleteMerchantUserMutation,
  useGetMerchantUserInviteQuery,
  useCreateMerchantUserInviteMutation,
  useUnlinkMerchantUserTelegramMutation,
} = merchantUsersApi
