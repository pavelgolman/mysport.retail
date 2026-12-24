import { useSyncExternalStore } from 'react'
import { telegramBotFromLocation } from '../bot'

/**
 * Small persisted store. Keys are scoped by bot, because every shop shares the same origin.
 */
export function createStored<T extends object>(name: string, initial: T) {
  const key = `retail:${telegramBotFromLocation() ?? 'shop'}:${name}`
  const listeners = new Set<() => void>()
  let value = initial

  try {
    const saved = localStorage.getItem(key)
    if (saved) {
      const parsed = JSON.parse(saved)
      value = Array.isArray(initial) ? parsed : { ...initial, ...parsed }
    }
  } catch {
    // Storage can be blocked or corrupted: the defaults are enough to work.
  }

  const get = () => value
  const set = (next: T) => {
    value = next
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // Keep the in-memory value.
    }
    listeners.forEach((listener) => listener())
  }
  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }
  const use = () => useSyncExternalStore(subscribe, get)

  return { get, set, use, subscribe }
}
