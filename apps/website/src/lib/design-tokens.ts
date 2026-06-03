/** Design system tokens — spacing, motion, radii, shadows */
export const spacing = {
  xs: '0.25rem',
  sm: '0.5rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem',
  '2xl': '3rem',
  '3xl': '4rem',
  '4xl': '6rem',
} as const

export const radius = {
  sm: '0.375rem',
  md: '0.75rem',
  lg: '1rem',
  xl: '1.25rem',
  full: '9999px',
} as const

export const motion = {
  fast: 0.2,
  base: 0.4,
  slow: 0.8,
  cinematic: 1.2,
  ease: [0.16, 1, 0.3, 1] as const,
  easeOut: [0.22, 1, 0.36, 1] as const,
} as const

export const shadows = {
  card: '0 2px 12px -1px rgba(0, 0, 0, 0.06)',
  elevated: '0 12px 40px -12px rgba(0, 0, 0, 0.12)',
  glowDark: '0 8px 30px -8px rgba(0, 255, 102, 0.06)',
  glowLight: '0 8px 30px -8px rgba(122, 95, 53, 0.08)',
} as const
