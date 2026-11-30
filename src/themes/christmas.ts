import type { ThemeDefinition } from './types'

export const christmasTheme: ThemeDefinition = {
  id: 'christmas',
  label: 'Christmas',
  mode: 'dark',
  extends: 'dark',
  tokens: {
    '--bg-page': '#0b1a12',
    '--bg-subtle': '#10231a',
    '--bg-tint': '#163326',
    '--surface': '#132a1f',
    '--surface-elevated': '#1a3a2a',
    '--surface-card': '#132a1f',
    '--surface-chip': '#10231a',
    '--surface-chip-hover': '#163326',
    '--purple-primary': '#c41e3a',
    '--purple-dark': '#9f1239',
    '--purple-soft': '#f87171',
    '--berry-accent': '#16a34a',
    '--gold': '#facc15',
    '--glow-purple': 'rgb(196 30 58 / 0.4)',
    '--glow-berry': 'rgb(22 163 74 / 0.45)',
    '--shadow-purple': '0 10px 15px -3px rgb(196 30 58 / 0.25), 0 4px 6px -4px rgb(196 30 58 / 0.25)',
    '--shadow-berry': '0 10px 15px -3px rgb(22 163 74 / 0.25), 0 4px 6px -4px rgb(22 163 74 / 0.25)',
  },
  decorations: {
    starfieldOpacity: 0.35,
    bodyGlow: true,
    snow: true,
    confetti: false,
  },
  assets: {
    heroBackground: '/images/christmas-bg.png',
    favicon: '/icons/christmas-favicon.svg',
  },
}

export default christmasTheme
