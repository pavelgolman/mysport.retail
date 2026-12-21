import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import { Avatar, Button, CircularProgress, Stack, Typography } from '@mui/material'
import { useRef, useState } from 'react'
import { useT } from '../i18n/index.ts'
import type { MediaItem } from '../types.ts'

export default function LogoField({
  logo,
  disabled,
  onUpload,
  onDelete,
}: {
  logo?: MediaItem | null
  disabled?: boolean
  onUpload: (file: File) => Promise<void>
  onDelete: () => Promise<void>
}) {
  const { t } = useT()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [busy, setBusy] = useState(false)

  const run = async (action: () => Promise<void>) => {
    setBusy(true)
    try {
      await action()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Stack spacing={1}>
      <Typography variant="subtitle2">{t('merchant.logo.title')}</Typography>
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Avatar src={logo?.url} variant="rounded" sx={{ width: 72, height: 72 }}>
          {t('merchant.logo.title').slice(0, 1)}
        </Avatar>
        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            variant="outlined"
            disabled={disabled || busy}
            onClick={() => inputRef.current?.click()}
          >
            {busy ? <CircularProgress size={16} /> : logo ? t('merchant.logo.replace') : t('merchant.logo.upload')}
          </Button>
          {logo && (
            <Button
              size="small"
              color="error"
              startIcon={<DeleteOutlineRoundedIcon />}
              disabled={disabled || busy}
              onClick={() => void run(onDelete)}
            >
              {t('merchant.logo.delete')}
            </Button>
          )}
        </Stack>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (file) void run(() => onUpload(file))
          }}
        />
      </Stack>
    </Stack>
  )
}
