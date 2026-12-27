import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded'
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded'
import HomeRoundedIcon from '@mui/icons-material/HomeRounded'
import LanguageRoundedIcon from '@mui/icons-material/LanguageRounded'
import SmartToyRoundedIcon from '@mui/icons-material/SmartToyRounded'
import StoreRoundedIcon from '@mui/icons-material/StoreRounded'
import WarehouseRoundedIcon from '@mui/icons-material/WarehouseRounded'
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
    {
      key: 'warehouses',
      label: t('merchant.nav.warehouses'),
      icon: <WarehouseRoundedIcon />,
      to: '/warehouses',
      match: starts('/warehouses'),
    },
    {
      key: 'store',
      label: t('merchant.nav.store'),
      icon: <StoreRoundedIcon />,
      to: '/store',
      match: starts('/store'),
    },
    {
      key: 'home',
      label: t('merchant.nav.home'),
      icon: <HomeRoundedIcon />,
      to: '/home',
      match: starts('/home'),
    },
    {
      key: 'site',
      label: t('merchant.nav.site'),
      icon: <LanguageRoundedIcon />,
      to: '/site',
      match: starts('/site'),
    },
    {
      key: 'ai',
      label: t('merchant.nav.ai'),
      icon: <SmartToyRoundedIcon />,
      to: '/ai',
      match: starts('/ai'),
    },
  ]
}
