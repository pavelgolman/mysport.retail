import type { ShopProduct } from '@mysport/store-core'
import type { Order, OrderStatus } from '../types'
import { createStored } from './storage'

export type Update = { id: string; at: string; read: boolean } & (
  | { type: 'order'; orderId: number; status: OrderStatus }
  | { type: 'price' | 'restock'; productId: number; name: string; image: string | null; price: string | null }
)

type State = {
  orders: Record<string, OrderStatus>
  wishes: Record<string, { price: number | null; inStock: boolean }>
  feed: Update[]
}

const store = createStored<State>('updates', { orders: {}, wishes: {}, feed: [] })

export const useUpdates = () => store.use().feed

function push(state: State, fresh: Update[]) {
  store.set({ ...state, feed: [...fresh, ...state.feed].slice(0, 30) })
}

/** Compares fresh data with what the buyer saw last time. The first sight is only a baseline. */
export function syncOrders(orders: Order[]) {
  const state = store.get()
  const fresh: Update[] = []
  const known = { ...state.orders }
  for (const order of orders) {
    const before = known[order.id]
    if (before && before !== order.status) {
      fresh.push({ id: `order-${order.id}-${order.status}`, type: 'order', orderId: order.id, status: order.status, at: order.updated_at, read: false })
    }
    known[order.id] = order.status
  }
  push({ ...state, orders: known }, fresh)
}

export function syncWishes(products: ShopProduct[]) {
  const state = store.get()
  const fresh: Update[] = []
  const wishes: State['wishes'] = {}
  const at = new Date().toISOString()
  for (const product of products) {
    const price = product.price === null ? null : Number(product.price)
    const before = state.wishes[product.id]
    const base = { productId: product.id, name: product.name, image: product.main_image?.url ?? product.photos[0]?.url ?? null, price: product.price, at, read: false }
    if (before && !before.inStock && product.in_stock) {
      fresh.push({ ...base, id: `restock-${product.id}-${at}`, type: 'restock' })
    } else if (before && product.in_stock && before.price !== null && price !== null && price < before.price) {
      fresh.push({ ...base, id: `price-${product.id}-${at}`, type: 'price' })
    }
    wishes[product.id] = { price, inStock: product.in_stock }
  }
  push({ ...state, wishes }, fresh)
}

export function markUpdatesRead() {
  const state = store.get()
  if (state.feed.some((item) => !item.read)) {
    store.set({ ...state, feed: state.feed.map((item) => ({ ...item, read: true })) })
  }
}
