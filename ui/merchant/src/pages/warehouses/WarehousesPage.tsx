import AddRoundedIcon from '@mui/icons-material/AddRounded'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import WarehouseRoundedIcon from '@mui/icons-material/WarehouseRounded'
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
import type { Warehouse } from '../../types.ts'
import { useDeleteWarehouseMutation, useGetWarehousesQuery } from './api.ts'

const PER_PAGE = 15

export default function WarehousesPage() {
  const { t } = useT()
  const navigate = useNavigate()
  const { toast, confirm } = useFeedback()
  const { storeId } = useStore()
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounced(query)
  const [page, setPage] = useState(1)
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null)
  const [menuRow, setMenuRow] = useState<Warehouse | null>(null)

  const { data, isFetching: loading, error } = useGetWarehousesQuery(
    {
      storeId: storeId!,
      page,
      limit: PER_PAGE,
      q: debouncedQuery.trim() || undefined,
    },
    { skip: !storeId },
  )
  const [deleteWarehouse] = useDeleteWarehouseMutation()

  useEffect(() => {
    document.title = t('merchant.warehouses.title')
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

  const onDelete = async (row: Warehouse) => {
    if (!storeId) return
    const ok = await confirm({
      message: t('merchant.warehouses.confirm_delete', { name: row.name }),
      danger: true,
    })
    if (!ok) return
    try {
      await deleteWarehouse({ storeId, id: row.id }).unwrap()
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
            <WarehouseRoundedIcon color="primary" />
            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              {t('merchant.warehouses.title')}
            </Typography>
          </Stack>
          <Button component={RouterLink} to="/warehouses/add" variant="contained" startIcon={<AddRoundedIcon />} disabled={!storeId}>
            {t('merchant.warehouses.add')}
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
                placeholder={t('merchant.warehouses.search')}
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
                <EmptyState title={t('merchant.warehouses.empty')} />
              ) : (
                <>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ width: 64 }} />
                          <TableCell>{t('merchant.warehouses.name')}</TableCell>
                          <TableCell>{t('merchant.warehouses.address')}</TableCell>
                          <TableCell align="right" sx={{ width: 56 }} />
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {rows.map((row) => (
                          <TableRow key={row.id} hover>
                            <TableCell>
                              <Avatar src={row.logo?.url} variant="rounded" sx={{ width: 40, height: 40 }}>
                                {row.name.slice(0, 1)}
                              </Avatar>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {row.name}
                              </Typography>
                            </TableCell>
                            <TableCell>{row.address}</TableCell>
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
            if (row) navigate(`/warehouses/edit/${row.id}`)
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
