'use client'

import { useEffect } from 'react'
import { MaintenanceScreen } from '@/components/ui/maintenance-screen'

/**
 * Route-level error boundary. Catches render errors in any page under the
 * root layout and shows a generic "under maintenance" message with a retry.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Surface the error for debugging without leaking details to the user.
    console.error(error)
  }, [error])

  return <MaintenanceScreen onReset={reset} />
}