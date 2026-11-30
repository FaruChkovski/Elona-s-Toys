'use client'

import { useTheme } from '@/components/ui/theme-provider'

export function ThemeDecorations() {
  const { activeTheme } = useTheme()
  if (!activeTheme?.decorations?.snow) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      data-theme-decorations="snow"
    >
      {Array.from({ length: 40 }).map((_, i) => {
        const size = 2 + (i % 3)
        return (
          <span
            key={i}
            className="absolute block rounded-full bg-white/80"
            style={{
              left: `${(i * 37) % 100}%`,
              top: 0,
              width: `${size}px`,
              height: `${size}px`,
              opacity: 0.8,
              ['--snow-drift' as string]: `${((i % 5) - 2) * 20}px`,
              animation: `snowfall ${8 + (i % 7)}s linear ${-(i % 10)}s infinite`,
            }}
          />
        )
      })}
    </div>
  )
}
