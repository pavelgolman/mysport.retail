import { useEffect, useRef, useSyncExternalStore } from 'react'

const stack: { close: () => void }[] = []
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

/** Open sheets take the system back action before the router does. */
export function useBackHandler(active: boolean, close: () => void) {
  const latest = useRef(close)
  useEffect(() => {
    latest.current = close
  })
  useEffect(() => {
    if (!active) return
    const entry = { close: () => latest.current() }
    stack.push(entry)
    notify()
    return () => {
      stack.splice(stack.indexOf(entry), 1)
      notify()
    }
  }, [active])
}

export function closeTop() {
  const top = stack.at(-1)
  top?.close()
  return Boolean(top)
}

export function useHasOverlay() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    () => stack.length > 0,
  )
}
