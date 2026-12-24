const paths = {
  home: 'M4 11.2 12 4.5l8 6.7V20h-5.4v-5.6H9.4V20H4z',
  products: 'M4.5 7.5 12 3.8l7.5 3.7v9L12 20.2 4.5 16.5zM4.5 7.5 12 11.2l7.5-3.7M12 11.2v9',
  orders: 'M7 4.5h10A1.5 1.5 0 0 1 18.5 6v13.2L16 17.6l-2.5 1.6L11 17.6 8.5 19.2 6 17.6V6A1.5 1.5 0 0 1 7.5 4.5zM9 9h6M9 12.5h6',
  customers: 'M9 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 11zM3.8 19.2c.6-3 2.8-4.6 5.2-4.6s4.6 1.6 5.2 4.6M16.2 10.4a2.6 2.6 0 1 0 0-5.1M15.4 14.8c2 .3 3.7 1.7 4.3 4.4',
  account: 'M12 12a3.6 3.6 0 1 0 0-7.2A3.6 3.6 0 0 0 12 12zM5.2 19.6c.8-3.3 3.5-5 6.8-5s6 1.7 6.8 5',
} as const

export type IconName = keyof typeof paths

export function Icon({ name }: { name: IconName }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
