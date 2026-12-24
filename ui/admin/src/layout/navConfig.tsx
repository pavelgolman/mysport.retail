import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded'
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded'
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded'
import StoreRoundedIcon from '@mui/icons-material/StoreRounded'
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
      key: 'merchants',
      label: t('admin.nav.merchants'),
      icon: <StorefrontRoundedIcon />,
      to: '/merchants',
      match: starts('/merchants'),
    },
    {
      key: 'stores',
      label: t('admin.nav.stores'),
      icon: <StoreRoundedIcon />,
      to: '/stores',
      match: starts('/stores'),
    },
    {
      key: 'merchant-users',
      label: t('admin.nav.merchant_users'),
      icon: <GroupsRoundedIcon />,
      to: '/merchant-users',
      match: starts('/merchant-users'),
    },
    {
      key: 'settings',
      label: t('admin.nav.settings'),
      icon: <SettingsRoundedIcon />,
      to: '/settings',
      match: starts('/settings'),
    },
  ]
}
