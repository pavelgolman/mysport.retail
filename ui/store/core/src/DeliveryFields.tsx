import { useEffect, useState } from 'react'
import { api } from './api/client'
import type { DeliveryMethodId, ShopDeliveryMethod } from './api/types'
import type { DeliveryValue } from './delivery'

type DirectoryItem = { id: string; name: string }

export type DeliveryLabels = {
  title: string
  method: string
  city: string
  point: string
  pickup: string
  empty: string
  methods: Record<DeliveryMethodId, string>
}

type Props = {
  methods: ShopDeliveryMethod[]
  value: DeliveryValue
  labels: DeliveryLabels
  onChange: (value: DeliveryValue) => void
}

function blankDelivery(method: DeliveryMethodId | '', methods: ShopDeliveryMethod[]): DeliveryValue {
  const contacts = methods.find((item) => item.id === method)?.contacts ?? []

  return {
    method,
    contactId: method === 'pickup' && contacts.length === 1 ? contacts[0].id : '',
    city: '',
    cityRef: '',
    point: '',
    pointRef: '',
  }
}

export function DeliveryFields({ methods, value, labels, onChange }: Props) {
  const selected = methods.find((method) => method.id === value.method) ?? null
  const contacts = selected?.contacts ?? []
  const selectedContact = contacts.find((contact) => contact.id === value.contactId) ?? null
  const [cities, setCities] = useState<DirectoryItem[]>([])
  const [points, setPoints] = useState<DirectoryItem[]>([])

  useEffect(() => {
    if (value.method !== 'pickup' || value.contactId !== '' || contacts.length !== 1) return
    onChange({ ...value, contactId: contacts[0].id })
  }, [contacts, onChange, value])

  useEffect(() => {
    if (!selected?.lookup || value.method === 'pickup' || value.city.trim().length < 2) {
      setCities([])
      return
    }

    const timer = window.setTimeout(() => {
      void api<{ data: DirectoryItem[] }>(`/api/shop/delivery/${value.method}/cities?q=${encodeURIComponent(value.city.trim())}`, { auth: false })
        .then((payload) => setCities(payload.data))
        .catch(() => setCities([]))
    }, 250)

    return () => window.clearTimeout(timer)
  }, [selected?.lookup, value.city, value.method])

  useEffect(() => {
    if (!selected?.lookup || !value.cityRef || value.method === 'pickup') {
      setPoints([])
      return
    }

    const timer = window.setTimeout(() => {
      const query = value.point.trim() ? `&q=${encodeURIComponent(value.point.trim())}` : ''
      void api<{ data: DirectoryItem[] }>(`/api/shop/delivery/${value.method}/points?city_ref=${encodeURIComponent(value.cityRef)}${query}`, { auth: false })
        .then((payload) => setPoints(payload.data))
        .catch(() => setPoints([]))
    }, 200)

    return () => window.clearTimeout(timer)
  }, [selected?.lookup, value.cityRef, value.method, value.point])

  if (methods.length === 0) return null

  return (
    <div className="delivery-fields">
      <p className="delivery-title">{labels.title}</p>
      <div className="delivery-methods" role="radiogroup" aria-label={labels.method}>
        {methods.map((method) => (
          <label key={method.id} className={value.method === method.id ? 'delivery-method is-active' : 'delivery-method'}>
            <input
              type="radio"
              name="delivery_method"
              checked={value.method === method.id}
              onChange={() => onChange(blankDelivery(method.id, methods))}
            />
            <span>{labels.methods[method.id]}</span>
          </label>
        ))}
      </div>

      {value.method === 'pickup' ? (
        contacts.length > 0 ? (
          <div className="delivery-methods" role="radiogroup" aria-label={labels.pickup}>
            {contacts.map((contact) => (
              <label key={contact.id} className={value.contactId === contact.id ? 'delivery-method is-active' : 'delivery-method'}>
                <input
                  type="radio"
                  name="store_contact_id"
                  checked={value.contactId === contact.id}
                  onChange={() => onChange({ ...value, contactId: contact.id })}
                />
                <span>
                  {contact.address || labels.pickup}
                  {contact.hours ? ` · ${contact.hours}` : ''}
                </span>
              </label>
            ))}
          </div>
        ) : (
          <p className="delivery-pickup">{selectedContact?.address || selected?.address || labels.pickup}</p>
        )
      ) : value.method ? (
        <>
          <label className="delivery-field">
            {labels.city}
            <input
              value={value.city}
              autoComplete="address-level2"
              onChange={(event) => onChange({ ...value, city: event.target.value, cityRef: '', point: '', pointRef: '' })}
            />
          </label>
          {cities.length > 0 ? (
            <ul className="delivery-suggest">
              {cities.map((city) => (
                <li key={city.id}>
                  <button type="button" onClick={() => onChange({ ...value, city: city.name, cityRef: city.id, point: '', pointRef: '' })}>
                    {city.name}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <label className="delivery-field">
            {labels.point}
            <input
              value={value.point}
              autoComplete="off"
              onChange={(event) => onChange({ ...value, point: event.target.value, pointRef: '' })}
            />
          </label>
          {points.length > 0 ? (
            <ul className="delivery-suggest">
              {points.map((point) => (
                <li key={point.id}>
                  <button type="button" onClick={() => onChange({ ...value, point: point.name, pointRef: point.id })}>
                    {point.name}
                  </button>
                </li>
              ))}
            </ul>
          ) : selected?.lookup && value.cityRef && points.length === 0 ? (
            <p className="delivery-empty">{labels.empty}</p>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
