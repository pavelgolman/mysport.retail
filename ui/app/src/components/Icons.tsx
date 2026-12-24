export function IconHome() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" /></svg>
  )
}

export function IconShop() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16l-1.2 11.2A2 2 0 0 1 16.81 21H7.19a2 2 0 0 1-1.99-1.8L4 8zm3-3h10l1 3H6l1-3z" /></svg>
  )
}

export function IconCart() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h14l-1.4 8.2A2 2 0 0 1 17.63 17H9.2a2 2 0 0 1-1.97-1.64L6 5H3" /><circle cx="10" cy="20" r="1.4" /><circle cx="17" cy="20" r="1.4" /></svg>
  )
}

export function IconHeart({ filled = false }: { filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={filled ? 'filled' : ''}>
      <path d="M12 20s-7-4.4-7-9.2A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.8C19 15.6 12 20 12 20z" />
    </svg>
  )
}

export function IconUser() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.2" /><path d="M5 19.2c1.4-3 4-4.5 7-4.5s5.6 1.5 7 4.5" /></svg>
  )
}

export function IconSearch() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></svg>
  )
}

export function IconBack() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
  )
}
