import type { ThemeDefinition } from './types'

export const DEFAULT_THEME_ID = 'dark'

export const defaultTheme: ThemeDefinition = {
  id: 'dark',
  label: 'Dark (Cosmic)',
  mode: 'dark',
  extends: 'dark',
  tokens: {},
  decorations: {
    starfieldOpacity: 0.55,
    bodyGlow: true,
    snow: false,
    confetti: false,
  },
  assets: {},
}

export default defaultTheme
