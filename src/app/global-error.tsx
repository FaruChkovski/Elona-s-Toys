'use client'

import { useEffect } from 'react'
import { MaintenanceScreen } from '@/components/ui/maintenance-screen'

/**
 * Global error boundary. Catches errors in the root layout itself and must
 * render its own <html>/<body>. Uses inline colors so it works even if the
 * theme tokens fail to load.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: '100vh', backgroundColor: '#0b1a12' }}>
        <MaintenanceScreen onReset={reset} />
      </body>
    </html>
  )
}