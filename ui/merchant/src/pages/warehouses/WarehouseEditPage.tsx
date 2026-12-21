import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import { Button, CircularProgress, Stack, TextField, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import LogoField from '../../components/LogoField.tsx'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { PageContainer, Surface } from '../../components/ui/Surface.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import { useStore } from '../../store/StoreContext.tsx'
import {
  useCreateWarehouseMutation,
  useDeleteWarehouseLogoMutation,
  useGetWarehouseQuery,
  useUpdateWarehouseMutation,
  useUploadWarehouseLogoMutation,
} from './api.ts'

export default function WarehouseEditPage() {
  const { t } = useT()
  const { id } = useParams()
  const navigate = useNavigate()
  const { toast } = useFeedback()
  const { storeId } = useStore()
  const isEdit = Boolean(id)

  const { data: warehouse = null, isFetching: loading, error } = useGetWarehouseQuery(
    { storeId: storeId!, id: id! },
    { skip: !storeId || !id },
  )
  const [createWarehouse] = useCreateWarehouseMutation()
  const [updateWarehouse] = useUpdateWarehouseMutation()
  const [uploadLogo] = useUploadWarehouseLogoMutation()
  const [deleteLogo] = useDeleteWarehouseLogoMutation()

  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [saving, setSaving] = useState(false)

  const title = isEdit ? t('merchant.warehouses.edit') : t('merchant.warehouses.new')

  useEffect(() => {
    document.title = title
  }, [title])

  useEffect(() => {
    if (error) toast(errorText(error, t('app.common.error')), 'error')
  }, [error, t, toast])

  useEffect(() => {
    setName(warehouse?.name || '')
    setAddress(warehouse?.address || '')
  }, [warehouse])

  const submit = async () => {
    if (!storeId) return
    setSaving(true)
    try {
      const payload = {
        storeId,
        name: name.trim(),
        address: address.trim(),
      }
      const saved = isEdit
        ? await updateWarehouse({ id: Number(id), ...payload }).unwrap()
        : await createWarehouse(payload).unwrap()
      toast(t('app.common.saved'), 'success')
      if (!isEdit && saved.id) navigate(`/warehouses/edit/${saved.id}`, { replace: true })
    } catch (err) {
      toast(errorText(err, t('app.common.error')), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <PageContainer>
      <Stack spacing={2}>
        <Button component={RouterLink} to="/warehouses" startIcon={<ArrowBackRoundedIcon />} sx={{ alignSelf: 'flex-start' }}>
          {t('merchant.actions.back')}
        </Button>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          {title}
        </Typography>
        <Surface sx={{ p: { xs: 2, sm: 3 } }}>
          {loading && isEdit && !warehouse ? (
            <CircularProgress />
          ) : (
            <Stack spacing={2.5} maxWidth={640}>
              <TextField label={t('merchant.warehouses.name')} value={name} onChange={(e) => setName(e.target.value)} required />
              <TextField label={t('merchant.warehouses.address')} value={address} onChange={(e) => setAddress(e.target.value)} required />
              <Button
                variant="contained"
                onClick={() => void submit()}
                disabled={saving || !storeId || !name.trim() || !address.trim()}
              >
                {saving ? <CircularProgress size={22} color="inherit" /> : t('merchant.actions.save')}
              </Button>
              {isEdit ? (
                <LogoField
                  logo={warehouse?.logo}
                  disabled={!storeId}
                  onUpload={async (file) => {
                    try {
                      await uploadLogo({ storeId: storeId!, id: Number(id), file }).unwrap()
                    } catch (err) {
                      toast(errorText(err, t('app.common.error')), 'error')
                    }
                  }}
                  onDelete={async () => {
                    try {
                      await deleteLogo({ storeId: storeId!, id: Number(id) }).unwrap()
                    } catch (err) {
                      toast(errorText(err, t('app.common.error')), 'error')
                    }
                  }}
                />
              ) : (
                <Typography variant="body2" color="text.secondary">
                  {t('merchant.logo.after_save')}
                </Typography>
              )}
            </Stack>
          )}
        </Surface>
      </Stack>
    </PageContainer>
  )
}
