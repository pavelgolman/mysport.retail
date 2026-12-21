import AddRoundedIcon from '@mui/icons-material/AddRounded'
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import {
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
import MerchantSelect from '../../components/MerchantSelect.tsx'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { EmptyState, PageContainer, Surface } from '../../components/ui/Surface.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import { useDebounced } from '../../lib/useDebounced.ts'
import type { MerchantUser } from '../../types.ts'
import { useDeleteMerchantUserMutation, useGetMerchantUsersQuery } from './api.ts'

const PER_PAGE = 15

export default function MerchantUsersPage() {
  const { t } = useT()
  const navigate = useNavigate()
  const { toast, confirm } = useFeedback()
  const [query, setQuery] = useState('')
  const [merchantId, setMerchantId] = useState<number | ''>('')
  const debouncedQuery = useDebounced(query)
  const [page, setPage] = useState(1)
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null)
  const [menuRow, setMenuRow] = useState<MerchantUser | null>(null)

  const { data, isFetching: loading, error } = useGetMerchantUsersQuery({
    page,
    limit: PER_PAGE,
    q: debouncedQuery.trim() || undefined,
    merchant_id: merchantId || undefined,
  })
  const [deleteUser] = useDeleteMerchantUserMutation()

  useEffect(() => {
    document.title = t('admin.merchant_users.title')
  }, [t])

  useEffect(() => {
    setPage(1)
  }, [debouncedQuery, merchantId])

  useEffect(() => {
    if (error) toast(errorText(error, t('app.common.error')), 'error')
  }, [error, t, toast])

  const closeMenu = () => {
    setMenuAnchor(null)
    setMenuRow(null)
  }

  const onDelete = async (row: MerchantUser) => {
    const ok = await confirm({
      message: t('admin.merchant_users.confirm_delete', { name: row.name }),
      danger: true,
    })
    if (!ok) return
    try {
      await deleteUser(row.id).unwrap()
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
            <GroupsRoundedIcon color="primary" />
            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              {t('admin.merchant_users.title')}
            </Typography>
          </Stack>
          <Button component={RouterLink} to="/merchant-users/add" variant="contained" startIcon={<AddRoundedIcon />}>
            {t('admin.merchant_users.add')}
          </Button>
        </Stack>

        <Surface sx={{ p: { xs: 1.5, sm: 2 } }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField
              size="small"
              fullWidth
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('admin.merchant_users.search')}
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
            <Box sx={{ minWidth: { sm: 260 } }}>
              <MerchantSelect
                label={t('admin.merchant_users.merchant')}
                value={merchantId}
                onChange={setMerchantId}
                allowEmpty
                emptyLabel={t('admin.merchant_users.all_merchants')}
              />
            </Box>
          </Stack>
        </Surface>

        <Surface sx={{ p: 0, overflow: 'hidden' }}>
          {loading && !rows.length ? (
            <Box sx={{ py: 6, display: 'grid', placeItems: 'center' }}>
              <CircularProgress />
            </Box>
          ) : empty ? (
            <EmptyState title={t('admin.merchant_users.empty')} />
          ) : (
            <>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('admin.merchant_users.name')}</TableCell>
                      <TableCell>{t('admin.merchant_users.email')}</TableCell>
                      <TableCell>{t('admin.merchant_users.merchant')}</TableCell>
                      <TableCell>{t('admin.merchant_users.status')}</TableCell>
                      <TableCell align="right" sx={{ width: 56 }} />
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map((row) => (
                      <TableRow key={row.id} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {row.name}
                          </Typography>
                        </TableCell>
                        <TableCell>{row.email}</TableCell>
                        <TableCell>{row.merchant?.name || row.merchant_id}</TableCell>
                        <TableCell>
                          {row.status === 'blocked'
                            ? t('admin.merchant_users.status_blocked')
                            : t('admin.merchant_users.status_active')}
                        </TableCell>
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
      </Stack>

      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor && menuRow)} onClose={closeMenu}>
        <MenuItem
          onClick={() => {
            const row = menuRow
            closeMenu()
            if (row) navigate(`/merchant-users/edit/${row.id}`)
          }}
        >
          <ListItemText>{t('admin.actions.edit')}</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            const row = menuRow
            closeMenu()
            if (row) void onDelete(row)
          }}
        >
          <ListItemText>{t('admin.actions.delete')}</ListItemText>
        </MenuItem>
      </Menu>
    </PageContainer>
  )
}
