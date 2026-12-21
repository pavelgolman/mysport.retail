import AddRoundedIcon from '@mui/icons-material/AddRounded'
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  ListItemText,
  Menu,
  MenuItem,
  Pagination,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { EmptyState, PageContainer, Surface } from '../../components/ui/Surface.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import { useDebounced } from '../../lib/useDebounced.ts'
import { useStore } from '../../store/StoreContext.tsx'
import type { Category } from '../../types.ts'
import { useDeleteCategoryMutation, useGetCategoriesQuery } from './api.ts'

const PER_PAGE = 15

export default function CategoriesPage() {
  const { t } = useT()
  const navigate = useNavigate()
  const { toast, confirm } = useFeedback()
  const { storeId } = useStore()
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounced(query)
  const [page, setPage] = useState(1)
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null)
  const [menuRow, setMenuRow] = useState<Category | null>(null)

  const { data, isFetching: loading, error } = useGetCategoriesQuery(
    {
      storeId: storeId!,
      page,
      limit: PER_PAGE,
      q: debouncedQuery.trim() || undefined,
    },
    { skip: !storeId },
  )
  const [deleteCategory] = useDeleteCategoryMutation()

  useEffect(() => {
    document.title = t('merchant.categories.title')
  }, [t])

  useEffect(() => {
    setPage(1)
  }, [debouncedQuery, storeId])

  useEffect(() => {
    if (error) toast(errorText(error, t('app.common.error')), 'error')
  }, [error, t, toast])

  const closeMenu = () => {
    setMenuAnchor(null)
    setMenuRow(null)
  }

  const onDelete = async (row: Category) => {
    if (!storeId) return
    const ok = await confirm({
      message: t('merchant.categories.confirm_delete', { name: row.name }),
      danger: true,
    })
    if (!ok) return
    try {
      await deleteCategory({ storeId, id: row.id }).unwrap()
    } catch (err) {
      toast(errorText(err, t('app.common.error')), 'error')
    }
  }

  const rows = data?.data ?? []
  const empty = !loading && !rows.length

  return (
    <PageContainer>
      <Stack spacing={2}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }} justifyContent="space-between">
          <Stack direction="row" spacing={1.25} alignItems="center">
            <CategoryRoundedIcon color="primary" />
            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              {t('merchant.categories.title')}
            </Typography>
          </Stack>
          <Button component={RouterLink} to="/categories/add" variant="contained" startIcon={<AddRoundedIcon />} disabled={!storeId}>
            {t('merchant.categories.add')}
          </Button>
        </Stack>

        {!storeId ? (
          <EmptyState title={t('merchant.store.required')} />
        ) : (
          <>
            <Surface sx={{ p: { xs: 1.5, sm: 2 } }}>
              <TextField
                size="small"
                fullWidth
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('merchant.categories.search')}
                InputProps={{
                  endAdornment: query ? (
                    <InputAdornment position="end">
                      <Button size="small" onClick={() => setQuery('')}>
                        {t('app.common.clear')}
                      </Button>
                    </InputAdornment>
                  ) : undefined,
                }}
              />
            </Surface>

            <Surface sx={{ p: 0, overflow: 'hidden' }}>
              {loading && !rows.length ? (
                <Box sx={{ py: 6, display: 'grid', placeItems: 'center' }}>
                  <CircularProgress />
                </Box>
              ) : empty ? (
                <EmptyState title={t('merchant.categories.empty')} />
              ) : (
                <>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ width: 64 }} />
                          <TableCell>{t('merchant.categories.name')}</TableCell>
                          <TableCell>{t('merchant.categories.parent')}</TableCell>
                          <TableCell align="right" sx={{ width: 56 }} />
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {rows.map((row) => (
                          <TableRow key={row.id} hover>
                            <TableCell>
                              <Avatar src={row.main_image?.url} variant="rounded" sx={{ width: 40, height: 40 }}>
                                {row.name.slice(0, 1)}
                              </Avatar>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {row.name}
                              </Typography>
                            </TableCell>
                            <TableCell>{row.parent?.name || '—'}</TableCell>
                            <TableCell align="right">
                              <IconButton
                                size="small"
                                onClick={(e) => {
                                  setMenuAnchor(e.currentTarget)
                                  setMenuRow(row)
                                }}
                              >
                                <MoreVertIcon fontSize="small" />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                  {(data?.last_page ?? 0) > 1 && (
                    <Stack alignItems="center" sx={{ py: 1.5 }}>
                      <Pagination
                        color="primary"
                        count={data?.last_page ?? 0}
                        page={data?.current_page ?? page}
                        onChange={(_, next) => setPage(next)}
                      />
                    </Stack>
                  )}
                </>
              )}
            </Surface>
          </>
        )}
      </Stack>

      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor && menuRow)} onClose={closeMenu}>
        <MenuItem
          onClick={() => {
            const row = menuRow
            closeMenu()
            if (row) navigate(`/categories/edit/${row.id}`)
          }}
        >
          <ListItemText>{t('merchant.actions.edit')}</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            const row = menuRow
            closeMenu()
            if (row) void onDelete(row)
          }}
        >
          <ListItemText>{t('merchant.actions.delete')}</ListItemText>
        </MenuItem>
      </Menu>
    </PageContainer>
  )
}
