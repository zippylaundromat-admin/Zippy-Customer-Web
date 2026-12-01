import type { CSSProperties } from 'react'
const paths = {
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2a8 8 0 0 1 16 0v2',
  bell: 'M18 8a6 6 0 0 0-12 0v6l-2 3h16l-2-3z M10 21h4',
  truck:
    'M1 4h13v12H1z M14 8h4l4 4v4h-8 M4 16a2 2 0 1 0 4 0 M16 16a2 2 0 1 0 4 0',
  sparkle: 'm12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z',
  check: 'm5 12 4 4L19 6',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 6v6l4 2',
  shirt: 'm8 3-6 4 3 5 3-2v11h8V10l3 2 3-5-6-4c0 4-8 4-8 0z',
  bag: 'M4 7h16l-1 14H5z M8 8V6a4 4 0 0 1 8 0v2',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'm6 6 12 12M6 18 18 6',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  chevron: 'm8 4 8 8-8 8',
  leaf: 'M20 3C8 1 2 9 6 16s17 4 14-13z M4 21 16 9',
} as const
export type IconName = keyof typeof paths
export function Icon({
  name,
  size = 22,
  className,
  style,
}: {
  name: IconName
  size?: number
  className?: string
  style?: CSSProperties
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <path d={paths[name]} />
    </svg>
  )
}
