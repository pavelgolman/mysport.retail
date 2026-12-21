import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import { Button, CircularProgress, FormControl, InputLabel, MenuItem, Select, Stack, TextField, Typography } from '@mui/material'
import { useEffect, useMemo, useState } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import PhotoGallery from '../../components/PhotoGallery.tsx'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { PageContainer, Surface } from '../../components/ui/Surface.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import { useStore } from '../../store/StoreContext.tsx'
import type { MediaItem } from '../../types.ts'
import {
  useCreateCategoryMutation,
  useDeleteCategoryPhotoMutation,
  useGetCategoriesQuery,
  useGetCategoryQuery,
  useUpdateCategoryMutation,
  useUploadCategoryPhotoMutation,
} from './api.ts'

export default function CategoryEditPage() {
  const { t } = useT()
  const { id } = useParams()
  const navigate = useNavigate()
  const { toast, confirm } = useFeedback()
  const { storeId } = useStore()
  const isEdit = Boolean(id)

  const { data: category = null, isFetching: loading, error } = useGetCategoryQuery(
    { storeId: storeId!, id: id! },
    { skip: !storeId || !id },
  )
  const { data: categoryList } = useGetCategoriesQuery({ storeId: storeId!, limit: 100 }, { skip: !storeId })
  const [createCategory] = useCreateCategoryMutation()
  const [updateCategory] = useUpdateCategoryMutation()
  const [uploadPhoto] = useUploadCategoryPhotoMutation()
  const [deletePhoto] = useDeleteCategoryPhotoMutation()

  const [name, setName] = useState('')
  const [parentId, setParentId] = useState<number | ''>('')
  const [saving, setSaving] = useState(false)

  const title = isEdit ? t('merchant.categories.edit') : t('merchant.categories.new')
  const parents = useMemo(
    () => (categoryList?.data ?? []).filter((item) => String(item.id) !== String(id)),
    [categoryList, id],
  )

  useEffect(() => {
    document.title = title
  }, [title])

  useEffect(() => {
    if (error) toast(errorText(error, t('app.common.error')), 'error')
  }, [error, t, toast])

  useEffect(() => {
    setName(category?.name || '')
    setParentId(category?.parent_id || '')
  }, [category])

  const submit = async () => {
    if (!storeId) return
    setSaving(true)
    try {
      const payload = {
        storeId,
        name: name.trim(),
        parent_id: parentId || null,
      }
      const saved = isEdit
        ? await updateCategory({ id: Number(id), ...payload }).unwrap()
        : await createCategory(payload).unwrap()
      toast(t('app.common.saved'), 'success')
      if (!isEdit && saved.id) navigate(`/categories/edit/${saved.id}`, { replace: true })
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
    if (!storeId || !id || !category) return
    try {
      await updateCategory({
        storeId,
        id: Number(id),
        name: category.name,
        parent_id: category.parent_id ?? null,
        main_media_id: photo.id,
      }).unwrap()
    } catch (err) {
      toast(errorText(err, t('app.common.error')), 'error')
    }
  }

  return (
    <PageContainer>
      <Stack spacing={2}>
        <Button component={RouterLink} to="/categories" startIcon={<ArrowBackRoundedIcon />} sx={{ alignSelf: 'flex-start' }}>
          {t('merchant.actions.back')}
        </Button>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          {title}
        </Typography>
        <Surface sx={{ p: { xs: 2, sm: 3 } }}>
          {loading && isEdit && !category ? (
            <CircularProgress />
          ) : (
            <Stack spacing={2.5} maxWidth={640}>
              <TextField label={t('merchant.categories.name')} value={name} onChange={(e) => setName(e.target.value)} required />
              <FormControl fullWidth>
                <InputLabel>{t('merchant.categories.parent')}</InputLabel>
                <Select
                  label={t('merchant.categories.parent')}
                  value={parentId === '' ? '' : String(parentId)}
                  onChange={(event) => {
                    const next = String(event.target.value)
                    setParentId(next === '' ? '' : Number(next))
                  }}
                >
                  <MenuItem value="">{t('merchant.categories.no_parent')}</MenuItem>
                  {parents.map((item) => (
                    <MenuItem key={item.id} value={String(item.id)}>
                      {item.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Button variant="contained" onClick={() => void submit()} disabled={saving || !storeId || !name.trim()}>
                {saving ? <CircularProgress size={22} color="inherit" /> : t('merchant.actions.save')}
              </Button>
              {isEdit ? (
                <PhotoGallery
                  photos={category?.photos ?? []}
                  mainMediaId={category?.main_media_id}
                  disabled={!storeId}
                  onUpload={onUpload}
                  onDelete={onDeletePhoto}
                  onSelectMain={onSelectMain}
                />
              ) : (
                <Typography variant="body2" color="text.secondary">
                  {t('merchant.categories.photos_after_save')}
                </Typography>
              )}
            </Stack>
          )}
        </Surface>
      </Stack>
    </PageContainer>
  )
}
