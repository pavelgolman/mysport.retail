import StoreRoundedIcon from '@mui/icons-material/StoreRounded'
import { Button, CircularProgress, Stack, TextField, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { PageContainer, SectionCard, Surface } from '../../components/ui/Surface.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import { useStore } from '../../store/StoreContext.tsx'
import type { StoreContacts } from '../../types.ts'
import { useGetStoreQuery, useUpdateStoreMutation } from './api.ts'

const emptyContacts = (): StoreContacts => ({
  phone_display: '',
  phone_tel: '',
  email: '',
  address: '',
  hours: '',
  maps_url: '',
  maps_embed: '',
})

export default function StorePage() {
  const { t } = useT()
  const { toast } = useFeedback()
  const { storeId } = useStore()
  const { data: store = null, isFetching, error } = useGetStoreQuery(storeId!, { skip: !storeId })
  const [updateStore] = useUpdateStoreMutation()
  const [landingDomain, setLandingDomain] = useState('')
  const [contacts, setContacts] = useState<StoreContacts>(emptyContacts)
  const [saving, setSaving] = useState(false)

  const title = t('merchant.storeSettings.title')

  useEffect(() => {
    document.title = title
  }, [title])

  useEffect(() => {
    if (error) toast(errorText(error, t('app.common.error')), 'error')
  }, [error, t, toast])

  useEffect(() => {
    setLandingDomain(store?.landing_domain || '')
    setContacts({ ...emptyContacts(), ...(store?.contacts || {}) })
  }, [store])

  const submit = async () => {
    if (!storeId) return
    setSaving(true)
    try {
      const saved = await updateStore({
        id: storeId,
        landing_domain: landingDomain.trim() || null,
        contacts,
      }).unwrap()
      setLandingDomain(saved.landing_domain || '')
      setContacts({ ...emptyContacts(), ...(saved.contacts || {}) })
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
        <SectionCard
          title={store?.name || t('merchant.store.label')}
          subtitle={store?.domain || t('merchant.store.required')}
          icon={<StoreRoundedIcon />}
        />
        <Surface sx={{ p: { xs: 2, sm: 3 } }}>
          {!storeId ? (
            <Typography color="text.secondary">{t('merchant.store.required')}</Typography>
          ) : isFetching && !store ? (
            <CircularProgress />
          ) : (
            <Stack spacing={2.5} maxWidth={560}>
              <TextField
                label={t('merchant.storeSettings.landing_domain')}
                value={landingDomain}
                onChange={(e) => setLandingDomain(e.target.value)}
                placeholder="promo.example.com"
              />
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {t('merchant.storeSettings.contacts')}
              </Typography>
              <TextField
                label={t('merchant.storeSettings.phone_display')}
                value={contacts.phone_display || ''}
                onChange={(e) => setContacts((current) => ({ ...current, phone_display: e.target.value }))}
              />
              <TextField
                label={t('merchant.storeSettings.phone_tel')}
                value={contacts.phone_tel || ''}
                onChange={(e) => setContacts((current) => ({ ...current, phone_tel: e.target.value }))}
              />
              <TextField
                label={t('merchant.storeSettings.email')}
                value={contacts.email || ''}
                onChange={(e) => setContacts((current) => ({ ...current, email: e.target.value }))}
              />
              <TextField
                label={t('merchant.storeSettings.address')}
                value={contacts.address || ''}
                onChange={(e) => setContacts((current) => ({ ...current, address: e.target.value }))}
                multiline
                minRows={2}
              />
              <TextField
                label={t('merchant.storeSettings.hours')}
                value={contacts.hours || ''}
                onChange={(e) => setContacts((current) => ({ ...current, hours: e.target.value }))}
                multiline
                minRows={2}
              />
              <TextField
                label={t('merchant.storeSettings.maps_url')}
                value={contacts.maps_url || ''}
                onChange={(e) => setContacts((current) => ({ ...current, maps_url: e.target.value }))}
              />
              <TextField
                label={t('merchant.storeSettings.maps_embed')}
                value={contacts.maps_embed || ''}
                onChange={(e) => setContacts((current) => ({ ...current, maps_embed: e.target.value }))}
              />
              <Button variant="contained" onClick={() => void submit()} disabled={saving} sx={{ alignSelf: 'flex-start' }}>
                {saving ? <CircularProgress size={22} color="inherit" /> : t('merchant.actions.save')}
              </Button>
            </Stack>
          )}
        </Surface>
      </Stack>
    </PageContainer>
  )
}
