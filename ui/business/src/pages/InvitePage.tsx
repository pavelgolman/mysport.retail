import { useState, type FormEvent } from 'react'
import { useApp } from '../AppContext'
import { t } from '../i18n'

export function InvitePage() {
  const { submitInvite } = useApp()
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await submitInvite(code)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('auth_error'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="boot-screen invite-screen">
      <p className="eyebrow">Business</p>
      <h1>{t('invite_title')}</h1>
      <p>{t('invite_hint')}</p>
      <form className="form-card" onSubmit={(event) => void onSubmit(event)}>
        <label>
          {t('invite_code')}
          <input value={code} onChange={(e) => setCode(e.target.value)} autoCapitalize="off" autoCorrect="off" />
        </label>
        {error ? <p className="notice">{error}</p> : null}
        <button className="primary-btn" type="submit" disabled={busy || !code.trim()}>{t('invite_submit')}</button>
      </form>
    </div>
  )
}
