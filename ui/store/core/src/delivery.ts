import type { DeliveryMethodId, DeliveryPayload, ShopDeliveryMethod } from './api/types'

export type DeliveryValue = {
  method: DeliveryMethodId | ''
  contactId: number | ''
  city: string
  cityRef: string
  point: string
  pointRef: string
}

export function emptyDelivery(methods: ShopDeliveryMethod[] = []): DeliveryValue {
  const method = methods[0]?.id ?? ''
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

export function deliveryComplete(methods: ShopDeliveryMethod[], value: DeliveryValue): boolean {
  if (methods.length === 0) return true
  const selected = methods.find((method) => method.id === value.method)
  if (!selected) return false
  if (value.method === 'pickup') {
    const contacts = selected.contacts ?? []
    return contacts.length === 0 || contacts.some((contact) => contact.id === value.contactId)
  }
  return value.city.trim() !== '' && value.point.trim() !== ''
}

export function deliveryPayload(methods: ShopDeliveryMethod[], value: DeliveryValue): DeliveryPayload {
  if (methods.length === 0 || !value.method) return {}
  if (value.method === 'pickup') {
    return {
      delivery_method: 'pickup',
      ...(value.contactId !== '' ? { store_contact_id: value.contactId } : {}),
    }
  }

  return {
    delivery_method: value.method,
    delivery_city: value.city.trim(),
    delivery_city_ref: value.cityRef || undefined,
    delivery_point: value.point.trim(),
    delivery_point_ref: value.pointRef || undefined,
  }
}

export function deliverySummary(method: string | null | undefined, city?: string | null, point?: string | null, address?: string | null): string {
  if (!method) return ''
  if (method === 'pickup') return address?.trim() || ''
  return [city, point].filter((part) => part && part.trim() !== '').join(' · ')
}
