import AddRoundedIcon from '@mui/icons-material/AddRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import SaveRoundedIcon from '@mui/icons-material/SaveRounded'
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  MenuItem,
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
import { useEffect, useMemo, useState } from 'react'
import { useFeedback } from '../../components/ui/Feedback.tsx'
import { useT } from '../../i18n/index.ts'
import { errorText } from '../../lib/http.ts'
import type { ProductStock, Warehouse } from '../../types.ts'
import {
  useCreateProductStockMutation,
  useDeleteProductStockMutation,
  useGetProductStocksQuery,
  useUpdateProductStockMutation,
} from './stocksApi.ts'

type Draft = {
  key: string
  id?: number
  warehouse_id: number | ''
  color: string
  size: string
  price: string
  quantity: string
  sold: string
}

function toDraft(stock: ProductStock): Draft {
  return {
    key: `stock-${stock.id}`,
    id: stock.id,
    warehouse_id: stock.warehouse_id,
    color: stock.color ?? '',
    size: stock.size ?? '',
    price: String(stock.price ?? ''),
    quantity: String(stock.quantity ?? 0),
    sold: String(stock.sold ?? 0),
  }
}

function emptyDraft(warehouseId: number | ''): Draft {
  return {
    key: `new-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    warehouse_id: warehouseId,
    color: '',
    size: '',
    price: '',
    quantity: '0',
    sold: '0',
  }
}

function leftOf(draft: Draft): number {
  return (Number(draft.quantity) || 0) - (Number(draft.sold) || 0)
}

export default function ProductStocksEditor({
  storeId,
  productId,
  warehouses,
}: {
  storeId: number
  productId: number
  warehouses: Warehouse[]
}) {
  const { t } = useT()
  const { toast, confirm } = useFeedback()
  const { data, isFetching, error } = useGetProductStocksQuery({ storeId, productId })
  const [createStock] = useCreateProductStockMutation()
  const [updateStock] = useUpdateProductStockMutation()
  const [deleteStock] = useDeleteProductStockMutation()
  const [drafts, setDrafts] = useState<Draft[]>([])
  const [savingKey, setSavingKey] = useState<string | null>(null)

  const defaultWarehouseId = warehouses[0]?.id ?? ''

  useEffect(() => {
    if (error) toast(errorText(error, t('app.common.error')), 'error')
  }, [error, t, toast])

  useEffect(() => {
    setDrafts((rows) => {
      const unsaved = rows.filter((row) => !row.id)
      return [...(data?.data ?? []).map(toDraft), ...unsaved]
    })
  }, [data])

  const warehouseOptions = useMemo(() => warehouses, [warehouses])

  const updateDraft = (key: string, patch: Partial<Draft>) => {
    setDrafts((rows) => rows.map((row) => (row.key === key ? { ...row, ...patch } : row)))
  }

  const payloadOf = (draft: Draft) => ({
    warehouse_id: Number(draft.warehouse_id),
    color: draft.color.trim() || null,
    size: draft.size.trim() || null,
    price: Number(draft.price),
    quantity: Number(draft.quantity) || 0,
    sold: Number(draft.sold) || 0,
  })

  const canSave = (draft: Draft) =>
    Boolean(draft.warehouse_id) && draft.price.trim() !== '' && Number.isFinite(Number(draft.price))

  const onSave = async (draft: Draft) => {
    if (!canSave(draft)) return
    setSavingKey(draft.key)
    try {
      const payload = payloadOf(draft)
      if (draft.id) {
        await updateStock({ storeId, productId, id: draft.id, ...payload }).unwrap()
      } else {
        await createStock({ storeId, productId, ...payload }).unwrap()
        setDrafts((rows) => rows.filter((row) => row.key !== draft.key))
      }
      toast(t('app.common.saved'), 'success')
    } catch (err) {
      toast(errorText(err, t('app.common.error')), 'error')
    } finally {
      setSavingKey(null)
    }
  }

  const onDelete = async (draft: Draft) => {
    if (!draft.id) {
      setDrafts((rows) => rows.filter((row) => row.key !== draft.key))
      return
    }
    const ok = await confirm({ message: t('merchant.products.stock_confirm_delete'), danger: true })
    if (!ok) return
    try {
      await deleteStock({ storeId, productId, id: draft.id }).unwrap()
    } catch (err) {
      toast(errorText(err, t('app.common.error')), 'error')
    }
  }

  if (!warehouses.length) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t('merchant.products.stocks_need_warehouse')}
      </Typography>
    )
  }

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {t('merchant.products.stocks')}
        </Typography>
        <Button
          size="small"
          startIcon={<AddRoundedIcon />}
          onClick={() => setDrafts((rows) => [...rows, emptyDraft(defaultWarehouseId)])}
        >
          {t('merchant.products.stock_add')}
        </Button>
      </Stack>
      {isFetching && !drafts.length ? (
        <Box sx={{ py: 3, display: 'grid', placeItems: 'center' }}>
          <CircularProgress size={24} />
        </Box>
      ) : !drafts.length ? (
        <Typography variant="body2" color="text.secondary">
          {t('merchant.products.stock_empty')}
        </Typography>
      ) : (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t('merchant.products.warehouse')}</TableCell>
                <TableCell>{t('merchant.products.color')}</TableCell>
                <TableCell>{t('merchant.products.size')}</TableCell>
                <TableCell>{t('merchant.products.price')}</TableCell>
                <TableCell>{t('merchant.products.quantity')}</TableCell>
                <TableCell>{t('merchant.products.sold')}</TableCell>
                <TableCell>{t('merchant.products.left')}</TableCell>
                <TableCell align="right" sx={{ width: 96 }} />
              </TableRow>
            </TableHead>
            <TableBody>
              {drafts.map((draft) => (
                <TableRow key={draft.key}>
                  <TableCell sx={{ minWidth: 160 }}>
                    <TextField
                      select
                      size="small"
                      fullWidth
                      value={draft.warehouse_id}
                      onChange={(e) => updateDraft(draft.key, { warehouse_id: Number(e.target.value) })}
                    >
                      {warehouseOptions.map((warehouse) => (
                        <MenuItem key={warehouse.id} value={warehouse.id}>
                          {warehouse.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  </TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      value={draft.color}
                      onChange={(e) => updateDraft(draft.key, { color: e.target.value })}
                    />
                  </TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      value={draft.size}
                      onChange={(e) => updateDraft(draft.key, { size: e.target.value })}
                    />
                  </TableCell>
                  <TableCell sx={{ width: 110 }}>
                    <TextField
                      size="small"
                      type="number"
                      value={draft.price}
                      onChange={(e) => updateDraft(draft.key, { price: e.target.value })}
                      inputProps={{ min: 0, step: '0.01' }}
                    />
                  </TableCell>
                  <TableCell sx={{ width: 90 }}>
                    <TextField
                      size="small"
                      type="number"
                      value={draft.quantity}
                      onChange={(e) => updateDraft(draft.key, { quantity: e.target.value })}
                      inputProps={{ min: 0, step: 1 }}
                    />
                  </TableCell>
                  <TableCell sx={{ width: 90 }}>
                    <TextField
                      size="small"
                      type="number"
                      value={draft.sold}
                      onChange={(e) => updateDraft(draft.key, { sold: e.target.value })}
                      inputProps={{ min: 0, step: 1 }}
                    />
                  </TableCell>
                  <TableCell>{leftOf(draft)}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      color="primary"
                      disabled={!canSave(draft) || savingKey === draft.key}
                      onClick={() => void onSave(draft)}
                    >
                      {savingKey === draft.key ? <CircularProgress size={16} /> : <SaveRoundedIcon fontSize="small" />}
                    </IconButton>
                    <IconButton size="small" onClick={() => void onDelete(draft)}>
                      <DeleteOutlineRoundedIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Stack>
  )
}
