import { useUi } from '../UiContext'
import { Segmented, TopBar } from '../components/Blocks'
import { useI18n } from '../i18n/I18nContext'
import { clearHistory } from '../lib/history'
import { setPrefs, usePrefs } from '../lib/prefs'
import { haptic, insideTelegram } from '../telegram'

export function SettingsPage() {
  const { t } = useI18n()
  const prefs = usePrefs()
  const { toast } = useUi()

  return (
    <div className="screen settings">
      <TopBar title={t('settings.title')} />
      <section className="section">
        <div className="section-head"><h2>{t('settings.theme')}</h2></div>
        <Segmented label={t('settings.theme')} value={prefs.theme} onChange={(theme) => setPrefs({ theme })} options={(['auto', 'light', 'dark'] as const).map((value) => ({ value, label: t(`settings.themes.${value}`) }))} />
      </section>
      <section className="section">
        <div className="section-head"><h2>{t('settings.density')}</h2></div>
        <Segmented label={t('settings.density')} value={prefs.density} onChange={(density) => setPrefs({ density })} options={([2, 3] as const).map((value) => ({ value, label: String(value) }))} />
      </section>
      {insideTelegram() ? (
        <label className="switch-row">{t('settings.haptics')}<input type="checkbox" role="switch" checked={prefs.haptics} onChange={(event) => { setPrefs({ haptics: event.target.checked }); haptic() }} /></label>
      ) : null}
      <button type="button" className="btn wide" onClick={() => { clearHistory(); toast({ text: t('settings.history_done') }) }}>{t('settings.history')}</button>
    </div>
  )
}
