export const ACCESS_TOKEN_KEY = 'retailMerchant.accessToken'
export const STORE_ID_KEY = 'retailMerchant.storeId'

export function getToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

export function setToken(token: string | null) {
  if (token) {
    localStorage.setItem(ACCESS_TOKEN_KEY, token)
  } else {
    localStorage.removeItem(ACCESS_TOKEN_KEY)
  }
}

export function getStoredStoreId(): number | null {
  const raw = localStorage.getItem(STORE_ID_KEY)
  if (!raw) return null
  const id = Number(raw)
  return Number.isFinite(id) && id > 0 ? id : null
}

export function setStoredStoreId(id: number | null) {
  if (id) {
    localStorage.setItem(STORE_ID_KEY, String(id))
  } else {
    localStorage.removeItem(STORE_ID_KEY)
  }
}
