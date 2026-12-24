import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useShop } from '@mysport/store-core'
import { EmptyState } from '../components/EmptyState'
import { Icon } from '../components/Icons'
import { useI18n } from '../i18n/I18nContext'

export function AccountPage() {
  const { customer } = useShop()
  return customer && !customer.is_guest ? <Dashboard /> : <AuthForm />
}

function Dashboard() {
  const { t } = useI18n()
  const { customer, wishlist, compare, cart, logout } = useShop()
  const [tab, setTab] = useState<'orders' | 'profile'>('orders')

  return (
    <div className="container page-pad account">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">{t('account.title')}</p>
          <h1 className="h-page">{t('account.hello', { name: customer?.name ?? '' })}</h1>
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => void logout()}>{t('account.logout')}</button>
      </div>

      <div className="shortcut-grid" aria-label={t('account.shortcuts')}>
        <Link to="/wishlist" className="shortcut"><Icon name="heart" /><span>{t('nav.wishlist')}</span><strong>{wishlist.length}</strong></Link>
        <Link to="/compare" className="shortcut"><Icon name="compare" /><span>{t('nav.compare')}</span><strong>{compare.length}</strong></Link>
        <Link to="/cart" className="shortcut"><Icon name="bag" /><span>{t('nav.cart')}</span><strong>{cart?.count ?? 0}</strong></Link>
      </div>

      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'orders'} onClick={() => setTab('orders')}>{t('account.orders')}</button>
        <button type="button" role="tab" aria-selected={tab === 'profile'} onClick={() => setTab('profile')}>{t('account.profile')}</button>
      </div>

      {tab === 'orders' ? (
        <EmptyState icon="clock" title={t('account.orders_empty')} text={t('account.orders_empty_text')}>
          <Link to="/shop" className="btn">{t('cart.to_catalog')}</Link>
        </EmptyState>
      ) : (
        <dl className="specs card-panel">
          <div><dt>{t('account.name')}</dt><dd>{customer?.name || '—'}</dd></div>
          <div><dt>{t('account.email')}</dt><dd>{customer?.email || '—'}</dd></div>
          <div><dt>{t('account.phone')}</dt><dd>{customer?.phone || '—'}</dd></div>
          {customer?.telegram_username ? <div><dt>Telegram</dt><dd>@{customer.telegram_username}</dd></div> : null}
        </dl>
      )}
    </div>
  )
}

function AuthForm() {
  const { t } = useI18n()
  const { login, register } = useShop()
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', password_confirmation: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const set = (key: keyof typeof form) => (event: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: event.target.value }))

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      if (mode === 'login') await login(form.email, form.password)
      else await register(form)
      navigate(-1)
    } catch (err) {
      setError(err instanceof Error && err.message !== 'Request failed' ? err.message : t('account.error'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container page-pad">
      <form className="auth card-panel form" onSubmit={(e) => void onSubmit(e)}>
        <h1 className="h-page">{mode === 'login' ? t('account.login_title') : t('account.register_title')}</h1>
        <p className="muted">{t('account.login_lead')}</p>
        {error ? <p className="alert" role="alert">{error}</p> : null}
        {mode === 'register' ? (
          <>
            <label className="field"><span className="field-label">{t('account.name')}</span><input required autoComplete="name" value={form.name} onChange={set('name')} /></label>
            <label className="field"><span className="field-label">{t('account.phone')}</span><input type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} /></label>
          </>
        ) : null}
        <label className="field"><span className="field-label">{t('account.email')}</span><input required type="email" autoComplete="email" value={form.email} onChange={set('email')} /></label>
        <label className="field">
          <span className="field-label">{t('account.password')}</span>
          <span className="field-control">
            <input required type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={set('password')} />
            <button type="button" className="field-btn" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? t('account.hide_password') : t('account.show_password')} aria-pressed={showPassword}>
              <Icon name="eye" size={18} />
            </button>
          </span>
        </label>
        {mode === 'register' ? (
          <label className="field"><span className="field-label">{t('account.password_confirmation')}</span><input required type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={form.password_confirmation} onChange={set('password_confirmation')} /></label>
        ) : null}
        <button type="submit" className={`btn btn-lg btn-block${busy ? ' is-loading' : ''}`} disabled={busy}>{mode === 'login' ? t('account.login') : t('account.register')}</button>
        <button type="button" className="link-btn" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(null) }}>
          {mode === 'login' ? t('account.to_register') : t('account.to_login')}
        </button>
      </form>
    </div>
  )
}
