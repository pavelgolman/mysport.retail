import PeopleRoundedIcon from '@mui/icons-material/PeopleRounded'
import {
  Box,
  Button,
  CircularProgress,
  InputAdornment,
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
import { useNavigate } from 'react-router-dom'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { EmptyState, PageContainer, Surface } from '../../components/ui/Surface.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import { useDebounced } from '../../lib/useDebounced.ts'
import type { MerchantCustomer } from '../../types.ts'
import { useGetCustomersQuery } from './api.ts'

const PER_PAGE = 15

function customerName(customer: MerchantCustomer) {
  return customer.name || customer.email || customer.telegram_username || `#${customer.id}`
}

function telegramLabel(customer: MerchantCustomer) {
  if (customer.telegram_username) return `@${customer.telegram_username}`
  if (customer.telegram_id) return String(customer.telegram_id)
  return '—'
}

export default function CustomersPage() {
  const { t } = useT()
  const navigate = useNavigate()
  const { toast } = useFeedback()
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounced(query)
  const [page, setPage] = useState(1)

  const { data, isFetching: loading, error } = useGetCustomersQuery({
    page,
    limit: PER_PAGE,
    q: debouncedQuery.trim() || undefined,
  })

  useEffect(() => {
    document.title = t('merchant.customers.title')
  }, [t])

  useEffect(() => {
    setPage(1)
  }, [debouncedQuery])

  useEffect(() => {
    if (error) toast(errorText(error, t('app.common.error')), 'error')
  }, [error, t, toast])

  const rows = data?.data ?? []
  const empty = !loading && !rows.length

  return (
    <PageContainer>
      <Stack spacing={2}>
        <Stack direction="row" spacing={1.25} alignItems="center">
          <PeopleRoundedIcon color="primary" />
          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            {t('merchant.customers.title')}
          </Typography>
          {typeof data?.total === 'number' ? (
            <Typography color="text.secondary">{data.total}</Typography>
          ) : null}
        </Stack>

        <Surface sx={{ p: { xs: 1.5, sm: 2 } }}>
          <TextField
            size="small"
            fullWidth
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('merchant.customers.search')}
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
            <EmptyState title={debouncedQuery.trim() ? t('merchant.customers.empty_search') : t('merchant.customers.empty')} />
          ) : (
            <>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('merchant.customers.name')}</TableCell>
                      <TableCell>{t('merchant.customers.email')}</TableCell>
                      <TableCell>{t('merchant.customers.phone')}</TableCell>
                      <TableCell>{t('merchant.customers.telegram')}</TableCell>
                      <TableCell align="right">{t('merchant.customers.orders')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map((row) => (
                      <TableRow
                        key={row.id}
                        hover
                        sx={{ cursor: 'pointer' }}
                        onClick={() => navigate(`/customers/${row.id}`)}
                      >
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {customerName(row)}
                          </Typography>
                        </TableCell>
                        <TableCell>{row.email || '—'}</TableCell>
                        <TableCell>{row.phone || '—'}</TableCell>
                        <TableCell>{telegramLabel(row)}</TableCell>
                        <TableCell align="right">{row.orders_count ?? 0}</TableCell>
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
    </PageContainer>
  )
}
