import { useI18n } from '../i18n/I18nContext'
import { useViewed } from '../lib/history'
import { useGo } from '../lib/transition'
import { Section } from './Blocks'
import { Photo } from './Photo'

export function ViewedRail({ exclude }: { exclude?: number }) {
  const { t } = useI18n()
  const { go } = useGo()
  const viewed = useViewed().filter((item) => item.id !== exclude)
  if (viewed.length === 0) return null

  return (
    <Section title={t('home.viewed')}>
      <div className="rail small">
        {viewed.map((item) => (
          <button key={item.id} type="button" onClick={(event) => go(`/products/${item.id}`, { source: event.currentTarget.querySelector<HTMLElement>('.thumb') })}>
            <span className="thumb" data-photo={item.id}><Photo src={item.image} /></span>
            <span>{item.name}</span>
          </button>
        ))}
      </div>
    </Section>
  )
}
