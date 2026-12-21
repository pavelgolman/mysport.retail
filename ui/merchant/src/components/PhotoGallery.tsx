import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import StarRoundedIcon from '@mui/icons-material/StarRounded'
import StarBorderRoundedIcon from '@mui/icons-material/StarBorderRounded'
import { Box, Button, CircularProgress, IconButton, Stack, Typography } from '@mui/material'
import { useRef, useState } from 'react'
import { useT } from '../i18n/index.ts'
import type { MediaItem } from '../types.ts'

export default function PhotoGallery({
  photos,
  mainMediaId,
  disabled,
  onUpload,
  onDelete,
  onSelectMain,
}: {
  photos: MediaItem[]
  mainMediaId?: number | null
  disabled?: boolean
  onUpload: (file: File) => Promise<void>
  onDelete: (photo: MediaItem) => Promise<void>
  onSelectMain: (photo: MediaItem) => Promise<void>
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
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
        <Typography variant="subtitle2">{t('merchant.photos.title')}</Typography>
        <Button
          size="small"
          variant="outlined"
          disabled={disabled || busy}
          onClick={() => inputRef.current?.click()}
        >
          {busy ? <CircularProgress size={16} /> : t('merchant.photos.add')}
        </Button>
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

      {!photos.length ? (
        <Typography variant="body2" color="text.secondary">
          {t('merchant.photos.empty')}
        </Typography>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
            gap: 1.25,
          }}
        >
          {photos.map((photo) => {
            const isMain = photo.id === mainMediaId
            return (
              <Box
                key={photo.id}
                sx={{
                  position: 'relative',
                  borderRadius: 2,
                  overflow: 'hidden',
                  border: '2px solid',
                  borderColor: isMain ? 'primary.main' : 'divider',
                  bgcolor: 'background.paper',
                }}
              >
                <Box
                  component="img"
                  src={photo.url}
                  alt={photo.file_name}
                  sx={{ display: 'block', width: '100%', height: 110, objectFit: 'cover' }}
                />
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  sx={{ position: 'absolute', inset: 'auto 4px 4px 4px' }}
                >
                  <IconButton
                    size="small"
                    disabled={disabled || busy}
                    onClick={() => void run(() => onSelectMain(photo))}
                    sx={{ bgcolor: 'rgba(15,23,42,0.55)', color: '#fff', '&:hover': { bgcolor: 'rgba(15,23,42,0.75)' } }}
                    aria-label={t('merchant.photos.set_main')}
                  >
                    {isMain ? <StarRoundedIcon fontSize="small" /> : <StarBorderRoundedIcon fontSize="small" />}
                  </IconButton>
                  <IconButton
                    size="small"
                    disabled={disabled || busy}
                    onClick={() => void run(() => onDelete(photo))}
                    sx={{ bgcolor: 'rgba(15,23,42,0.55)', color: '#fff', '&:hover': { bgcolor: 'rgba(15,23,42,0.75)' } }}
                    aria-label={t('merchant.photos.delete')}
                  >
                    <DeleteOutlineRoundedIcon fontSize="small" />
                  </IconButton>
                </Stack>
              </Box>
            )
          })}
        </Box>
      )}
      <Typography variant="caption" color="text.secondary">
        {t('merchant.photos.main_hint')}
      </Typography>
    </Stack>
  )
}
