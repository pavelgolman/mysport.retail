import { useApp } from '../AppContext'
import { useI18n } from '../i18n/I18nContext'
import { insideTelegram, telegramApp } from '../telegram'
import { Icon } from './Icons'

/** Only the contacts the shop has filled in. */
export function ContactLinks() {
  const { t } = useI18n()
  const contacts = useApp().bootstrap?.store.contacts
  if (!contacts) return null
  const map = /^https?:\/\//.test(contacts.maps_url) ? contacts.maps_url : ''

  return (
    <div className="menu contacts">
      {contacts.phone_tel ? <a href={`tel:${contacts.phone_tel}`}><Icon name="phone" /><span>{contacts.phone_display || contacts.phone_tel}<small>{t('account.call')}</small></span></a> : null}
      {contacts.email ? <a href={`mailto:${contacts.email}`}><Icon name="mail" /><span>{contacts.email}<small>{t('account.mail')}</small></span></a> : null}
      {contacts.address ? (
        map ? (
          <a
            href={map}
            target="_blank"
            rel="noreferrer"
            onClick={(event) => {
              if (!insideTelegram()) return
              event.preventDefault()
              telegramApp()?.openLink(map)
            }}
          >
            <Icon name="pin" /><span>{contacts.address}<small>{t('account.map')}</small></span>
          </a>
        ) : <div><Icon name="pin" /><span>{contacts.address}</span></div>
      ) : null}
      {contacts.hours ? <div><Icon name="clock" /><span className="lines">{contacts.hours}<small>{t('account.hours')}</small></span></div> : null}
    </div>
  )
}
