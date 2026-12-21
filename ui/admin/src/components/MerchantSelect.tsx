import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import { useGetMerchantsQuery } from '../pages/merchants/api.ts'

export default function MerchantSelect({
  label,
  value,
  onChange,
  allowEmpty,
  emptyLabel,
  disabled,
}: {
  label: string
  value: number | ''
  onChange: (value: number | '') => void
  allowEmpty?: boolean
  emptyLabel?: string
  disabled?: boolean
}) {
  const { data } = useGetMerchantsQuery({ page: 1, limit: 100 })
  const merchants = data?.data ?? []

  return (
    <FormControl fullWidth disabled={disabled}>
      <InputLabel>{label}</InputLabel>
      <Select
        label={label}
        value={value === '' ? '' : String(value)}
        onChange={(event) => {
          const next = String(event.target.value)
          onChange(next === '' ? '' : Number(next))
        }}
      >
        {allowEmpty && <MenuItem value="">{emptyLabel}</MenuItem>}
        {merchants.map((merchant) => (
          <MenuItem key={merchant.id} value={String(merchant.id)}>
            {merchant.name} ({merchant.key})
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  )
}
