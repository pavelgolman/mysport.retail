import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'
import { useShop } from '../store/ShopContext'

export function LoginPage() {
  const { t } = useI18n()
  const { customer, login, register, logout } = useShop()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  if (customer && !customer.is_guest) {
    return (
      <div className="container center-page">
        <h1>{customer.name}</h1>
        <p>{customer.email}</p>
        <button className="btn" type="button" onClick={() => void logout()}>{t('auth.logout')}</button>
      </div>
    )
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    try {
      if (mode === 'login') await login(email, password)
      else await register({ name, email, phone, password, password_confirmation: passwordConfirmation })
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : t('auth.error'))
    }
  }

  return (
    <div className="container">
      <div className="page-hero">
        <h1>{mode === 'login' ? t('auth.login_title') : t('auth.register_title')}</h1>
      </div>
      <form className="auth-card form" style={{ maxWidth: 480 }} onSubmit={(e) => void onSubmit(e)}>
        {error ? <div className="notice">{error}</div> : null}
        {mode === 'register' ? (
          <>
            <label>{t('auth.name')}<input required value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label>{t('auth.phone')}<input value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
          </>
        ) : null}
        <label>{t('auth.email')}<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>{t('auth.password')}<input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {mode === 'register' ? (
          <label>{t('auth.password_confirmation')}<input required type="password" value={passwordConfirmation} onChange={(e) => setPasswordConfirmation(e.target.value)} /></label>
        ) : null}
        <button className="btn" type="submit">{mode === 'login' ? t('auth.login') : t('auth.register')}</button>
        <button className="btn-outline" type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? t('auth.to_register') : t('auth.to_login')}
        </button>
        <Link to="/">{t('back_home')}</Link>
      </form>
    </div>
  )
}
