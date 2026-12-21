import { Box, Stack, Typography, type BoxProps } from '@mui/material'
import type { ReactNode } from 'react'

type SurfaceProps = BoxProps & {
  /** Skip backdrop-filter — required for ancestors of @hello-pangea/dnd (filter breaks drag position). */
  flat?: boolean
}

export function Surface({ sx, children, flat, ...rest }: SurfaceProps) {
  return (
    <Box
      {...rest}
      sx={{
        position: 'relative',
        borderRadius: 4,
        bgcolor: flat ? 'background.paper' : 'var(--mm-glass)',
        backdropFilter: flat ? undefined : 'blur(18px) saturate(140%)',
        border: '1px solid var(--mm-glass-border)',
        boxShadow: 'var(--mm-shadow)',
        ...sx,
      }}
    >
      {children}
    </Box>
  )
}

export function SectionCard({
  title,
  subtitle,
  icon,
  actions,
  children,
  sx,
  dense,
}: {
  title?: ReactNode
  subtitle?: ReactNode
  icon?: ReactNode
  actions?: ReactNode
  children?: ReactNode
  sx?: BoxProps['sx']
  dense?: boolean
}) {
  return (
    <Surface sx={{ p: dense ? 2 : { xs: 2, md: 2.5 }, ...sx }}>
      {(title || actions) && (
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: children ? 2 : 0 }}>
          {icon && (
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2.5,
                display: 'grid',
                placeItems: 'center',
                color: 'primary.main',
                background: 'var(--mm-gradient-icon)',
                flexShrink: 0,
                '& .MuiSvgIcon-root': { fontSize: 20 },
              }}
            >
              {icon}
            </Box>
          )}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            {title && (
              <Typography variant="subtitle1" sx={{ lineHeight: 1.3 }}>
                {title}
              </Typography>
            )}
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          {actions}
        </Stack>
      )}
      {children}
    </Surface>
  )
}

export function PageContainer({ children, sx }: { children: ReactNode; sx?: BoxProps['sx'] }) {
  return (
    <Box
      sx={{
        px: { xs: 1.5, sm: 2.5, lg: 3.5 },
        py: { xs: 1.5, sm: 2.5 },
        maxWidth: 1680,
        mx: 'auto',
        // Opacity-only: transform on this ancestor breaks @hello-pangea/dnd positioning.
        animation: 'mmRise 380ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        '@keyframes mmRise': {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        ...sx,
      }}
    >
      {children}
    </Box>
  )
}

export function EmptyState({ icon, title, children }: { icon?: ReactNode; title: ReactNode; children?: ReactNode }) {
  return (
    <Stack alignItems="center" spacing={1} sx={{ py: 5, px: 2, textAlign: 'center', color: 'text.secondary' }}>
      {icon && <Box sx={{ opacity: 0.4, '& .MuiSvgIcon-root': { fontSize: 40 } }}>{icon}</Box>}
      <Typography variant="body2" sx={{ fontWeight: 500 }}>
        {title}
      </Typography>
      {children}
    </Stack>
  )
}
