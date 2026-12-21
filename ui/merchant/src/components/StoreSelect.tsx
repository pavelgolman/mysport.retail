import StoreRoundedIcon from '@mui/icons-material/StoreRounded'
import { Avatar, Box, FormControl, MenuItem, Select, Stack, Tooltip, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { useT } from '../i18n/index.ts'
import { useStore } from '../store/StoreContext.tsx'

const railText = alpha('#E2E8F0', 0.72)

export default function StoreSelect({ expanded }: { expanded: boolean }) {
  const { t } = useT()
  const { stores, storeId, setStoreId, isLoading } = useStore()

  if (!stores.length) {
    if (!expanded) {
      return (
        <Tooltip title={t('merchant.store.empty')} placement="right" arrow>
          <Box sx={{ display: 'grid', placeItems: 'center', height: 44, color: railText }}>
            <StoreRoundedIcon />
          </Box>
        </Tooltip>
      )
    }
    return (
      <Typography sx={{ px: 0.5, color: railText, fontSize: 13 }}>
        {t('merchant.store.empty')}
      </Typography>
    )
  }

  if (!expanded) {
    return (
      <FormControl fullWidth size="small">
        <Select
          value={storeId ? String(storeId) : ''}
          onChange={(event) => setStoreId(Number(event.target.value))}
          disabled={isLoading}
          renderValue={() => (
            <Box sx={{ display: 'grid', placeItems: 'center', color: '#FFFFFF' }}>
              <StoreRoundedIcon />
            </Box>
          )}
          sx={{
            color: '#FFFFFF',
            '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
            '& .MuiSelect-select': { py: 1, display: 'grid', placeItems: 'center' },
            '& .MuiSvgIcon-root': { display: 'none' },
          }}
        >
          {stores.map((store) => (
            <MenuItem key={store.id} value={String(store.id)}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Avatar src={store.logo?.url} variant="rounded" sx={{ width: 24, height: 24 }}>
                  {store.name.slice(0, 1)}
                </Avatar>
                {store.name}
              </Stack>
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    )
  }

  return (
    <FormControl fullWidth size="small">
      <Select
        value={storeId ? String(storeId) : ''}
        onChange={(event) => setStoreId(Number(event.target.value))}
        disabled={isLoading}
        displayEmpty
        sx={{
          color: '#FFFFFF',
          bgcolor: alpha('#FFFFFF', 0.06),
          borderRadius: 2.5,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: alpha('#FFFFFF', 0.12) },
          '& .MuiSvgIcon-root': { color: railText },
        }}
      >
        {stores.map((store) => (
          <MenuItem key={store.id} value={String(store.id)}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Avatar src={store.logo?.url} variant="rounded" sx={{ width: 24, height: 24 }}>
                {store.name.slice(0, 1)}
              </Avatar>
              {store.name}
            </Stack>
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  )
}
