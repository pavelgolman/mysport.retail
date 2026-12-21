import { CssBaseline, ThemeProvider } from '@mui/material'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocale } from '../locales/LocaleContext.tsx'
import { buildManagerTheme, type ColorMode } from '../theme.ts'

const STORAGE_KEY = 'retailMerchant.colorMode'

type ColorModeValue = { mode: ColorMode; toggle: () => void }

const ColorModeContext = createContext<ColorModeValue>({ mode: 'light', toggle: () => {} })

// eslint-disable-next-line react-refresh/only-export-components
export const useColorMode = () => useContext(ColorModeContext)

function initialMode(): ColorMode {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function AppTheme({ children }: { children: ReactNode }) {
  const { locale } = useLocale()
  const [mode, setMode] = useState<ColorMode>(initialMode)
  const theme = useMemo(() => buildManagerTheme(locale, mode), [locale, mode])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, mode)
  }, [mode])

  const toggle = useCallback(() => setMode((m) => (m === 'dark' ? 'light' : 'dark')), [])
  const value = useMemo(() => ({ mode, toggle }), [mode, toggle])

  return (
    <ColorModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ColorModeContext.Provider>
  )
}
