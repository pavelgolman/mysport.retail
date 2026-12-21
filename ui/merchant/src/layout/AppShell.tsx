import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded'
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded'
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded'
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import { Avatar, Box, ButtonBase, Collapse, Divider, Menu, MenuItem, Stack, Tooltip, Typography, useMediaQuery } from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'
import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.tsx'
import StoreSelect from '../components/StoreSelect.tsx'
import { useT } from '../i18n/index.ts'
import { useStore } from '../store/StoreContext.tsx'
import { useLocale } from '../locales/LocaleContext.tsx'
import { MANAGER_LOCALE_FLAGS, MANAGER_LOCALE_LABELS, MANAGER_LOCALES } from '../locales/locales.ts'
import { useColorMode } from '../theme/AppTheme.tsx'
import { BRAND } from '../theme.ts'
import { buildNavItems, type NavChild, type NavItem } from './navConfig.tsx'

const RAIL = 76
const PANEL = 248
const STORAGE_KEY = 'retailMerchant.sidebarExpanded'
const OPEN_GROUPS_KEY = 'retailMerchant.navOpenGroups'

const railText = alpha('#E2E8F0', 0.72)

function initials(name?: string) {
  return String(name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

function isActive(item: { match?: (pathname: string) => boolean; to?: string }, pathname: string) {
  if (item.match) return item.match(pathname)
  if (!item.to) return false
  return pathname === item.to || pathname.startsWith(`${item.to}/`)
}

function NavButton({
  icon,
  label,
  expanded,
  active,
  onClick,
  to,
  endAdornment,
  dense,
}: {
  icon?: ReactNode
  label: string
  expanded: boolean
  active?: boolean
  onClick?: (event: MouseEvent<HTMLElement>) => void
  to?: string
  endAdornment?: ReactNode
  dense?: boolean
}) {
  const dark = useTheme().palette.mode === 'dark'
  const activeColor = dark ? BRAND.ink : '#FFFFFF'
  const button = (
    <ButtonBase
      {...((to ? { component: RouterLink, to } : {}) as object)}
      onClick={onClick}
      sx={{
        width: '100%',
        height: dense ? 36 : 44,
        borderRadius: 3,
        px: expanded ? (dense ? 1.25 : 1.5) : 0,
        pl: expanded && dense ? 5 : undefined,
        justifyContent: expanded ? 'flex-start' : 'center',
        gap: 1.5,
        color: active ? activeColor : railText,
        transition: 'background-color 180ms ease, color 180ms ease',
        background: active ? 'var(--mm-nav-active)' : 'transparent',
        boxShadow: active && !dense ? '0 10px 24px -10px var(--mm-accent-glow), inset 0 1px 0 rgba(255,255,255,0.18)' : 'none',
        '&:hover': { bgcolor: active ? undefined : alpha('#FFFFFF', 0.07), color: active ? activeColor : '#FFFFFF' },
        '& .MuiSvgIcon-root': { fontSize: dense ? 18 : 22 },
      }}
    >
      {icon && <Box sx={{ display: 'grid', placeItems: 'center', width: 24, flexShrink: 0 }}>{icon}</Box>}
      {expanded && (
        <Typography noWrap sx={{ flex: 1, textAlign: 'left', fontSize: dense ? 13 : 14, fontWeight: active ? 600 : 500 }}>
          {label}
        </Typography>
      )}
      {expanded && endAdornment}
    </ButtonBase>
  )

  if (expanded) return button
  return (
    <Tooltip title={label} placement="right" arrow>
      <Box sx={{ width: '100%' }}>{button}</Box>
    </Tooltip>
  )
}

function NavSubgroup({
  child,
  pathname,
  open,
  onToggle,
}: {
  child: NavChild
  pathname: string
  open: boolean
  onToggle: () => void
}) {
  const nested = child.children ?? []
  const active = isActive(child, pathname)

  return (
    <Box>
      <Box sx={{ position: 'relative' }}>
        <NavButton
          label={child.label}
          expanded
          dense
          to={child.to}
          active={active}
        />
        <ButtonBase
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            onToggle()
          }}
          sx={{
            position: 'absolute',
            right: 6,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 24,
            height: 24,
            borderRadius: 2,
            color: railText,
            '&:hover': { bgcolor: alpha('#FFFFFF', 0.08), color: '#FFFFFF' },
          }}
          aria-label="toggle"
        >
          {open ? <ExpandLessRoundedIcon sx={{ fontSize: 16 }} /> : <ExpandMoreRoundedIcon sx={{ fontSize: 16 }} />}
        </ButtonBase>
      </Box>
      <Collapse in={open} timeout="auto" unmountOnExit>
        <Stack spacing={0.25} sx={{ mt: 0.25, mb: 0.25, pl: 1.5 }}>
          {nested.map((link) => (
            <NavButton
              key={link.key}
              label={link.label}
              expanded
              dense
              to={link.to}
              active={isActive(link, pathname)}
            />
          ))}
        </Stack>
      </Collapse>
    </Box>
  )
}

function NavGroup({
  item,
  expanded,
  pathname,
  open,
  onToggle,
  openSubgroups,
  onToggleSubgroup,
  menuAnchor,
  onOpenMenu,
  onCloseMenu,
}: {
  item: NavItem
  expanded: boolean
  pathname: string
  open: boolean
  onToggle: () => void
  openSubgroups: Record<string, boolean>
  onToggleSubgroup: (key: string) => void
  menuAnchor: HTMLElement | null
  onOpenMenu: (el: HTMLElement) => void
  onCloseMenu: () => void
}) {
  const groupActive = isActive(item, pathname)
  const children = item.children ?? []

  if (!expanded) {
    return (
      <>
        <NavButton
          icon={item.icon}
          label={item.label}
          expanded={false}
          active={groupActive}
          onClick={(event) => onOpenMenu(event.currentTarget)}
        />
        <Menu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={onCloseMenu}
          anchorOrigin={{ vertical: 'center', horizontal: 'right' }}
          transformOrigin={{ vertical: 'center', horizontal: 'left' }}
          slotProps={{ paper: { sx: { ml: 1.5, minWidth: 220 } } }}
        >
          {children.flatMap((child) => {
            if (child.children?.length) {
              return [
                <MenuItem key={`${child.key}-label`} disabled sx={{ opacity: 1, fontWeight: 700, typography: 'caption' }}>
                  {child.label}
                </MenuItem>,
                ...child.children.map((link) => (
                  <MenuItem
                    key={link.key}
                    component={RouterLink}
                    to={link.to!}
                    selected={isActive(link, pathname)}
                    onClick={onCloseMenu}
                    sx={{ pl: 3 }}
                  >
                    {link.label}
                  </MenuItem>
                )),
              ]
            }
            return [
              <MenuItem
                key={child.key}
                component={RouterLink}
                to={child.to!}
                selected={isActive(child, pathname)}
                onClick={onCloseMenu}
              >
                {child.label}
              </MenuItem>,
            ]
          })}
        </Menu>
      </>
    )
  }

  return (
    <Box>
      <Box sx={{ position: 'relative' }}>
        <NavButton icon={item.icon} label={item.label} expanded active={groupActive} to={item.to} />
        <ButtonBase
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            onToggle()
          }}
          sx={{
            position: 'absolute',
            right: 6,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 28,
            height: 28,
            borderRadius: 2,
            color: railText,
            '&:hover': { bgcolor: alpha('#FFFFFF', 0.08), color: '#FFFFFF' },
          }}
          aria-label="toggle"
        >
          {open ? <ExpandLessRoundedIcon sx={{ fontSize: 18 }} /> : <ExpandMoreRoundedIcon sx={{ fontSize: 18 }} />}
        </ButtonBase>
      </Box>
      <Collapse in={open} timeout="auto" unmountOnExit>
        <Stack spacing={0.25} sx={{ mt: 0.25, mb: 0.5 }}>
          {children.map((child) =>
            child.children?.length ? (
              <NavSubgroup
                key={child.key}
                child={child}
                pathname={pathname}
                open={Boolean(openSubgroups[child.key]) || isActive(child, pathname)}
                onToggle={() => onToggleSubgroup(child.key)}
              />
            ) : (
              <NavButton
                key={child.key}
                label={child.label}
                expanded
                dense
                to={child.to}
                active={isActive(child, pathname)}
              />
            ),
          )}
        </Stack>
      </Collapse>
    </Box>
  )
}

export default function AppShell() {
  const { t } = useT()
  const theme = useTheme()
  const wide = useMediaQuery(theme.breakpoints.up('md'))
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const { locale, setLocale } = useLocale()
  const { mode, toggle } = useColorMode()
  const { storeId } = useStore()
  const navigate = useNavigate()
  const previousStoreId = useRef(storeId)

  const [expanded, setExpanded] = useState(() => localStorage.getItem(STORAGE_KEY) === '1')
  const [accountAnchor, setAccountAnchor] = useState<HTMLElement | null>(null)
  const [langAnchor, setLangAnchor] = useState<HTMLElement | null>(null)
  const [groupMenus, setGroupMenus] = useState<Record<string, HTMLElement | null>>({})
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(OPEN_GROUPS_KEY) || '{}') as Record<string, boolean>
    } catch {
      return {}
    }
  })

  // UI language is independent of company content languages.
  const locales = MANAGER_LOCALES
  const navItems = useMemo(() => buildNavItems(t), [t])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, expanded ? '1' : '0')
  }, [expanded])

  useEffect(() => {
    localStorage.setItem(OPEN_GROUPS_KEY, JSON.stringify(openGroups))
  }, [openGroups])

  useEffect(() => {
    if (!wide) setExpanded(false)
  }, [pathname, wide])

  useEffect(() => {
    if (previousStoreId.current && storeId && previousStoreId.current !== storeId) {
      if (pathname.includes('/edit/') || pathname.endsWith('/add')) {
        navigate(
          pathname.startsWith('/products')
            ? '/products'
            : pathname.startsWith('/warehouses')
              ? '/warehouses'
              : '/categories',
        )
      }
    }
    previousStoreId.current = storeId
  }, [storeId, pathname, navigate])

  useEffect(() => {
    setOpenGroups((prev) => {
      const next = { ...prev }
      let changed = false
      for (const item of navItems) {
        if (!item.children?.length) continue
        if (isActive(item, pathname) && !next[item.key]) {
          next[item.key] = true
          changed = true
        }
        for (const child of item.children) {
          if (!child.children?.length) continue
          const subKey = `${item.key}.${child.key}`
          if (isActive(child, pathname) && !next[subKey]) {
            next[subKey] = true
            changed = true
          }
        }
      }
      return changed ? next : prev
    })
  }, [pathname, navItems])

  const overlay = expanded && !wide
  const width = expanded ? PANEL : RAIL
  const dark = mode === 'dark'

  const sidebar = (
    <Box
      component="nav"
      sx={{
        position: 'fixed',
        inset: '0 auto 0 0',
        zIndex: theme.zIndex.drawer + 1,
        width,
        transition: 'width 260ms cubic-bezier(0.4, 0, 0.2, 1)',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: dark ? '#161C24' : BRAND.ink,
        backgroundImage: dark
          ? 'none'
          : `radial-gradient(120% 60% at 0% 0%, rgba(99,102,241,0.28) 0%, transparent 60%),
          radial-gradient(100% 50% at 100% 100%, rgba(56,189,248,0.18) 0%, transparent 60%)`,
        borderRight: dark ? '1px dashed rgba(145,158,171,0.2)' : `1px solid ${alpha('#FFFFFF', 0.06)}`,
        boxShadow: overlay ? '24px 0 60px -20px rgba(2,6,23,0.6)' : 'none',
        overflow: 'hidden',
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1.25} sx={{ height: 68, px: expanded ? 2 : 0, justifyContent: expanded ? 'flex-start' : 'center', flexShrink: 0 }}>
        <Box
          component={RouterLink}
          to="/"
          sx={{
            width: 44,
            height: 44,
            borderRadius: 4,
            display: 'grid',
            placeItems: 'center',
            bgcolor: alpha('#FFFFFF', 0.96),
            boxShadow: '0 8px 24px -8px var(--mm-accent-glow)',
            overflow: 'hidden',
            flexShrink: 0,
          }}
        >
          {user?.merchant?.logo?.url ? (
            <Box component="img" src={user.merchant.logo.url} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <Typography sx={{ fontWeight: 800, color: 'primary.main' }}>RM</Typography>
          )}
        </Box>
        {expanded && (
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap sx={{ color: '#FFFFFF', fontWeight: 700, fontSize: 15, lineHeight: 1.2 }}>
              {t('merchant.brand')}
            </Typography>
            <Typography noWrap sx={{ color: alpha('#E2E8F0', 0.55), fontSize: 12 }}>
              {user?.email}
            </Typography>
          </Box>
        )}
      </Stack>

      <Box sx={{ px: 1.25, pt: 0.5, pb: 1, flexShrink: 0 }}>
        {expanded && (
          <Typography sx={{ px: 0.5, pb: 0.75, color: railText, fontSize: 11, fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase' }}>
            {t('merchant.store.label')}
          </Typography>
        )}
        <StoreSelect expanded={expanded} />
      </Box>

      <Stack
        spacing={0.5}
        sx={{
          flex: 1,
          px: 1.25,
          py: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          scrollbarWidth: 'thin',
          '&::-webkit-scrollbar': { width: 6 },
          '&::-webkit-scrollbar-thumb': { bgcolor: alpha('#FFFFFF', 0.18), borderRadius: 8 },
        }}
      >
        {navItems.map((item) =>
          item.children?.length ? (
            <NavGroup
              key={item.key}
              item={item}
              expanded={expanded}
              pathname={pathname}
              open={Boolean(openGroups[item.key])}
              onToggle={() => setOpenGroups((prev) => ({ ...prev, [item.key]: !prev[item.key] }))}
              openSubgroups={Object.fromEntries(
                (item.children ?? [])
                  .filter((child) => child.children?.length)
                  .map((child) => [child.key, Boolean(openGroups[`${item.key}.${child.key}`])]),
              )}
              onToggleSubgroup={(childKey) => {
                const subKey = `${item.key}.${childKey}`
                setOpenGroups((prev) => ({ ...prev, [subKey]: !prev[subKey] }))
              }}
              menuAnchor={groupMenus[item.key] ?? null}
              onOpenMenu={(el) => setGroupMenus((prev) => ({ ...prev, [item.key]: el }))}
              onCloseMenu={() => setGroupMenus((prev) => ({ ...prev, [item.key]: null }))}
            />
          ) : (
            <NavButton
              key={item.key}
              icon={item.icon}
              label={item.label}
              expanded={expanded}
              to={item.to}
              active={isActive(item, pathname)}
            />
          ),
        )}
      </Stack>

      <Divider sx={{ borderColor: alpha('#FFFFFF', 0.06) }} />
      <Stack spacing={0.5} sx={{ px: 1.25, py: 1.25, flexShrink: 0 }}>
        <Stack direction={expanded ? 'row' : 'column'} spacing={0.5}>
          {locales.length > 1 && (
            <NavButton
              icon={
                <Box component="span" sx={{ fontSize: 20, lineHeight: 1 }}>
                  {MANAGER_LOCALE_FLAGS[locale]}
                </Box>
              }
              label={expanded ? MANAGER_LOCALE_LABELS[locale] : `${t('account_menu.language')} · ${MANAGER_LOCALE_LABELS[locale]}`}
              expanded={expanded}
              onClick={(event) => setLangAnchor(event.currentTarget)}
            />
          )}
          <NavButton
            icon={dark ? <LightModeRoundedIcon /> : <DarkModeRoundedIcon />}
            label={expanded ? (dark ? t('app.nav.theme_light_short') : t('app.nav.theme_dark_short')) : dark ? t('app.nav.theme_light') : t('app.nav.theme_dark')}
            expanded={expanded}
            onClick={toggle}
          />
        </Stack>
        <NavButton
          icon={
            <Avatar sx={{ width: 30, height: 30, fontSize: 12, fontWeight: 700, color: 'var(--mm-on-accent)', background: BRAND.gradient }}>
              {initials(user?.name)}
            </Avatar>
          }
          label={user?.name || t('app.nav.account')}
          expanded={expanded}
          onClick={(event) => setAccountAnchor(event.currentTarget)}
        />
        <NavButton
          icon={expanded ? <ChevronLeftRoundedIcon /> : <ChevronRightRoundedIcon />}
          label={expanded ? t('app.nav.collapse') : t('app.nav.expand')}
          expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        />
      </Stack>
    </Box>
  )

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: 'background.default' }}>
      {sidebar}

      {overlay && (
        <Box
          onClick={() => setExpanded(false)}
          sx={{
            position: 'fixed',
            inset: 0,
            zIndex: theme.zIndex.drawer,
            bgcolor: 'rgba(11,17,32,0.4)',
            backdropFilter: 'blur(4px)',
            animation: 'mmFade 200ms ease',
            '@keyframes mmFade': { from: { opacity: 0 }, to: { opacity: 1 } },
          }}
        />
      )}

      <Box
        component="main"
        sx={{
          position: 'relative',
          minHeight: '100dvh',
          ml: `${wide ? width : RAIL}px`,
          transition: 'margin-left 260ms cubic-bezier(0.4, 0, 0.2, 1)',
          backgroundImage: dark
            ? 'none'
            : `radial-gradient(60% 40% at 100% 0%, rgba(139,92,246,0.08) 0%, transparent 70%),
            radial-gradient(50% 40% at 0% 100%, rgba(56,189,248,0.08) 0%, transparent 70%)`,
          backgroundAttachment: 'fixed',
        }}
      >
        <Outlet />
      </Box>

      <Menu
        anchorEl={accountAnchor}
        open={Boolean(accountAnchor)}
        onClose={() => setAccountAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { sx: { ml: 1.5, minWidth: 240 } } }}
      >
        <Box sx={{ px: 1.5, py: 1 }}>
          <Typography variant="subtitle2" noWrap>
            {user?.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {user?.email}
          </Typography>
        </Box>
        <Divider sx={{ my: 0.5 }} />
        <MenuItem
          onClick={() => {
            setAccountAnchor(null)
            void logout()
          }}
          sx={{ color: 'error.main' }}
        >
          <LogoutRoundedIcon fontSize="small" />
          {t('account_menu.logout')}
        </MenuItem>
      </Menu>

      <Menu
        anchorEl={langAnchor}
        open={Boolean(langAnchor)}
        onClose={() => setLangAnchor(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { sx: { ml: 1.5, minWidth: 160 } } }}
      >
        {locales.map((code) => (
          <MenuItem
            key={code}
            selected={code === locale}
            onClick={() => {
              setLocale(code)
              setLangAnchor(null)
            }}
          >
            <Box component="span" sx={{ fontSize: 18 }}>
              {MANAGER_LOCALE_FLAGS[code]}
            </Box>
            {MANAGER_LOCALE_LABELS[code]}
          </MenuItem>
        ))}
      </Menu>
    </Box>
  )
}
