const paths = {
  home: 'M4 10.5 12 4l8 6.5V20h-5.5v-6h-5v6H4z',
  grid: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z',
  bag: 'M5 8h14l1 12.5H4zM8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5',
  heart: 'M12 20 4.6 12.6a4.7 4.7 0 0 1 0-6.7 4.7 4.7 0 0 1 6.6 0l.8.8.8-.8a4.7 4.7 0 0 1 6.6 0 4.7 4.7 0 0 1 0 6.7z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c.8-3.6 3.8-5.5 7.5-5.5s6.700 1.900 7.500 5.500',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16.200 16.200 21 21',
  back: 'M15 4.500 7.500 12l7.500 7.500',
  chevron: 'm9 5 7 7-7 7',
  down: 'm5 9 7 7 7-7',
  close: 'M5.500 5.500l13 13M18.500 5.500l-13 13',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  check: 'm4.500 12.500 5 5 10-11',
  trash: 'M4 6.500h16M9 6.500V4h6v2.500M6 6.500 7 20.500h10l1-14M10 10.500v6M14 10.500v6',
  filter: 'M3 7h10M17 7h4M3 17h4M11 17h10M15 4.500v5M9 14.500v5',
  sort: 'M7 4v16M7 20l-3.500-3.500M7 20l3.500-3.500M17 20V4M17 4l-3.500 3.500M17 4l3.500 3.500',
  share: 'M12 15V3.500M12 3.500 8 7.500M12 3.500l4 4M5 12v8.500h14V12',
  compare: 'M4 20V9h5v11zM15 20V4h5v16zM2 20h20',
  bell: 'M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4',
  box: 'M4 7.500 12 3.500l8 4v9l-8 4-8-4zM4 7.500l8 4 8-4M12 11.500v9',
  phone: 'M5 4h4l1.500 5-2.500 1.500a12 12 0 0 0 5.500 5.500L15 13.500l5 1.500v4c0 .6-.4 1-1 1A15 15 0 0 1 4 5c0-.6.4-1 1-1z',
  mail: 'M3.500 5.500h17v13h-17zM3.500 6.500l8.500 7 8.500-7',
  pin: 'M12 21s7-6 7-11.500a7 7 0 0 0-14 0C5 15 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  clock: 'M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17zM12 7.500V12l3 2',
  repeat: 'M4 11V9.500a3 3 0 0 1 3-3h12M19 6.500 16 3.500M19 6.500l-3 3M20 13v1.500a3 3 0 0 1-3 3H5M5 17.500l3 3M5 17.500l3-3',
  open: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  cells2: 'M4 4h6.500v16H4zM13.500 4H20v16h-6.500z',
  cells3: 'M3.500 4h4v16h-4zM10 4h4v16h-4zM16.500 4h4v16h-4z',
} as const

export type IconName = keyof typeof paths

export function Icon({ name, filled = false, size = 24 }: { name: IconName; filled?: boolean; size?: number }) {
  return (
    <svg className={filled ? 'icon filled' : 'icon'} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
