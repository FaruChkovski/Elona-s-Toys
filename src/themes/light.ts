import type { ThemeDefinition } from './types'

export const lightTheme: ThemeDefinition = {
  id: 'light',
  label: 'Light (Pastel)',
  mode: 'light',
  extends: 'light',
  tokens: {},
  decorations: {
    starfieldOpacity: 0.18,
    bodyGlow: true,
    snow: false,
    confetti: false,
  },
  assets: {},
}

export default lightTheme
