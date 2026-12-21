import { ukUA } from '@mui/material/locale'
import { alpha, createTheme, type ThemeOptions } from '@mui/material/styles'
import type { ManagerLocale } from './locales/locales.ts'

export type ColorMode = 'light' | 'dark'

/** Cool indigo/violet accent — light theme */
const ACCENT_LIGHT = {
  main: '#4F46E5',
  dark: '#4338CA',
  light: '#A5B4FC',
  soft: '#6366F1',
  mid: '#7C3AED',
  end: '#38BDF8',
  contrastText: '#FFFFFF',
} as const

/** Warm yellow–orange accent — dark theme */
const ACCENT_DARK = {
  main: '#FBBF24',
  dark: '#D97706',
  light: '#FCD34D',
  soft: '#F59E0B',
  mid: '#F97316',
  end: '#FB923C',
  contrastText: '#0B1120',
} as const

export const BRAND = {
  ink: '#0B1120',
  navy: '#0F172A',
  sky: '#38BDF8',
  indigo: '#6366F1',
  violet: '#8B5CF6',
  emerald: '#10B981',
  amber: '#F59E0B',
  orange: '#F97316',
  rose: '#F43F5E',
  /** Mode-aware via CSS vars set on `:root` */
  gradient: 'var(--mm-gradient)',
  gradientSoft: 'var(--mm-gradient-soft)',
}

export function accentFor(mode: ColorMode) {
  return mode === 'dark' ? ACCENT_DARK : ACCENT_LIGHT
}

/**
 * Mode-dependent surface tokens exposed as CSS variables, so `sx` strings like
 * `border: '1px solid var(--mm-line)'` follow the active color mode.
 */
const CSS_VARS: Record<ColorMode, Record<string, string>> = {
  light: {
    '--mm-line': 'rgba(15,23,42,0.07)',
    '--mm-line-strong': 'rgba(15,23,42,0.12)',
    '--mm-tint': 'rgba(15,23,42,0.04)',
    '--mm-glass': 'rgba(255,255,255,0.78)',
    '--mm-glass-strong': 'rgba(255,255,255,0.92)',
    '--mm-glass-border': 'rgba(255,255,255,0.9)',
    '--mm-subtle': '#F8FAFC',
    '--mm-header': 'rgba(243,245,250,0.8)',
    '--mm-shadow': '0 1px 2px rgba(15,23,42,0.04), 0 14px 32px -22px rgba(15,23,42,0.22)',
    '--mm-shadow-hover': '0 18px 36px -24px rgba(15,23,42,0.45)',
    '--mm-heading': 'linear-gradient(135deg, #0F172A 0%, #4338CA 100%)',
    '--mm-accent': ACCENT_LIGHT.soft,
    '--mm-gradient': `linear-gradient(135deg, ${ACCENT_LIGHT.soft} 0%, ${ACCENT_LIGHT.mid} 45%, ${ACCENT_LIGHT.end} 100%)`,
    '--mm-gradient-soft': 'linear-gradient(135deg, rgba(99,102,241,0.12) 0%, rgba(139,92,246,0.10) 50%, rgba(56,189,248,0.12) 100%)',
    '--mm-gradient-icon': 'linear-gradient(135deg, rgba(99,102,241,0.14), rgba(56,189,248,0.14))',
    '--mm-accent-glow': 'rgba(99,102,241,0.8)',
    '--mm-nav-active': 'linear-gradient(135deg, rgba(99,102,241,0.95), rgba(139,92,246,0.9))',
    '--mm-on-accent': '#FFFFFF',
  },
  dark: {
    '--mm-line': 'rgba(145,158,171,0.16)',
    '--mm-line-strong': 'rgba(145,158,171,0.28)',
    '--mm-tint': 'rgba(145,158,171,0.12)',
    '--mm-glass': '#212B36',
    '--mm-glass-strong': '#212B36',
    '--mm-glass-border': 'rgba(145,158,171,0.12)',
    '--mm-subtle': '#28323D',
    '--mm-header': 'rgba(22,28,36,0.86)',
    '--mm-shadow': '0 0 2px rgba(0,0,0,0.2), 0 12px 24px -4px rgba(0,0,0,0.12)',
    '--mm-shadow-hover': '0 0 2px rgba(0,0,0,0.24), 0 20px 40px -4px rgba(0,0,0,0.3)',
    '--mm-heading': 'linear-gradient(135deg, #FFFFFF 0%, #FBBF24 100%)',
    '--mm-accent': ACCENT_DARK.main,
    '--mm-gradient': `linear-gradient(135deg, ${ACCENT_DARK.soft} 0%, ${ACCENT_DARK.mid} 55%, ${ACCENT_DARK.end} 100%)`,
    '--mm-gradient-soft': 'linear-gradient(135deg, rgba(245,158,11,0.16) 0%, rgba(249,115,22,0.12) 50%, rgba(251,191,36,0.10) 100%)',
    '--mm-gradient-icon': 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(249,115,22,0.16))',
    '--mm-accent-glow': 'rgba(249,115,22,0.85)',
    '--mm-nav-active': 'linear-gradient(135deg, rgba(245,158,11,0.98), rgba(234,88,12,0.95))',
    '--mm-on-accent': '#0B1120',
  },
}

function themeOptions(mode: ColorMode): ThemeOptions {
  const dark = mode === 'dark'
  const accent = accentFor(mode)
  const line = dark ? 'rgba(145,158,171,0.2)' : 'rgba(15,23,42,0.07)'
  return {
    palette: {
      mode,
      primary: {
        main: dark ? accent.main : accent.main,
        dark: accent.dark,
        light: accent.light,
        contrastText: accent.contrastText,
      },
      secondary: dark
        ? { main: '#FB923C', dark: '#EA580C', contrastText: '#0B1120' }
        : { main: '#0EA5E9', dark: '#0284C7', contrastText: '#FFFFFF' },
      success: { main: '#10B981', contrastText: '#FFFFFF' },
      warning: { main: '#F59E0B', contrastText: dark ? '#0B1120' : '#FFFFFF' },
      error: { main: '#F43F5E', contrastText: '#FFFFFF' },
      info: { main: dark ? '#38BDF8' : '#3B82F6', contrastText: '#FFFFFF' },
      background: dark ? { default: '#161C24', paper: '#212B36' } : { default: '#F3F5FA', paper: '#FFFFFF' },
      text: dark ? { primary: '#FFFFFF', secondary: '#919EAB', disabled: '#637381' } : { primary: '#0F172A', secondary: '#64748B' },
      divider: line,
    },
    typography: {
      fontFamily: '"IBM Plex Sans", "Helvetica", "Arial", sans-serif',
      h3: { fontWeight: 700, letterSpacing: '-0.03em' },
      h4: { fontWeight: 700, letterSpacing: '-0.02em' },
      h5: { fontWeight: 700, letterSpacing: '-0.01em' },
      h6: { fontWeight: 600, letterSpacing: '-0.005em' },
      subtitle1: { fontWeight: 600 },
      subtitle2: { fontWeight: 600 },
      button: { fontWeight: 600, textTransform: 'none' },
      overline: { fontWeight: 700, letterSpacing: '0.12em' },
    },
    // sx `borderRadius: n` = n × 2.5px (Surface uses 4 → 10px)
    shape: { borderRadius: 2.5 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          ':root': { ...CSS_VARS[mode], colorScheme: mode },
          body: { WebkitFontSmoothing: 'antialiased' },
          '*::-webkit-scrollbar': { width: 10, height: 10 },
          '*::-webkit-scrollbar-thumb': {
            background: dark ? 'rgba(145,158,171,0.3)' : 'rgba(100,116,139,0.28)',
            borderRadius: 999,
            border: '3px solid transparent',
            backgroundClip: 'content-box',
          },
          '*::-webkit-scrollbar-track': { background: 'transparent' },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 7,
            transition: 'transform 140ms ease, box-shadow 160ms ease, background-color 160ms ease',
            '&:active': { transform: 'scale(0.98)' },
          },
          containedPrimary: {
            color: accent.contrastText,
            backgroundImage: dark
              ? `linear-gradient(135deg, ${ACCENT_DARK.soft} 0%, ${ACCENT_DARK.mid} 100%)`
              : `linear-gradient(135deg, ${ACCENT_LIGHT.soft} 0%, ${ACCENT_LIGHT.mid} 100%)`,
            boxShadow: dark
              ? '0 6px 18px -6px rgba(249,115,22,0.55)'
              : '0 6px 18px -6px rgba(99,102,241,0.55)',
            '&:hover': {
              backgroundImage: dark
                ? 'linear-gradient(135deg, #E8900A 0%, #EA580C 100%)'
                : 'linear-gradient(135deg, #5458EE 0%, #6D28D9 100%)',
              boxShadow: dark
                ? '0 10px 24px -8px rgba(249,115,22,0.7)'
                : '0 10px 24px -8px rgba(99,102,241,0.65)',
            },
            '&.Mui-disabled': { backgroundImage: 'none' },
          },
          sizeLarge: { minHeight: 48, fontSize: '1rem' },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            transition: 'transform 140ms ease, background-color 160ms ease',
            '&:active': { transform: 'scale(0.94)' },
          },
        },
      },
      MuiToggleButton: {
        styleOverrides: { root: { borderRadius: 7 } },
      },
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: 'none' },
          rounded: { borderRadius: 10 },
        },
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: { borderRadius: 10, border: `1px solid ${line}`, boxShadow: 'var(--mm-shadow)' },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 12,
            border: dark ? `1px solid ${line}` : 'none',
            boxShadow: '0 40px 80px -24px rgba(2,6,23,0.55)',
          },
        },
      },
      MuiBackdrop: {
        styleOverrides: {
          root: {
            '&:not(.MuiBackdrop-invisible)': {
              backgroundColor: dark ? 'rgba(2,6,23,0.65)' : 'rgba(11,17,32,0.45)',
              backdropFilter: 'blur(6px)',
            },
          },
        },
      },
      MuiDialogTitle: {
        styleOverrides: { root: { fontWeight: 700, fontSize: '1.15rem', letterSpacing: '-0.01em' } },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: 10,
            border: `1px solid ${line}`,
            boxShadow: '0 24px 48px -16px rgba(2,6,23,0.35)',
            backdropFilter: 'blur(16px)',
            backgroundColor: dark ? 'rgba(33,43,54,0.97)' : 'rgba(255,255,255,0.94)',
          },
          list: { padding: 4 },
        },
      },
      MuiMenuItem: {
        styleOverrides: { root: { borderRadius: 6, minHeight: 38, gap: 10, fontSize: '0.9rem' } },
      },
      MuiPopover: {
        styleOverrides: { paper: { borderRadius: 10 } },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: 'rgba(11,17,32,0.94)',
            backdropFilter: 'blur(8px)',
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 500,
            padding: '6px 10px',
          },
        },
      },
      MuiTextField: {
        defaultProps: { variant: 'outlined' },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 7,
            backgroundColor: dark ? 'transparent' : 'rgba(255,255,255,0.7)',
            transition: 'box-shadow 160ms ease, background-color 160ms ease',
            '& fieldset': { borderColor: dark ? 'rgba(145,158,171,0.32)' : 'rgba(15,23,42,0.12)' },
            '&:hover fieldset': { borderColor: alpha(accent.soft, 0.55) },
            '&.Mui-focused': {
              backgroundColor: dark ? 'transparent' : '#FFFFFF',
              boxShadow: `0 0 0 3px ${alpha(accent.soft, dark ? 0.28 : 0.14)}`,
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: { root: { fontWeight: 600, borderRadius: 6 } },
      },
      MuiSwitch: {
        styleOverrides: {
          root: { padding: 8 },
          track: { borderRadius: 999, opacity: 1, backgroundColor: dark ? '#454F5B' : '#CBD5E1' },
          thumb: { boxShadow: '0 2px 6px rgba(15,23,42,0.25)' },
          switchBase: { '&.Mui-checked + .MuiSwitch-track': { opacity: 1 } },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: { borderColor: line },
          head: { fontWeight: 600, color: dark ? '#919EAB' : '#64748B', backgroundColor: dark ? '#28323D' : undefined, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em' },
        },
      },
      MuiAccordion: {
        defaultProps: { disableGutters: true, elevation: 0 },
        styleOverrides: { root: { '&::before': { display: 'none' } } },
      },
      MuiLinearProgress: {
        styleOverrides: { root: { borderRadius: 999 } },
      },
    },
  }
}

const MUI_LOCALES = {
  ua: ukUA,
} as const

export function buildManagerTheme(locale: ManagerLocale = 'ua', mode: ColorMode = 'light') {
  return createTheme(themeOptions(mode), MUI_LOCALES[locale])
}
