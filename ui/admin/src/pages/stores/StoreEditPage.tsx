import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import { Button, CircularProgress, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import LogoField from '../../components/LogoField.tsx'
import MerchantSelect from '../../components/MerchantSelect.tsx'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { PageContainer, Surface } from '../../components/ui/Surface.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import {
  useCreateStoreMutation,
  useDeleteStoreLogoMutation,
  useGetStoreQuery,
  useLazyGetStoreWebhookQuery,
  useRegisterStoreWebhookMutation,
  useUpdateStoreMutation,
  useUploadStoreLogoMutation,
} from './api.ts'
import StoreDeliveryForm from './StoreDeliveryForm.tsx'

const STORE_THEMES = ['nest', 'evara', 'hanne', 'premium'] as const

export default function StoreEditPage() {
  const { t } = useT()
  const { id } = useParams()
  const navigate = useNavigate()
  const { toast } = useFeedback()
  const isEdit = Boolean(id)

  const { data: store = null, isFetching: loading, error } = useGetStoreQuery(id!, { skip: !id })
  const [createStore] = useCreateStoreMutation()
  const [updateStore] = useUpdateStoreMutation()
  const [uploadLogo] = useUploadStoreLogoMutation()
  const [deleteLogo] = useDeleteStoreLogoMutation()
  const [checkWebhook, { isFetching: checkingWebhook }] = useLazyGetStoreWebhookQuery()
  const [registerWebhook, { isLoading: registeringWebhook }] = useRegisterStoreWebhookMutation()
  const [webhookInfo, setWebhookInfo] = useState<string | null>(null)

  const [merchantId, setMerchantId] = useState<number | ''>('')
  const [domain, setDomain] = useState('')
  const [landingDomain, setLandingDomain] = useState('')
  const [name, setName] = useState('')
  const [theme, setTheme] = useState<(typeof STORE_THEMES)[number]>('nest')
  const [telegramBotName, setTelegramBotName] = useState('')
  const [telegramBotToken, setTelegramBotToken] = useState('')
  const [telegramDevAuth, setTelegramDevAuth] = useState(false)
  const [saving, setSaving] = useState(false)

  const title = isEdit ? t('admin.stores.edit') : t('admin.stores.new')

  useEffect(() => {
    document.title = title
  }, [title])

  useEffect(() => {
    if (error) toast(errorText(error, t('app.common.error')), 'error')
  }, [error, t, toast])

  useEffect(() => {
    setMerchantId(store?.merchant_id || '')
    setDomain(store?.domain || '')
    setLandingDomain(store?.landing_domain || '')
    setName(store?.name || '')
    setTheme(STORE_THEMES.find((key) => key === store?.theme) ?? 'nest')
    setTelegramBotName(store?.telegram_bot_name || '')
    setTelegramBotToken('')
    setTelegramDevAuth(Boolean(store?.telegram_dev_auth))
  }, [store])

  const submit = async () => {
    if (!merchantId) return
    setSaving(true)
    try {
      const payload = {
        merchant_id: merchantId,
        domain: domain.trim(),
        landing_domain: landingDomain.trim() || null,
        name: name.trim(),
        theme,
        telegram_bot_name: telegramBotName.trim() || null,
        telegram_dev_auth: telegramDevAuth,
        ...(telegramBotToken.trim() ? { telegram_bot_token: telegramBotToken.trim() } : {}),
      }
      const saved = isEdit
        ? await updateStore({ id: Number(id), ...payload }).unwrap()
        : await createStore(payload).unwrap()
      toast(t('app.common.saved'), 'success')
      if (!isEdit && saved.id) navigate(`/stores/edit/${saved.id}`, { replace: true })
    } catch (err) {
      toast(errorText(err, t('app.common.error')), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <PageContainer>
      <Stack spacing={2}>
        <Button component={RouterLink} to="/stores" startIcon={<ArrowBackRoundedIcon />} sx={{ alignSelf: 'flex-start' }}>
          {t('admin.actions.back')}
        </Button>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          {title}
        </Typography>
        <Surface sx={{ p: { xs: 2, sm: 3 } }}>
          {loading && isEdit && !store ? (
            <CircularProgress />
          ) : (
            <Stack spacing={2.5} maxWidth={560}>
              <MerchantSelect
                label={t('admin.stores.merchant')}
                value={merchantId}
                onChange={setMerchantId}
              />
              <TextField label={t('admin.stores.domain')} value={domain} onChange={(e) => setDomain(e.target.value)} required />
              <TextField
                label={t('admin.stores.landing_domain')}
                value={landingDomain}
                onChange={(e) => setLandingDomain(e.target.value)}
                placeholder="promo.example.com"
              />
              <TextField label={t('admin.stores.name')} value={name} onChange={(e) => setName(e.target.value)} required />
              <TextField
                select
                label={t('admin.stores.theme')}
                value={theme}
                onChange={(e) => setTheme(e.target.value as (typeof STORE_THEMES)[number])}
              >
                {STORE_THEMES.map((key) => (
                  <MenuItem key={key} value={key}>
                    {t(`admin.stores.themes.${key}`)}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label={t('admin.stores.telegram_bot_name')}
                value={telegramBotName}
                onChange={(e) => setTelegramBotName(e.target.value)}
                placeholder="demoretailbot"
                helperText="https://app.retail.mysport.global/<telegram bot name>"
              />
              <TextField
                label={t('admin.stores.telegram_bot_token')}
                value={telegramBotToken}
                onChange={(e) => setTelegramBotToken(e.target.value)}
                type="password"
                helperText={store?.telegram_bot_token_set ? t('admin.stores.telegram_bot_token_set') : undefined}
              />
              {isEdit ? (
                <Stack spacing={1.5}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                    <Button
                      variant="outlined"
                      disabled={registeringWebhook || !store?.telegram_bot_token_set}
                      onClick={() => {
                        void registerWebhook(Number(id))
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
                      disabled={checkingWebhook || !store?.telegram_bot_token_set}
                      onClick={() => {
                        void checkWebhook(Number(id))
                          .unwrap()
                          .then((info) => {
                            const error = info.last_error_message ? ` · ${t('admin.stores.webhook_error')}: ${info.last_error_message}` : ''
                            setWebhookInfo(`${info.url || '—'} · ${t('admin.stores.webhook_pending')}: ${info.pending_update_count}${error}`)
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
              ) : null}
              <TextField
                select
                label={t('admin.stores.telegram_dev_auth')}
                value={telegramDevAuth ? '1' : '0'}
                onChange={(e) => setTelegramDevAuth(e.target.value === '1')}
              >
                <MenuItem value="0">Ні</MenuItem>
                <MenuItem value="1">Так</MenuItem>
              </TextField>
              <Button
                variant="contained"
                onClick={() => void submit()}
                disabled={saving || !merchantId || !domain.trim() || !name.trim()}
              >
                {saving ? <CircularProgress size={22} color="inherit" /> : t('admin.actions.save')}
              </Button>
              {isEdit ? (
                <LogoField
                  logo={store?.logo}
                  onUpload={async (file) => {
                    try {
                      await uploadLogo({ id: Number(id), file }).unwrap()
                    } catch (err) {
                      toast(errorText(err, t('app.common.error')), 'error')
                    }
                  }}
                  onDelete={async () => {
                    try {
                      await deleteLogo(Number(id)).unwrap()
                    } catch (err) {
                      toast(errorText(err, t('app.common.error')), 'error')
                    }
                  }}
                />
              ) : (
                <Typography variant="body2" color="text.secondary">
                  {t('admin.logo.after_save')}
                </Typography>
              )}
            </Stack>
          )}
        </Surface>
        {isEdit && store ? (
          <Surface sx={{ p: { xs: 2, sm: 3 } }}>
            <StoreDeliveryForm store={store} />
          </Surface>
        ) : null}
      </Stack>
    </PageContainer>
  )
}
