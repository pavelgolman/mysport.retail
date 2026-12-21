import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import {
  Autocomplete,
  Button,
  CircularProgress,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import PhotoGallery from '../../components/PhotoGallery.tsx'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { PageContainer, Surface } from '../../components/ui/Surface.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import { useGetCategoriesQuery } from '../categories/api.ts'
import { useGetWarehousesQuery } from '../warehouses/api.ts'
import { useStore } from '../../store/StoreContext.tsx'
import type { Category, MediaItem } from '../../types.ts'
import {
  useCreateProductMutation,
  useDeleteProductPhotoMutation,
  useGetProductQuery,
  useUpdateProductMutation,
  useUploadProductPhotoMutation,
} from './api.ts'
import ProductStocksEditor from './ProductStocksEditor.tsx'

export default function ProductEditPage() {
  const { t } = useT()
  const { id } = useParams()
  const navigate = useNavigate()
  const { toast, confirm } = useFeedback()
  const { storeId } = useStore()
  const isEdit = Boolean(id)

  const { data: product = null, isFetching: loading, error } = useGetProductQuery(
    { storeId: storeId!, id: id! },
    { skip: !storeId || !id },
  )
  const { data: categoryList } = useGetCategoriesQuery({ storeId: storeId!, limit: 100 }, { skip: !storeId })
  const { data: warehouseList } = useGetWarehousesQuery({ storeId: storeId!, limit: 100 }, { skip: !storeId })
  const [createProduct] = useCreateProductMutation()
  const [updateProduct] = useUpdateProductMutation()
  const [uploadPhoto] = useUploadProductPhotoMutation()
  const [deletePhoto] = useDeleteProductPhotoMutation()

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [categories, setCategories] = useState<Category[]>([])
  const [saving, setSaving] = useState(false)

  const title = isEdit ? t('merchant.products.edit') : t('merchant.products.new')
  const options = categoryList?.data ?? []

  useEffect(() => {
    document.title = title
  }, [title])

  useEffect(() => {
    if (error) toast(errorText(error, t('app.common.error')), 'error')
  }, [error, t, toast])

  useEffect(() => {
    setName(product?.name || '')
    setDescription(product?.description || '')
    setIsActive(product?.is_active ?? true)
    setCategories(product?.categories ?? [])
  }, [product])

  const submit = async () => {
    if (!storeId) return
    setSaving(true)
    try {
      const payload = {
        storeId,
        name: name.trim(),
        description: description.trim() || null,
        is_active: isActive,
        category_ids: categories.map((item) => item.id),
      }
      const saved = isEdit
        ? await updateProduct({ id: Number(id), ...payload }).unwrap()
        : await createProduct(payload).unwrap()
      toast(t('app.common.saved'), 'success')
      if (!isEdit && saved.id) navigate(`/products/edit/${saved.id}`, { replace: true })
    } catch (err) {
      toast(errorText(err, t('app.common.error')), 'error')
    } finally {
      setSaving(false)
    }
  }

  const onUpload = async (file: File) => {
    if (!storeId || !id) return
    try {
      await uploadPhoto({ storeId, id: Number(id), file }).unwrap()
    } catch (err) {
      toast(errorText(err, t('app.common.error')), 'error')
    }
  }

  const onDeletePhoto = async (photo: MediaItem) => {
    if (!storeId || !id) return
    const ok = await confirm({ message: t('merchant.photos.confirm_delete'), danger: true })
    if (!ok) return
    try {
      await deletePhoto({ storeId, id: Number(id), photoId: photo.id }).unwrap()
    } catch (err) {
      toast(errorText(err, t('app.common.error')), 'error')
    }
  }

  const onSelectMain = async (photo: MediaItem) => {
    if (!storeId || !id || !product) return
    try {
      await updateProduct({
        storeId,
        id: Number(id),
        name: product.name,
        description: product.description ?? null,
        is_active: product.is_active,
        category_ids: product.category_ids ?? product.categories?.map((item) => item.id) ?? [],
        main_media_id: photo.id,
      }).unwrap()
    } catch (err) {
      toast(errorText(err, t('app.common.error')), 'error')
    }
  }

  return (
    <PageContainer>
      <Stack spacing={2}>
        <Button component={RouterLink} to="/products" startIcon={<ArrowBackRoundedIcon />} sx={{ alignSelf: 'flex-start' }}>
          {t('merchant.actions.back')}
        </Button>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          {title}
        </Typography>
        <Surface sx={{ p: { xs: 2, sm: 3 } }}>
          {loading && isEdit && !product ? (
            <CircularProgress />
          ) : (
            <Stack spacing={2.5} maxWidth={640}>
              <TextField label={t('merchant.products.name')} value={name} onChange={(e) => setName(e.target.value)} required />
              <TextField
                label={t('merchant.products.description')}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                multiline
                minRows={4}
              />
              <Autocomplete
                multiple
                options={options}
                value={categories}
                onChange={(_, next) => setCategories(next)}
                getOptionLabel={(option) => option.name}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                renderInput={(params) => <TextField {...params} label={t('merchant.products.categories')} />}
              />
              <FormControlLabel
                control={<Switch checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />}
                label={t('merchant.products.is_active')}
              />
              <Button variant="contained" onClick={() => void submit()} disabled={saving || !storeId || !name.trim()}>
                {saving ? <CircularProgress size={22} color="inherit" /> : t('merchant.actions.save')}
              </Button>
              {isEdit ? (
                <PhotoGallery
                  photos={product?.photos ?? []}
                  mainMediaId={product?.main_media_id}
                  disabled={!storeId}
                  onUpload={onUpload}
                  onDelete={onDeletePhoto}
                  onSelectMain={onSelectMain}
                />
              ) : (
                <Typography variant="body2" color="text.secondary">
                  {t('merchant.products.photos_after_save')}
                </Typography>
              )}
            </Stack>
          )}
        </Surface>
        {isEdit && storeId && id ? (
          <Surface sx={{ p: { xs: 2, sm: 3 } }}>
            <ProductStocksEditor
              storeId={storeId}
              productId={Number(id)}
              warehouses={warehouseList?.data ?? []}
            />
          </Surface>
        ) : (
          <Typography variant="body2" color="text.secondary">
            {t('merchant.products.stocks_after_save')}
          </Typography>
        )}
      </Stack>
    </PageContainer>
  )
}
