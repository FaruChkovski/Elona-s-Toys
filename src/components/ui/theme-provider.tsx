'use client'

import * as React from 'react'
import { useEffect, useState, useCallback, createContext, useContext } from 'react'
import { getTheme, resolveTheme, DEFAULT_THEME_ID } from '@/themes/registry'
import type { ThemeDefinition } from '@/themes/types'

type UserTheme = 'light' | 'dark' | 'system'

export type ActiveTheme = ThemeDefinition & { tokens: Record<string, string> }

interface ThemeContextValue {
  theme: UserTheme
  setTheme: (theme: UserTheme) => void
  resolvedTheme: string
  resolvedMode: 'light' | 'dark'
  systemTheme: 'light' | 'dark'
  activeTheme: ActiveTheme
  forcedTheme?: string
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

function safeGetTheme(id: string | undefined): ThemeDefinition {
  if (id) {
    const found = getTheme(id)
    if (found) return found
  }
  return getTheme(DEFAULT_THEME_ID)!
}

export function ThemeProvider({
  children,
  forcedTheme: forcedThemeProp,
  attribute = 'data-theme',
  storageKey = 'elonas-toys-theme',
  defaultTheme = 'dark',
  enableSystem = false,
  disableTransitionOnChange = false,
}: React.PropsWithChildren<{
  forcedTheme?: string
  attribute?: string
  storageKey?: string
  defaultTheme?: UserTheme
  enableSystem?: boolean
  disableTransitionOnChange?: boolean
}>) {
  const [theme, setThemeState] = useState<UserTheme>(defaultTheme as UserTheme)
  const [mounted, setMounted] = useState(false)
  const [systemTheme, setSystemTheme] = useState<'light' | 'dark'>('dark')

  // Resolve forced theme.
  const forcedTheme = forcedThemeProp && getTheme(forcedThemeProp) ? forcedThemeProp : undefined

  // System theme tracking.
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!enableSystem) return
    const media = window.matchMedia('(prefers-color-scheme: light)')
    const update = () => setSystemTheme(media.matches ? 'light' : 'dark')
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [enableSystem])

  // Resolve stored theme after mount (only relevant when not forced).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
    if (forcedTheme) return
    const stored = typeof window !== 'undefined' ? localStorage.getItem(storageKey) : null
    const initial: UserTheme =
      stored === 'light' || stored === 'dark' || stored === 'system'
        ? (stored as UserTheme)
        : (defaultTheme as UserTheme)
    setThemeState(initial)
  }, [storageKey, defaultTheme, forcedTheme])

  const resolvedActiveId = React.useMemo(() => {
    if (forcedTheme) return forcedTheme
    if (theme === 'system') return systemTheme
    return theme
  }, [forcedTheme, theme, systemTheme])

  const activeThemeDef = React.useMemo(() => safeGetTheme(resolvedActiveId), [resolvedActiveId])
  const resolvedActive = React.useMemo(() => resolveTheme(activeThemeDef), [activeThemeDef])

  const activeTheme = resolvedActive as ActiveTheme
  const resolvedMode = activeTheme.mode
  const resolvedThemeId = activeTheme.id

  const applyTheme = useCallback(
    (nextActive: ActiveTheme) => {
      if (typeof window === 'undefined') return
      const el = document.documentElement
      el.setAttribute(attribute, nextActive.mode)
      el.setAttribute('data-theme-id', nextActive.id)
      el.classList.toggle('dark', nextActive.mode === 'dark')

      // Apply tokens inline.
      Object.entries(nextActive.tokens).forEach(([key, value]) => {
        el.style.setProperty(key, value)
      })

      // Decoration vars.
      const starfieldOpacity =
        nextActive.decorations?.starfieldOpacity ?? (nextActive.mode === 'dark' ? 0.55 : 0.18)
      el.style.setProperty('--starfield-opacity', String(starfieldOpacity))
      el.dataset.bodyGlow = nextActive.decorations?.bodyGlow === false ? 'false' : 'true'

      // Favicon.
      if (nextActive.assets?.favicon) {
        let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']")
        if (!link) {
          link = document.createElement('link')
          link.rel = 'icon'
          document.head.appendChild(link)
        }
        link.href = nextActive.assets.favicon
      }

      if (disableTransitionOnChange) {
        // noop hint
      }
    },
    [attribute, disableTransitionOnChange],
  )

  // Apply on mount/change.
  useEffect(() => {
    if (!mounted && !forcedTheme) {
      // still apply forced theme if present
      if (!forcedTheme) return
    }
    applyTheme(activeTheme)
  }, [mounted, activeTheme, forcedTheme, applyTheme])

  const setTheme = useCallback(
    (next: UserTheme) => {
      setThemeState(next)
      if (typeof window !== 'undefined' && !forcedTheme) {
        localStorage.setItem(storageKey, next)
      }
    },
    [storageKey, forcedTheme],
  )

  const value: ThemeContextValue = {
    theme,
    setTheme,
    resolvedTheme: resolvedThemeId,
    resolvedMode,
    systemTheme,
    activeTheme,
    forcedTheme,
  }

  // Pre-mount fallback provider value.
  if (!mounted && !forcedTheme) {
    const fallbackActive = resolveTheme(safeGetTheme(defaultTheme === 'light' ? 'light' : DEFAULT_THEME_ID)) as ActiveTheme
    return (
      <ThemeContext.Provider
        value={{
          theme: defaultTheme as UserTheme,
          setTheme: () => {},
          resolvedTheme: fallbackActive.id,
          resolvedMode: fallbackActive.mode,
          systemTheme: 'dark',
          activeTheme: fallbackActive,
          forcedTheme: undefined,
        }}
      >
        {children}
      </ThemeContext.Provider>
    )
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    const fallbackDef = getTheme(DEFAULT_THEME_ID)!
    const fallbackActive = resolveTheme(fallbackDef) as ActiveTheme
    return {
      theme: 'dark' as UserTheme,
      setTheme: () => {},
      resolvedTheme: fallbackActive.id,
      resolvedMode: fallbackActive.mode,
      systemTheme: 'dark' as const,
      activeTheme: fallbackActive,
      forcedTheme: undefined,
    }
  }
  return ctx
}
