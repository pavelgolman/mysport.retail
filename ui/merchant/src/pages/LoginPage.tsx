import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Fade,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { alpha, keyframes } from '@mui/material/styles'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.tsx'
import { getToken } from '../auth/authStorage.ts'
import GuestGuard from '../auth/GuestGuard.tsx'
import LanguageSelect from '../components/LanguageSelect.tsx'
import { apiErrorMessage } from '../lib/apiErrorMessage.ts'
import { useCopy } from '../locales/LocaleContext.tsx'

const driftA = keyframes`
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(4%, -6%) scale(1.08); }
`

const driftB = keyframes`
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(-5%, 4%) scale(1.06); }
`

const riseIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(18px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 2.5,
    bgcolor: alpha('#FFFFFF', 0.06),
    color: '#F8FAFC',
    transition: 'background-color 160ms ease, box-shadow 160ms ease',
    '& fieldset': {
      borderColor: alpha('#FFFFFF', 0.14),
    },
    '&:hover': {
      bgcolor: alpha('#FFFFFF', 0.09),
      '& fieldset': {
        borderColor: alpha('#FFFFFF', 0.28),
      },
    },
    '&.Mui-focused': {
      bgcolor: alpha('#FFFFFF', 0.1),
      boxShadow: `0 0 0 3px ${alpha('#38BDF8', 0.22)}`,
      '& fieldset': {
        borderColor: alpha('#38BDF8', 0.65),
        borderWidth: 1,
      },
    },
  },
  '& .MuiInputLabel-root': {
    color: alpha('#F8FAFC', 0.55),
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: '#7DD3FC',
  },
  '& .MuiInputBase-input': {
    color: '#F8FAFC',
  },
  '& .MuiInputBase-input::placeholder': {
    color: alpha('#F8FAFC', 0.35),
    opacity: 1,
  },
} as const

function LoginForm() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const copy = useCopy()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    document.title = copy.login.documentTitle(copy.appName)
  }, [copy])

  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 40)
    return () => window.clearTimeout(id)
  }, [])

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)

    if (!email.trim()) {
      setError(copy.login.emailRequired)
      return
    }
    if (!password) {
      setError(copy.login.passwordRequired)
      return
    }

    setSubmitting(true)
    try {
      await login(email.trim(), password)
      if (!getToken()) {
        setError(copy.login.tokenLost)
        return
      }
      navigate('/', { replace: true })
    } catch (err) {
      setError(apiErrorMessage(err, copy.login.failed))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Box
      sx={{
        position: 'relative',
        isolation: 'isolate',
        minHeight: '100dvh',
        overflow: 'hidden',
        display: 'grid',
        placeItems: 'center',
        px: { xs: 2, sm: 3 },
        py: { xs: 3, sm: 4 },
        bgcolor: '#020617',
        color: '#F8FAFC',
        backgroundImage: [
          'radial-gradient(1200px 700px at 15% -10%, rgba(14, 165, 233, 0.28), transparent 58%)',
          'radial-gradient(900px 600px at 95% 5%, rgba(56, 189, 248, 0.16), transparent 52%)',
          'radial-gradient(800px 500px at 50% 110%, rgba(15, 23, 42, 0.95), transparent 55%)',
          'linear-gradient(165deg, #020617 0%, #0B1224 48%, #07101F 100%)',
        ].join(', '),
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          width: 480,
          height: 480,
          top: '-12%',
          left: '-8%',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(56,189,248,0.22) 0%, transparent 70%)',
          filter: 'blur(8px)',
          animation: `${driftA} 18s ease-in-out infinite`,
          pointerEvents: 'none',
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          width: 420,
          height: 420,
          right: '-10%',
          bottom: '8%',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(14,165,233,0.18) 0%, transparent 70%)',
          filter: 'blur(10px)',
          animation: `${driftB} 22s ease-in-out infinite`,
          pointerEvents: 'none',
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          opacity: 0.35,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.45'/%3E%3C/svg%3E")`,
          backgroundSize: '180px 180px',
          mixBlendMode: 'overlay',
          pointerEvents: 'none',
        }}
      />

      <Fade in={ready} timeout={700}>
        <Box
          sx={{
            position: 'relative',
            zIndex: 1,
            width: 1,
            maxWidth: 420,
            animation: ready ? `${riseIn} 700ms cubic-bezier(0.22, 1, 0.36, 1)` : 'none',
          }}
        >
          <Stack spacing={3.5} alignItems="center">
            <Typography
              variant="h4"
              component="h1"
              sx={{
                fontWeight: 700,
                letterSpacing: '-0.03em',
                fontSize: { xs: '1.75rem', sm: '2rem' },
                textAlign: 'center',
              }}
            >
              {copy.login.title}
            </Typography>

            <LanguageSelect variant="dark" compact />

            <Box
              component="form"
              onSubmit={onSubmit}
              noValidate
              sx={{
                width: 1,
                p: { xs: 2.5, sm: 3 },
                borderRadius: 4,
                border: `1px solid ${alpha('#FFFFFF', 0.12)}`,
                bgcolor: alpha('#0F172A', 0.55),
                backdropFilter: 'blur(18px)',
                boxShadow: [
                  '0 24px 80px rgba(0,0,0,0.45)',
                  `inset 0 1px 0 ${alpha('#FFFFFF', 0.08)}`,
                ].join(', '),
              }}
            >
              <Stack spacing={2.25}>
                {error ? (
                  <Alert
                    severity="error"
                    variant="outlined"
                    sx={{
                      borderRadius: 2.5,
                      bgcolor: alpha('#EF4444', 0.12),
                      color: '#FECACA',
                      borderColor: alpha('#F87171', 0.35),
                      '& .MuiAlert-icon': { color: '#FCA5A5' },
                    }}
                  >
                    {error}
                  </Alert>
                ) : null}

                <TextField
                  label={copy.login.email}
                  name="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  fullWidth
                  autoFocus
                  disabled={submitting}
                  sx={fieldSx}
                />

                <TextField
                  label={copy.login.password}
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  fullWidth
                  disabled={submitting}
                  sx={fieldSx}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label={
                            showPassword
                              ? copy.login.hidePassword
                              : copy.login.showPassword
                          }
                          onClick={() => setShowPassword((v) => !v)}
                          edge="end"
                          disabled={submitting}
                          sx={{ color: alpha('#F8FAFC', 0.55) }}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={submitting}
                  sx={{
                    mt: 0.5,
                    py: 1.4,
                    borderRadius: 999,
                    fontWeight: 700,
                    letterSpacing: 0.2,
                    color: '#020617',
                    background: 'linear-gradient(135deg, #E0F2FE 0%, #38BDF8 55%, #0EA5E9 100%)',
                    boxShadow: `0 12px 32px ${alpha('#0EA5E9', 0.35)}`,
                    transition: 'transform 160ms ease, box-shadow 160ms ease, filter 160ms ease',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #F0F9FF 0%, #7DD3FC 50%, #38BDF8 100%)',
                      boxShadow: `0 16px 40px ${alpha('#0EA5E9', 0.45)}`,
                      transform: 'translateY(-1px)',
                    },
                    '&:active': {
                      transform: 'translateY(0)',
                    },
                    '&.Mui-disabled': {
                      color: alpha('#020617', 0.55),
                      background: alpha('#38BDF8', 0.35),
                      boxShadow: 'none',
                    },
                  }}
                >
                  {submitting ? (
                    <CircularProgress size={22} color="inherit" />
                  ) : (
                    copy.login.submit
                  )}
                </Button>
              </Stack>
            </Box>
          </Stack>
        </Box>
      </Fade>
    </Box>
  )
}

export default function LoginPage() {
  return (
    <GuestGuard>
      <LoginForm />
    </GuestGuard>
  )
}
