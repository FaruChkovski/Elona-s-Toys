'use client'

import * as React from 'react'
import { useEffect, useState, useCallback, createContext, useContext } from 'react'

type Theme = 'light' | 'dark' | 'system'

const ThemeContext = createContext<{
  theme: Theme
  setTheme: (theme: Theme) => void
  resolvedTheme: 'light' | 'dark'
  systemTheme: 'light' | 'dark'
} | undefined>(undefined)

export function ThemeProvider({
  children,
  ...props
}: React.PropsWithChildren<{
  attribute?: string
  storageKey?: string
  defaultTheme?: Theme
  enableSystem?: boolean
  disableTransitionOnChange?: boolean
}>) {
  const { attribute = 'data-theme', storageKey = 'elonas-toys-theme', defaultTheme = 'dark', enableSystem = false } = props

  const [theme, setThemeState] = useState<Theme>(defaultTheme)
  const [mounted, setMounted] = useState(false)
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('dark')

  const systemTheme = enableSystem
    ? (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
    : 'dark'

  // Resolve stored theme after mount so hydration doesn't mismatch.
  useEffect(() => {
    setMounted(true)
    const stored = typeof window !== 'undefined' ? localStorage.getItem(storageKey) : null
    const initial: Theme = stored === 'light' || stored === 'dark' ? (stored as Theme) : defaultTheme
    setThemeState(initial)
    setResolvedTheme(initial === 'system' ? systemTheme : initial)
  }, [storageKey, defaultTheme, systemTheme])

  // Listen for system theme changes.
  useEffect(() => {
    if (!enableSystem || typeof window === 'undefined') return
    const media = window.matchMedia('(prefers-color-scheme: light)')
    const handler = () => {
      if (theme === 'system') setResolvedTheme(media.matches ? 'light' : 'dark')
    }
    media.addEventListener('change', handler)
    return () => media.removeEventListener('change', handler)
  }, [enableSystem, theme])

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next)
    if (typeof window !== 'undefined') {
      localStorage.setItem(storageKey, next)
      const resolved = next === 'system' ? systemTheme : next
      setResolvedTheme(resolved)
      const el = document.documentElement
      el.setAttribute(attribute, resolved)
      el.classList.toggle('dark', resolved === 'dark')
    }
  }, [storageKey, attribute, systemTheme])

  // Apply theme class to document on mount / change.
  useEffect(() => {
    if (!mounted) return
    const resolved = theme === 'system' ? systemTheme : theme
    const el = document.documentElement
    el.setAttribute(attribute, resolved)
    el.classList.toggle('dark', resolved === 'dark')
    setResolvedTheme(resolved)
  }, [theme, mounted, attribute, systemTheme])

  if (!mounted) {
    return (
      <ThemeContext.Provider value={{ theme: defaultTheme, setTheme: () => {}, resolvedTheme: 'dark', systemTheme }}>
        {children}
      </ThemeContext.Provider>
    )
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme, systemTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    // Fallback for any consumer used outside the provider.
    return { theme: 'dark', setTheme: () => {}, resolvedTheme: 'dark', systemTheme: 'dark' }
  }
  return ctx
}
