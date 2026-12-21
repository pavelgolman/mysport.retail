import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import { Button, CircularProgress, Stack, TextField, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import LogoField from '../../components/LogoField.tsx'
import MerchantSelect from '../../components/MerchantSelect.tsx'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { PageContainer, Surface } from '../../components/ui/Surface.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import type { StoreContacts } from '../../types.ts'
import {
  useCreateStoreMutation,
  useDeleteStoreLogoMutation,
  useGetStoreQuery,
  useUpdateStoreMutation,
  useUploadStoreLogoMutation,
} from './api.ts'

const emptyContacts = (): StoreContacts => ({
  phone_display: '',
  phone_tel: '',
  email: '',
  address: '',
  hours: '',
  maps_url: '',
  maps_embed: '',
})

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

  const [merchantId, setMerchantId] = useState<number | ''>('')
  const [domain, setDomain] = useState('')
  const [landingDomain, setLandingDomain] = useState('')
  const [name, setName] = useState('')
  const [contacts, setContacts] = useState<StoreContacts>(emptyContacts)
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
    setContacts({ ...emptyContacts(), ...(store?.contacts || {}) })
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
        contacts,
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
              <Typography variant="subtitle1" sx={{ fontWeight: 700, pt: 1 }}>
                {t('admin.stores.contacts')}
              </Typography>
              <TextField
                label={t('admin.stores.phone_display')}
                value={contacts.phone_display || ''}
                onChange={(e) => setContacts((current) => ({ ...current, phone_display: e.target.value }))}
              />
              <TextField
                label={t('admin.stores.phone_tel')}
                value={contacts.phone_tel || ''}
                onChange={(e) => setContacts((current) => ({ ...current, phone_tel: e.target.value }))}
              />
              <TextField
                label={t('admin.stores.email')}
                value={contacts.email || ''}
                onChange={(e) => setContacts((current) => ({ ...current, email: e.target.value }))}
              />
              <TextField
                label={t('admin.stores.address')}
                value={contacts.address || ''}
                onChange={(e) => setContacts((current) => ({ ...current, address: e.target.value }))}
                multiline
                minRows={2}
              />
              <TextField
                label={t('admin.stores.hours')}
                value={contacts.hours || ''}
                onChange={(e) => setContacts((current) => ({ ...current, hours: e.target.value }))}
                multiline
                minRows={2}
              />
              <TextField
                label={t('admin.stores.maps_url')}
                value={contacts.maps_url || ''}
                onChange={(e) => setContacts((current) => ({ ...current, maps_url: e.target.value }))}
              />
              <TextField
                label={t('admin.stores.maps_embed')}
                value={contacts.maps_embed || ''}
                onChange={(e) => setContacts((current) => ({ ...current, maps_embed: e.target.value }))}
              />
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
      </Stack>
    </PageContainer>
  )
}
