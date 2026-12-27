import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import {
  Box,
  Button,
  CircularProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { useEffect } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { EmptyState, PageContainer, Surface } from '../../components/ui/Surface.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import type { MerchantCustomer } from '../../types.ts'
import type { TFunction } from '../../i18n/index.ts'
import { useGetCustomerQuery } from './api.ts'

function customerName(customer: MerchantCustomer) {
  return customer.name || customer.email || customer.telegram_username || `#${customer.id}`
}

function telegramLabel(customer: MerchantCustomer) {
  if (customer.telegram_username) return `@${customer.telegram_username}`
  if (customer.telegram_id) return String(customer.telegram_id)
  return '—'
}

function formatDate(value?: string | null) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('uk-UA')
}

function statusLabel(t: TFunction, status: string) {
  const key = `merchant.customers.statuses.${status}`
  const label = t(key)
  return label === key ? status : label
}

export default function CustomerPage() {
  const { t } = useT()
  const { id } = useParams()
  const { toast } = useFeedback()
  const { data: customer = null, isFetching: loading, error } = useGetCustomerQuery(id!, { skip: !id })

  const title = customer ? customerName(customer) : t('merchant.customers.title')

  useEffect(() => {
    document.title = title
  }, [title])

  useEffect(() => {
    if (error) toast(errorText(error, t('app.common.error')), 'error')
  }, [error, t, toast])

  const orders = customer?.orders ?? []

  return (
    <PageContainer>
      <Stack spacing={2}>
        <Button component={RouterLink} to="/customers" startIcon={<ArrowBackRoundedIcon />} sx={{ alignSelf: 'flex-start' }}>
          {t('merchant.actions.back')}
        </Button>

        {loading && !customer ? (
          <Box sx={{ py: 6, display: 'grid', placeItems: 'center' }}>
            <CircularProgress />
          </Box>
        ) : !customer ? (
          <EmptyState title={t('merchant.customers.not_found')} />
        ) : (
          <>
            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              {customerName(customer)}
            </Typography>

            <Surface sx={{ p: { xs: 2, sm: 3 } }}>
              <Stack spacing={1.25}>
                <InfoRow label={t('merchant.customers.email')} value={customer.email || '—'} />
                <InfoRow label={t('merchant.customers.phone')} value={customer.phone || '—'} />
                <InfoRow label={t('merchant.customers.telegram')} value={telegramLabel(customer)} />
                <InfoRow label={t('merchant.customers.orders')} value={String(customer.orders_count ?? orders.length)} />
                <InfoRow label={t('merchant.customers.created_at')} value={formatDate(customer.created_at)} />
              </Stack>
            </Surface>

            <Surface sx={{ p: 0, overflow: 'hidden' }}>
              <Box sx={{ px: 2, py: 1.5 }}>
                <Typography sx={{ fontWeight: 700 }}>{t('merchant.customers.recent_orders')}</Typography>
              </Box>
              {orders.length === 0 ? (
                <EmptyState title={t('merchant.customers.orders_empty')} />
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>{t('merchant.customers.order')}</TableCell>
                        <TableCell>{t('merchant.customers.status')}</TableCell>
                        <TableCell>{t('merchant.customers.total')}</TableCell>
                        <TableCell>{t('merchant.customers.created_at')}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {orders.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell>#{order.id}</TableCell>
                          <TableCell>{statusLabel(t, order.status)}</TableCell>
                          <TableCell>
                            {order.total} {order.currency || ''}
                          </TableCell>
                          <TableCell>{formatDate(order.created_at)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Surface>
          </>
        )}
      </Stack>
    </PageContainer>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={0.5} justifyContent="space-between">
      <Typography color="text.secondary">{label}</Typography>
      <Typography sx={{ fontWeight: 600 }}>{value}</Typography>
    </Stack>
  )
}
