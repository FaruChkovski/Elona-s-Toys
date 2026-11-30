import { describe, expect, it } from 'vitest'
import { BASE_TOKENS } from './tokens'
import { DEFAULT_THEME_ID, THEMES, getTheme, resolveTheme } from './registry'

describe('theme registry', () => {
  it('exposes the default theme', () => {
    expect(getTheme(DEFAULT_THEME_ID)).toBeDefined()
    expect(getTheme(DEFAULT_THEME_ID)?.mode).toBe('dark')
  })

  it('returns undefined for unknown themes', () => {
    expect(getTheme('does-not-exist')).toBeUndefined()
  })

  it('merges base tokens with theme overrides', () => {
    const christmas = getTheme('christmas')!
    const resolved = resolveTheme(christmas)
    expect(resolved.tokens['--bg-page']).toBe(christmas.tokens['--bg-page'])
    expect(resolved.tokens['--purple-primary']).toBe(christmas.tokens['--purple-primary'])
    expect(resolved.tokens['--ink']).toBe(BASE_TOKENS.dark['--ink'])
  })

  it('resolves a theme by id', () => {
    const resolved = resolveTheme('light')
    expect(resolved.id).toBe('light')
    expect(resolved.mode).toBe('light')
    expect(resolved.tokens['--bg-page']).toBe(BASE_TOKENS.light['--bg-page'])
  })

  it('registers every theme', () => {
    expect(Object.keys(THEMES)).toEqual(expect.arrayContaining(['dark', 'light', 'christmas']))
  })
})