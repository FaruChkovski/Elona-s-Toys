import { BASE_TOKENS } from './tokens'
import type { ThemeTokenKey } from './tokens'
import type { ThemeDefinition } from './types'
import defaultTheme from './default'
import lightTheme from './light'
import christmasTheme from './christmas'

export const DEFAULT_THEME_ID = 'dark'

export const THEMES: Record<string, ThemeDefinition> = {
  [defaultTheme.id]: defaultTheme,
  [lightTheme.id]: lightTheme,
  [christmasTheme.id]: christmasTheme,
}

export const THEME_LIST = Object.values(THEMES)

export function getTheme(id: string): ThemeDefinition | undefined {
  return THEMES[id]
}

export interface ResolvedTheme extends ThemeDefinition {
  tokens: Record<ThemeTokenKey, string>
}

export function resolveTheme(theme: ThemeDefinition | string): ResolvedTheme {
  const def =
    typeof theme === 'string'
      ? (getTheme(theme) ?? THEMES[DEFAULT_THEME_ID])
      : theme
  const baseKey = (def.extends ?? def.mode) === 'light' ? 'light' : 'dark'
  const base = BASE_TOKENS[baseKey] as Record<ThemeTokenKey, string>
  const merged = { ...base, ...def.tokens } as Record<ThemeTokenKey, string>
  return { ...def, tokens: merged }
}
