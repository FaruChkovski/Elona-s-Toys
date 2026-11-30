import type { ThemeTokenKey } from './tokens'

export type ThemeMode = 'light' | 'dark'
export type ThemeExtends = 'light' | 'dark'

export interface ThemeAssets {
  logo?: string
  heroBackground?: string
  favicon?: string
}

export interface ThemeDecorations {
  starfieldOpacity?: number
  bodyGlow?: boolean
  snow?: boolean
  confetti?: boolean
}

export interface ThemeDefinition {
  id: string
  label: string
  mode: ThemeMode
  extends?: ThemeExtends
  tokens: Partial<Record<ThemeTokenKey, string>>
  decorations?: ThemeDecorations
  assets?: ThemeAssets
}

export type { ThemeTokenKey }
