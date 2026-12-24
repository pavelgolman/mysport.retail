import { Button, CircularProgress, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { PageContainer, Surface } from '../../components/ui/Surface.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import {
  useGetSettingsQuery,
  useLazyGetSettingsWebhookQuery,
  useRegisterSettingsWebhookMutation,
  useUpdateSettingsMutation,
} from './api.ts'

export default function SettingsPage() {
  const { t } = useT()
  const { toast } = useFeedback()
  const { data: settings = null, isFetching: loading, error } = useGetSettingsQuery()
  const [updateSettings] = useUpdateSettingsMutation()
  const [checkWebhook, { isFetching: checkingWebhook }] = useLazyGetSettingsWebhookQuery()
  const [registerWebhook, { isLoading: registeringWebhook }] = useRegisterSettingsWebhookMutation()
  const [webhookInfo, setWebhookInfo] = useState<string | null>(null)

  const [telegramBotName, setTelegramBotName] = useState('')
  const [telegramBotToken, setTelegramBotToken] = useState('')
  const [telegramDevAuth, setTelegramDevAuth] = useState(false)
  const [brightDataApiKey, setBrightDataApiKey] = useState('')
  const [brightDataZone, setBrightDataZone] = useState('')
  const [brightDataCountry, setBrightDataCountry] = useState('ua')
  const [saving, setSaving] = useState(false)

  const title = t('admin.settings.title')

  useEffect(() => {
    document.title = title
  }, [title])

  useEffect(() => {
    if (error) toast(errorText(error, t('app.common.error')), 'error')
  }, [error, t, toast])

  useEffect(() => {
    setTelegramBotName(settings?.telegram_bot_name || '')
    setTelegramBotToken('')
    setTelegramDevAuth(Boolean(settings?.telegram_dev_auth))
    setBrightDataApiKey('')
    setBrightDataZone(settings?.brightdata_zone || '')
    setBrightDataCountry(settings?.brightdata_country || 'ua')
  }, [settings])

  const submit = async () => {
    setSaving(true)
    try {
      await updateSettings({
        telegram_bot_name: telegramBotName.trim() || null,
        telegram_dev_auth: telegramDevAuth,
        ...(telegramBotToken.trim() ? { telegram_bot_token: telegramBotToken.trim() } : {}),
        brightdata_zone: brightDataZone.trim() || null,
        brightdata_country: brightDataCountry.trim() || null,
        ...(brightDataApiKey.trim() ? { brightdata_api_key: brightDataApiKey.trim() } : {}),
      }).unwrap()
      toast(t('app.common.saved'), 'success')
    } catch (err) {
      toast(errorText(err, t('app.common.error')), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <PageContainer>
      <Stack spacing={2}>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          {title}
        </Typography>
        <Surface sx={{ p: { xs: 2, sm: 3 } }}>
          {loading && !settings ? (
            <CircularProgress />
          ) : (
            <Stack spacing={2.5} maxWidth={560}>
              <Typography variant="body2" color="text.secondary">
                {t('admin.settings.business_bot')}
              </Typography>
              <TextField
                label={t('admin.stores.telegram_bot_name')}
                value={telegramBotName}
                onChange={(e) => setTelegramBotName(e.target.value)}
                placeholder="demobusinessbot"
              />
              <TextField
                label={t('admin.stores.telegram_bot_token')}
                value={telegramBotToken}
                onChange={(e) => setTelegramBotToken(e.target.value)}
                type="password"
                helperText={settings?.telegram_bot_token_set ? t('admin.stores.telegram_bot_token_set') : undefined}
              />
              <Stack spacing={1.5}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                  <Button
                    variant="outlined"
                    disabled={registeringWebhook || !settings?.telegram_bot_token_set}
                    onClick={() => {
                      void registerWebhook()
                        .unwrap()
                        .then((info) => {
                          setWebhookInfo(`${info.url || info.expected_url} · ${t('admin.stores.webhook_pending')}: ${info.pending_update_count}`)
                          toast(t('admin.stores.webhook_ok'), 'success')
                        })
                        .catch((err) => toast(errorText(err, t('app.common.error')), 'error'))
                    }}
                  >
                    {t('admin.stores.webhook_register')}
                  </Button>
                  <Button
                    variant="outlined"
                    disabled={checkingWebhook || !settings?.telegram_bot_token_set}
                    onClick={() => {
                      void checkWebhook()
                        .unwrap()
                        .then((info) => {
                          const webhookError = info.last_error_message ? ` · ${t('admin.stores.webhook_error')}: ${info.last_error_message}` : ''
                          setWebhookInfo(`${info.url || '—'} · ${t('admin.stores.webhook_pending')}: ${info.pending_update_count}${webhookError}`)
                        })
                        .catch((err) => toast(errorText(err, t('app.common.error')), 'error'))
                    }}
                  >
                    {t('admin.stores.webhook_check')}
                  </Button>
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  {webhookInfo || t('admin.stores.webhook_empty')}
                </Typography>
              </Stack>
              <TextField
                select
                label={t('admin.stores.telegram_dev_auth')}
                value={telegramDevAuth ? '1' : '0'}
                onChange={(e) => setTelegramDevAuth(e.target.value === '1')}
              >
                <MenuItem value="0">Ні</MenuItem>
                <MenuItem value="1">Так</MenuItem>
              </TextField>
              <Typography variant="body2" color="text.secondary">
                {t('admin.settings.brightdata')}
              </Typography>
              <TextField
                label={t('admin.settings.brightdata_api_key')}
                value={brightDataApiKey}
                onChange={(e) => setBrightDataApiKey(e.target.value)}
                type="password"
                helperText={settings?.brightdata_api_key_set ? t('admin.settings.brightdata_api_key_set') : undefined}
              />
              <TextField
                label={t('admin.settings.brightdata_zone')}
                value={brightDataZone}
                onChange={(e) => setBrightDataZone(e.target.value)}
                placeholder="web_unlocker1"
              />
              <TextField
                label={t('admin.settings.brightdata_country')}
                value={brightDataCountry}
                onChange={(e) => setBrightDataCountry(e.target.value)}
                placeholder="ua"
              />
              <Button variant="contained" onClick={() => void submit()} disabled={saving}>
                {saving ? <CircularProgress size={22} color="inherit" /> : t('admin.actions.save')}
              </Button>
            </Stack>
          )}
        </Surface>
      </Stack>
    </PageContainer>
  )
}
