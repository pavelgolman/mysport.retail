import type { Settings, StoreWebhookInfo } from '../../types.ts'
import { adminApi } from '../../services/adminApi.ts'

export type SettingsPayload = {
  telegram_bot_name?: string | null
  telegram_bot_token?: string | null
  telegram_dev_auth?: boolean
  brightdata_api_key?: string | null
  brightdata_zone?: string | null
  brightdata_country?: string | null
}

export const settingsApi = adminApi.injectEndpoints({
  endpoints: (build) => ({
    getSettings: build.query<Settings, void>({
      query: () => '/settings',
      providesTags: ['Settings'],
    }),
    updateSettings: build.mutation<Settings, SettingsPayload>({
      query: (body) => ({ url: '/settings', method: 'PUT', body }),
      invalidatesTags: ['Settings'],
    }),
    getSettingsWebhook: build.query<StoreWebhookInfo, void>({
      query: () => '/settings/telegram/webhook',
      providesTags: ['SettingsWebhooks'],
    }),
    registerSettingsWebhook: build.mutation<StoreWebhookInfo, void>({
      query: () => ({ url: '/settings/telegram/webhook', method: 'POST' }),
      invalidatesTags: ['SettingsWebhooks'],
    }),
  }),
})

export const {
  useGetSettingsQuery,
  useUpdateSettingsMutation,
  useLazyGetSettingsWebhookQuery,
  useRegisterSettingsWebhookMutation,
} = settingsApi
