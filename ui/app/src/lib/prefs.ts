import { createStored } from './storage'

export type Prefs = {
  theme: 'auto' | 'light' | 'dark'
  density: 2 | 3
  haptics: boolean
}

const store = createStored<Prefs>('prefs', { theme: 'light', density: 2, haptics: true })

export const getPrefs = store.get
export const usePrefs = store.use
export const subscribePrefs = store.subscribe
export function setPrefs(patch: Partial<Prefs>) {
  store.set({ ...store.get(), ...patch })
}
