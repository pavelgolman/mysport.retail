import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded'
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded'
import type { ReactNode } from 'react'
import type { TFunction } from '../i18n/index.ts'

export type NavChild = {
  key: string
  label: string
  to?: string
  match?: (pathname: string) => boolean
  children?: NavChild[]
}

export type NavItem = {
  key: string
  label: string
  icon: ReactNode
  to?: string
  match?: (pathname: string) => boolean
  children?: NavChild[]
}

function starts(...prefixes: string[]) {
  return (pathname: string) => prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

export function buildNavItems(t: TFunction): NavItem[] {
  return [
    {
      key: 'categories',
      label: t('merchant.nav.categories'),
      icon: <CategoryRoundedIcon />,
      to: '/categories',
      match: starts('/categories'),
    },
    {
      key: 'products',
      label: t('merchant.nav.products'),
      icon: <Inventory2RoundedIcon />,
      to: '/products',
      match: starts('/products'),
    },
  ]
}
