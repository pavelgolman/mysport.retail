import { Box, ToggleButton, ToggleButtonGroup } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { useLocale } from '../locales/LocaleContext.tsx'
import {
  MANAGER_LOCALE_FLAGS,
  MANAGER_LOCALE_LABELS,
  MANAGER_LOCALES,
  type ManagerLocale,
} from '../locales/locales.ts'

type Props = {
  /** Dark glass login surface */
  variant?: 'light' | 'dark'
  compact?: boolean
}

export default function LanguageSelect({
  variant = 'light',
  compact = false,
}: Props) {
  const { locale, setLocale, copy } = useLocale()
  const dark = variant === 'dark'

  if (MANAGER_LOCALES.length < 2) {
    return null
  }

  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={locale}
      onChange={(_, value: ManagerLocale | null) => {
        if (value) {
          setLocale(value)
        }
      }}
      aria-label={copy.languageAria}
      sx={{
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 0.5,
        '& .MuiToggleButtonGroup-grouped': {
          border: 0,
          borderRadius: '999px !important',
          mx: 0,
        },
        '& .MuiToggleButton-root': {
          px: compact ? 0.85 : 1,
          py: compact ? 0.35 : 0.5,
          minWidth: 0,
          fontWeight: 700,
          fontSize: compact ? 11 : 12,
          lineHeight: 1.2,
          textTransform: 'none',
          color: dark ? alpha('#F8FAFC', 0.62) : 'text.secondary',
          bgcolor: dark ? alpha('#FFFFFF', 0.04) : alpha('#0F172A', 0.04),
          border: `1px solid ${
            dark ? alpha('#FFFFFF', 0.1) : alpha('#0F172A', 0.08)
          } !important`,
          '&.Mui-selected': {
            color: dark ? '#020617' : 'common.white',
            bgcolor: dark ? '#E0F2FE' : 'primary.main',
            borderColor: `${dark ? '#E0F2FE' : 'transparent'} !important`,
            '&:hover': {
              bgcolor: dark ? '#F0F9FF' : 'primary.dark',
            },
          },
          '&:hover': {
            bgcolor: dark ? alpha('#FFFFFF', 0.1) : alpha('#0F172A', 0.08),
          },
        },
      }}
    >
      {MANAGER_LOCALES.map((code) => (
        <ToggleButton
          key={code}
          value={code}
          aria-label={MANAGER_LOCALE_LABELS[code]}
        >
          <Box
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.4,
              lineHeight: 1,
            }}
          >
            <Box component="span" aria-hidden sx={{ fontSize: compact ? 13 : 14 }}>
              {MANAGER_LOCALE_FLAGS[code]}
            </Box>
            <Box component="span">{MANAGER_LOCALE_LABELS[code]}</Box>
          </Box>
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}
