import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded'
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import HomeRoundedIcon from '@mui/icons-material/HomeRounded'
import {
  Autocomplete,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useMemo, useState } from 'react'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { EmptyState, PageContainer, SectionCard } from '../../components/ui/Surface.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import { useDebounced } from '../../lib/useDebounced.ts'
import { useStore } from '../../store/StoreContext.tsx'
import type { HomeBlock, HomeBlockKey, Product } from '../../types.ts'
import { useGetProductsQuery } from '../products/api.ts'
import { useGetHomeQuery, useUpdateHomeMutation } from './api.ts'

type Draft = Record<string, Product[]>

function toDraft(blocks: HomeBlock[]): Draft {
  return Object.fromEntries(blocks.map((block) => [block.key, block.products]))
}

function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length) return items
  const next = [...items]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

function BlockEditor({
  block,
  products,
  onChange,
}: {
  block: HomeBlock
  products: Product[]
  onChange: (products: Product[]) => void
}) {
  const { t } = useT()
  const { storeId } = useStore()
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounced(query)
  const { data } = useGetProductsQuery(
    { storeId: storeId!, limit: 20, q: debouncedQuery.trim() || undefined },
    { skip: !storeId },
  )
  const selectedIds = useMemo(() => new Set(products.map((item) => item.id)), [products])
  const options = (data?.data ?? []).filter((item) => !selectedIds.has(item.id))
  const full = products.length >= block.limit

  return (
    <SectionCard
      title={t(`merchant.home.blocks.${block.key}`)}
      subtitle={`${t(`merchant.home.hints.${block.key}`)} · ${t('merchant.home.limit', { count: block.limit })}`}
      actions={
        products.length > 0 ? (
          <Button size="small" onClick={() => onChange([])}>
            {t('merchant.home.auto')}
          </Button>
        ) : (
          <Chip size="small" label={t('merchant.home.auto')} />
        )
      }
    >
      <Stack spacing={1.5}>
        <Autocomplete
          options={options}
          value={null}
          inputValue={query}
          disabled={full}
          onInputChange={(_, value) => setQuery(value)}
          onChange={(_, product) => {
            if (!product || full) return
            onChange([...products, product])
            setQuery('')
          }}
          getOptionLabel={(option) => option.name}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          filterOptions={(items) => items}
          renderOption={(props, option) => (
            <Box component="li" {...props} key={option.id} sx={{ display: 'flex', gap: 1.25, alignItems: 'center' }}>
              <Avatar src={option.main_image?.url} variant="rounded" sx={{ width: 32, height: 32 }}>
                {option.name.slice(0, 1)}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" noWrap>
                  {option.name}
                </Typography>
              </Box>
              {!option.is_active ? <Chip size="small" label={t('merchant.products.inactive')} /> : null}
            </Box>
          )}
          renderInput={(params) => (
            <TextField
              {...params}
              size="small"
              label={full ? t('merchant.home.full') : t('merchant.home.add')}
              placeholder={t('merchant.home.search')}
            />
          )}
        />

        {products.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            {t('merchant.home.empty')}
          </Typography>
        ) : (
          <Stack spacing={1}>
            {products.map((product, index) => (
              <Stack
                key={product.id}
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{
                  px: 1,
                  py: 0.75,
                  borderRadius: 2,
                  bgcolor: 'action.hover',
                }}
              >
                <Avatar src={product.main_image?.url} variant="rounded" sx={{ width: 44, height: 44 }}>
                  {product.name.slice(0, 1)}
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                    {product.name}
                  </Typography>
                  {!product.is_active ? (
                    <Typography variant="caption" color="text.secondary">
                      {t('merchant.products.inactive')}
                    </Typography>
                  ) : null}
                </Box>
                <IconButton size="small" disabled={index === 0} onClick={() => onChange(moveItem(products, index, index - 1))}>
                  <ArrowUpwardRoundedIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  disabled={index === products.length - 1}
                  onClick={() => onChange(moveItem(products, index, index + 1))}
                >
                  <ArrowDownwardRoundedIcon fontSize="small" />
                </IconButton>
                <IconButton size="small" onClick={() => onChange(products.filter((item) => item.id !== product.id))}>
                  <DeleteOutlineRoundedIcon fontSize="small" />
                </IconButton>
              </Stack>
            ))}
          </Stack>
        )}
      </Stack>
    </SectionCard>
  )
}

export default function HomePage() {
  const { t } = useT()
  const { toast } = useFeedback()
  const { storeId } = useStore()
  const { data, isFetching, error } = useGetHomeQuery(storeId!, { skip: !storeId })
  const [updateHome] = useUpdateHomeMutation()
  const [draft, setDraft] = useState<Draft>({})
  const [saving, setSaving] = useState(false)

  const title = t('merchant.home.title')

  useEffect(() => {
    document.title = title
  }, [title])

  useEffect(() => {
    if (error) toast(errorText(error, t('app.common.error')), 'error')
  }, [error, t, toast])

  useEffect(() => {
    if (data) setDraft(toDraft(data.blocks))
  }, [data])

  const submit = async () => {
    if (!storeId || !data) return
    setSaving(true)
    try {
      const blocks = Object.fromEntries(
        data.blocks.map((block) => [block.key, (draft[block.key] ?? []).map((product) => product.id)]),
      ) as Record<HomeBlockKey, number[]>
      const saved = await updateHome({ storeId, blocks }).unwrap()
      setDraft(toDraft(saved.blocks))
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
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }} justifyContent="space-between">
          <Stack direction="row" spacing={1.25} alignItems="center">
            <HomeRoundedIcon color="primary" />
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>
                {title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t('merchant.home.lead')}
              </Typography>
            </Box>
          </Stack>
          <Button variant="contained" onClick={() => void submit()} disabled={!storeId || !data || saving}>
            {t('merchant.actions.save')}
          </Button>
        </Stack>

        {!storeId ? (
          <EmptyState title={t('merchant.store.required')} />
        ) : isFetching && !data ? (
          <Box sx={{ py: 6, display: 'grid', placeItems: 'center' }}>
            <CircularProgress />
          </Box>
        ) : data ? (
          data.blocks.map((block) => (
            <BlockEditor
              key={block.key}
              block={block}
              products={draft[block.key] ?? []}
              onChange={(products) => setDraft((current) => ({ ...current, [block.key]: products }))}
            />
          ))
        ) : null}
      </Stack>
    </PageContainer>
  )
}
