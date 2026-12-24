import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import {
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import MerchantSelect from '../../components/MerchantSelect.tsx'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { PageContainer, Surface } from '../../components/ui/Surface.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import {
  useCreateMerchantUserInviteMutation,
  useCreateMerchantUserMutation,
  useGetMerchantUserInviteQuery,
  useGetMerchantUserQuery,
  useUnlinkMerchantUserTelegramMutation,
  useUpdateMerchantUserMutation,
} from './api.ts'

export default function MerchantUserEditPage() {
  const { t } = useT()
  const { id } = useParams()
  const navigate = useNavigate()
  const { toast } = useFeedback()
  const isEdit = Boolean(id)

  const { data: user = null, isFetching: loading, error } = useGetMerchantUserQuery(id!, { skip: !id })
  const [createUser] = useCreateMerchantUserMutation()
  const [updateUser] = useUpdateMerchantUserMutation()
  const { data: inviteState = null } = useGetMerchantUserInviteQuery(id!, { skip: !id })
  const [createInvite, { isLoading: creatingInvite }] = useCreateMerchantUserInviteMutation()
  const [unlinkTelegram, { isLoading: unlinking }] = useUnlinkMerchantUserTelegramMutation()

  const [merchantId, setMerchantId] = useState<number | ''>('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [status, setStatus] = useState<'active' | 'blocked'>('active')
  const [password, setPassword] = useState('')
  const [saving, setSaving] = useState(false)

  const title = isEdit ? t('admin.merchant_users.edit') : t('admin.merchant_users.new')

  useEffect(() => {
    document.title = title
  }, [title])

  useEffect(() => {
    if (error) toast(errorText(error, t('app.common.error')), 'error')
  }, [error, t, toast])

  useEffect(() => {
    setMerchantId(user?.merchant_id || '')
    setName(user?.name || '')
    setEmail(user?.email || '')
    setPhone(user?.phone || '')
    setStatus(user?.status || 'active')
    setPassword('')
  }, [user])

  const submit = async () => {
    if (!merchantId) return
    setSaving(true)
    try {
      const payload = {
        merchant_id: merchantId,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        status,
        ...(password ? { password } : {}),
      }
      const saved = isEdit
        ? await updateUser({ id: Number(id), ...payload }).unwrap()
        : await createUser({ ...payload, password }).unwrap()
      toast(t('app.common.saved'), 'success')
      if (!isEdit && saved.id) navigate(`/merchant-users/edit/${saved.id}`, { replace: true })
    } catch (err) {
      toast(errorText(err, t('app.common.error')), 'error')
    } finally {
      setSaving(false)
    }
  }

  const canSave = Boolean(merchantId && name.trim() && email.trim() && (isEdit || password))
  const inviteUrl = inviteState?.invite?.telegram_url || inviteState?.invite?.code || ''

  const copyInvite = async () => {
    if (!inviteUrl) return
    await navigator.clipboard.writeText(inviteUrl)
    toast(t('admin.merchant_users.invite_copied'), 'success')
  }

  return (
    <PageContainer>
      <Stack spacing={2}>
        <Button component={RouterLink} to="/merchant-users" startIcon={<ArrowBackRoundedIcon />} sx={{ alignSelf: 'flex-start' }}>
          {t('admin.actions.back')}
        </Button>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          {title}
        </Typography>
        <Surface sx={{ p: { xs: 2, sm: 3 } }}>
          {loading && isEdit && !user ? (
            <CircularProgress />
          ) : (
            <Stack spacing={2.5} maxWidth={560}>
              <MerchantSelect
                label={t('admin.merchant_users.merchant')}
                value={merchantId}
                onChange={setMerchantId}
              />
              <TextField label={t('admin.merchant_users.name')} value={name} onChange={(e) => setName(e.target.value)} required />
              <TextField label={t('admin.merchant_users.email')} value={email} onChange={(e) => setEmail(e.target.value)} required />
              <TextField label={t('admin.merchant_users.phone')} value={phone} onChange={(e) => setPhone(e.target.value)} />
              <FormControl fullWidth>
                <InputLabel>{t('admin.merchant_users.status')}</InputLabel>
                <Select
                  label={t('admin.merchant_users.status')}
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'active' | 'blocked')}
                >
                  <MenuItem value="active">{t('admin.merchant_users.status_active')}</MenuItem>
                  <MenuItem value="blocked">{t('admin.merchant_users.status_blocked')}</MenuItem>
                </Select>
              </FormControl>
              <TextField
                label={isEdit ? t('admin.merchant_users.password_optional') : t('admin.merchant_users.password')}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required={!isEdit}
              />
              <Button variant="contained" onClick={() => void submit()} disabled={saving || !canSave}>
                {saving ? <CircularProgress size={22} color="inherit" /> : t('admin.actions.save')}
              </Button>
            </Stack>
          )}
        </Surface>
        {isEdit && user ? (
          <Surface sx={{ p: { xs: 2, sm: 3 } }}>
            <Stack spacing={2} maxWidth={560}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                {t('admin.merchant_users.invite_title')}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t('admin.merchant_users.invite_hint')}
              </Typography>
              <Typography variant="body2">
                {inviteState?.telegram_id
                  ? `${t('admin.merchant_users.telegram_linked')}: ${inviteState.telegram_id}${inviteState.telegram_username ? ` (@${inviteState.telegram_username})` : ''}`
                  : t('admin.merchant_users.telegram_unlinked')}
              </Typography>
              {inviteState?.invite ? (
                <>
                  <TextField
                    label={t('admin.merchant_users.invite_code')}
                    value={inviteState.invite.code}
                    slotProps={{ input: { readOnly: true } }}
                  />
                  {inviteState.invite.telegram_url ? (
                    <TextField
                      label="Telegram"
                      value={inviteState.invite.telegram_url}
                      slotProps={{ input: { readOnly: true } }}
                    />
                  ) : null}
                </>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  {t('admin.merchant_users.invite_empty')}
                </Typography>
              )}
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                <Button
                  variant="contained"
                  disabled={creatingInvite}
                  onClick={() => {
                    void createInvite(Number(id))
                      .unwrap()
                      .then(() => toast(t('app.common.saved'), 'success'))
                      .catch((err) => toast(errorText(err, t('app.common.error')), 'error'))
                  }}
                >
                  {inviteState?.invite ? t('admin.merchant_users.invite_refresh') : t('admin.merchant_users.invite_create')}
                </Button>
                <Button variant="outlined" disabled={!inviteUrl} onClick={() => void copyInvite()}>
                  {t('admin.merchant_users.invite_copy')}
                </Button>
                {inviteState?.telegram_id ? (
                  <Button
                    color="warning"
                    disabled={unlinking}
                    onClick={() => {
                      void unlinkTelegram(Number(id))
                        .unwrap()
                        .then(() => toast(t('app.common.saved'), 'success'))
                        .catch((err) => toast(errorText(err, t('app.common.error')), 'error'))
                    }}
                  >
                    {t('admin.merchant_users.telegram_unlink')}
                  </Button>
                ) : null}
              </Stack>
            </Stack>
          </Surface>
        ) : null}
      </Stack>
    </PageContainer>
  )
}
