import { Button, CircularProgress, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import type { Store } from '../../types.ts'
import { useUpdateStoreDeliveryMutation } from './api.ts'

export default function StoreDeliveryForm({ store }: { store: Store }) {
  const { t } = useT()
  const { toast } = useFeedback()
  const [updateStoreDelivery] = useUpdateStoreDeliveryMutation()
  const [deliveryNovaposhta, setDeliveryNovaposhta] = useState(false)
  const [deliveryMeest, setDeliveryMeest] = useState(false)
  const [deliveryUkrposhta, setDeliveryUkrposhta] = useState(false)
  const [deliveryPickup, setDeliveryPickup] = useState(false)
  const [novaPoshtaApiKey, setNovaPoshtaApiKey] = useState('')
  const [ukrposhtaBearer, setUkrposhtaBearer] = useState('')
  const [meestLogin, setMeestLogin] = useState('')
  const [meestPassword, setMeestPassword] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setDeliveryNovaposhta(Boolean(store.delivery?.delivery_novaposhta))
    setDeliveryMeest(Boolean(store.delivery?.delivery_meest))
    setDeliveryUkrposhta(Boolean(store.delivery?.delivery_ukrposhta))
    setDeliveryPickup(Boolean(store.delivery?.delivery_pickup))
    setNovaPoshtaApiKey('')
    setUkrposhtaBearer('')
    setMeestLogin(store.delivery?.meest_login || '')
    setMeestPassword('')
  }, [store])

  const submit = async () => {
    setSaving(true)
    try {
      await updateStoreDelivery({
        id: store.id,
        delivery_novaposhta: deliveryNovaposhta,
        delivery_meest: deliveryMeest,
        delivery_ukrposhta: deliveryUkrposhta,
        delivery_pickup: deliveryPickup,
        meest_login: meestLogin.trim() || null,
        ...(novaPoshtaApiKey.trim() ? { novaposhta_api_key: novaPoshtaApiKey.trim() } : {}),
        ...(ukrposhtaBearer.trim() ? { ukrposhta_bearer: ukrposhtaBearer.trim() } : {}),
        ...(meestPassword.trim() ? { meest_password: meestPassword.trim() } : {}),
      }).unwrap()
      toast(t('app.common.saved'), 'success')
    } catch (err) {
      toast(errorText(err, t('app.common.error')), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Stack spacing={2.5} maxWidth={560}>
      <Typography variant="body2" color="text.secondary">
        {t('admin.stores.delivery')}
      </Typography>
      <TextField select label={t('admin.stores.delivery_novaposhta')} value={deliveryNovaposhta ? '1' : '0'} onChange={(e) => setDeliveryNovaposhta(e.target.value === '1')}>
        <MenuItem value="0">{t('admin.stores.delivery_off')}</MenuItem>
        <MenuItem value="1">{t('admin.stores.delivery_on')}</MenuItem>
      </TextField>
      {deliveryNovaposhta ? (
        <TextField
          label={t('admin.stores.novaposhta_api_key')}
          value={novaPoshtaApiKey}
          onChange={(e) => setNovaPoshtaApiKey(e.target.value)}
          type="password"
          helperText={store.delivery?.novaposhta_api_key_set ? t('admin.stores.delivery_secret_set') : undefined}
        />
      ) : null}
      <TextField select label={t('admin.stores.delivery_meest')} value={deliveryMeest ? '1' : '0'} onChange={(e) => setDeliveryMeest(e.target.value === '1')}>
        <MenuItem value="0">{t('admin.stores.delivery_off')}</MenuItem>
        <MenuItem value="1">{t('admin.stores.delivery_on')}</MenuItem>
      </TextField>
      {deliveryMeest ? (
        <>
          <TextField label={t('admin.stores.meest_login')} value={meestLogin} onChange={(e) => setMeestLogin(e.target.value)} />
          <TextField
            label={t('admin.stores.meest_password')}
            value={meestPassword}
            onChange={(e) => setMeestPassword(e.target.value)}
            type="password"
            helperText={store.delivery?.meest_password_set ? t('admin.stores.delivery_secret_set') : undefined}
          />
        </>
      ) : null}
      <TextField select label={t('admin.stores.delivery_ukrposhta')} value={deliveryUkrposhta ? '1' : '0'} onChange={(e) => setDeliveryUkrposhta(e.target.value === '1')}>
        <MenuItem value="0">{t('admin.stores.delivery_off')}</MenuItem>
        <MenuItem value="1">{t('admin.stores.delivery_on')}</MenuItem>
      </TextField>
      {deliveryUkrposhta ? (
        <TextField
          label={t('admin.stores.ukrposhta_bearer')}
          value={ukrposhtaBearer}
          onChange={(e) => setUkrposhtaBearer(e.target.value)}
          type="password"
          helperText={store.delivery?.ukrposhta_bearer_set ? t('admin.stores.delivery_secret_set') : undefined}
        />
      ) : null}
      <TextField select label={t('admin.stores.delivery_pickup')} value={deliveryPickup ? '1' : '0'} onChange={(e) => setDeliveryPickup(e.target.value === '1')}>
        <MenuItem value="0">{t('admin.stores.delivery_off')}</MenuItem>
        <MenuItem value="1">{t('admin.stores.delivery_on')}</MenuItem>
      </TextField>
      <Button variant="contained" onClick={() => void submit()} disabled={saving}>
        {saving ? <CircularProgress size={22} color="inherit" /> : t('admin.actions.save')}
      </Button>
    </Stack>
  )
}
