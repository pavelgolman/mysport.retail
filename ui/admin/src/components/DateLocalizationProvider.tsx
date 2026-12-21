import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { ukUA } from '@mui/x-date-pickers/locales'
import dayjs from 'dayjs'
import 'dayjs/locale/uk'
import { useEffect, type ReactNode } from 'react'
import { useLocale } from '../locales/LocaleContext.tsx'
import type { ManagerLocale } from '../locales/locales.ts'

const DAYJS_LOCALE: Record<ManagerLocale, string> = {
  ua: 'uk',
}

const PICKER_LOCALE_TEXT: Record<ManagerLocale, typeof ukUA.components.MuiLocalizationProvider.defaultProps.localeText> = {
  ua: ukUA.components.MuiLocalizationProvider.defaultProps.localeText,
}

export default function DateLocalizationProvider({ children }: { children: ReactNode }) {
  const { locale } = useLocale()
  const adapterLocale = DAYJS_LOCALE[locale]

  useEffect(() => {
    dayjs.locale(adapterLocale)
  }, [adapterLocale])

  return (
    <LocalizationProvider
      dateAdapter={AdapterDayjs}
      adapterLocale={adapterLocale}
      localeText={PICKER_LOCALE_TEXT[locale]}
    >
      {children}
    </LocalizationProvider>
  )
}
