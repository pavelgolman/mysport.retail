import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import { Button, CircularProgress, Stack, TextField, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import LogoField from '../../components/LogoField.tsx'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { PageContainer, Surface } from '../../components/ui/Surface.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import {
  useCreateMerchantMutation,
  useDeleteMerchantLogoMutation,
  useGetMerchantQuery,
  useUpdateMerchantMutation,
  useUploadMerchantLogoMutation,
} from './api.ts'

export default function MerchantEditPage() {
  const { t } = useT()
  const { id } = useParams()
  const navigate = useNavigate()
  const { toast } = useFeedback()
  const isEdit = Boolean(id)

  const { data: merchant = null, isFetching: loading, error } = useGetMerchantQuery(id!, { skip: !id })
  const [createMerchant] = useCreateMerchantMutation()
  const [updateMerchant] = useUpdateMerchantMutation()
  const [uploadLogo] = useUploadMerchantLogoMutation()
  const [deleteLogo] = useDeleteMerchantLogoMutation()

  const [key, setKey] = useState('')
  const [name, setName] = useState('')
  const [hostPromo, setHostPromo] = useState('')
  const [hostShop, setHostShop] = useState('')
  const [saving, setSaving] = useState(false)

  const title = isEdit ? t('admin.merchants.edit') : t('admin.merchants.new')

  useEffect(() => {
    document.title = title
  }, [title])

  useEffect(() => {
    if (error) toast(errorText(error, t('app.common.error')), 'error')
  }, [error, t, toast])

  useEffect(() => {
    setKey(merchant?.key || '')
    setName(merchant?.name || '')
    setHostPromo(merchant?.settings?.host_promo || '')
    setHostShop(merchant?.settings?.host_shop || '')
  }, [merchant])

  const submit = async () => {
    setSaving(true)
    try {
      const payload = {
        key: key.trim(),
        name: name.trim(),
        settings: {
          host_promo: hostPromo.trim() || null,
          host_shop: hostShop.trim() || null,
        },
      }
      const saved = isEdit
        ? await updateMerchant({ id: Number(id), ...payload }).unwrap()
        : await createMerchant(payload).unwrap()
      toast(t('app.common.saved'), 'success')
      if (!isEdit && saved.id) navigate(`/merchants/edit/${saved.id}`, { replace: true })
    } catch (err) {
      toast(errorText(err, t('app.common.error')), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <PageContainer>
      <Stack spacing={2}>
        <Button component={RouterLink} to="/merchants" startIcon={<ArrowBackRoundedIcon />} sx={{ alignSelf: 'flex-start' }}>
          {t('admin.actions.back')}
        </Button>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          {title}
        </Typography>
        <Surface sx={{ p: { xs: 2, sm: 3 } }}>
          {loading && isEdit && !merchant ? (
            <CircularProgress />
          ) : (
            <Stack spacing={2.5} maxWidth={560}>
              <TextField label={t('admin.merchants.key')} value={key} onChange={(e) => setKey(e.target.value)} required />
              <TextField label={t('admin.merchants.name')} value={name} onChange={(e) => setName(e.target.value)} required />
              <TextField
                label={t('admin.merchants.host_promo')}
                value={hostPromo}
                onChange={(e) => setHostPromo(e.target.value)}
                placeholder="promo.example.com"
              />
              <TextField
                label={t('admin.merchants.host_shop')}
                value={hostShop}
                onChange={(e) => setHostShop(e.target.value)}
                placeholder="shop.example.com"
              />
              <Button variant="contained" onClick={() => void submit()} disabled={saving || !key.trim() || !name.trim()}>
                {saving ? <CircularProgress size={22} color="inherit" /> : t('admin.actions.save')}
              </Button>
              {isEdit ? (
                <LogoField
                  logo={merchant?.logo}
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
      </Stack>
    </PageContainer>
  )
}
