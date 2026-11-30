import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

/**
 * Generic "under maintenance" screen shown when a render error occurs.
 * Pure presentational component so it can be used by both `error.tsx`
 * (inside the root layout) and `global-error.tsx` (which replaces the layout).
 */
export function MaintenanceScreen({
  onReset,
  showReset = true,
}: {
  onReset?: () => void
  showReset?: boolean
}) {
  return (
    <main
      className="flex min-h-screen flex-1 items-center justify-center px-4 py-16"
      style={{ backgroundColor: 'var(--bg-page, #0b1a12)', color: 'var(--ink, #f5f5f5)' }}
    >
      <Card className="w-full max-w-lg p-8 text-center sm:p-12">
        <div className="mb-6 flex justify-center">
          <Image
            src="/images/logo.png"
            alt="Elona's Toys"
            width={96}
            height={96}
            className="h-20 w-20 rounded-full object-cover ring-2 ring-[var(--purple-primary)]/30"
          />
        </div>

        <span className="mb-4 block text-5xl" aria-hidden="true">
          🛠️
        </span>

        <h1 className="mb-3 font-fredoka text-2xl font-bold text-[var(--purple-soft)] sm:text-3xl">
          We&apos;ll be right back
        </h1>
        <p className="mx-auto mb-8 max-w-sm text-[var(--ink-muted)]">
          Elona&apos;s Toys is temporarily under maintenance. Something went
          wrong on our end — please try again in a moment.
        </p>

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          {showReset && onReset && (
            <Button variant="default" size="lg" onClick={onReset} className="w-full sm:w-auto">
              Try Again
            </Button>
          )}
          <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
            <Link href="/">Back to Home</Link>
          </Button>
        </div>

        <p className="mt-8 text-sm text-[var(--ink-muted)]">
          Need help? Call{' '}
          <a href="tel:+96178702712" className="font-semibold text-[var(--purple-soft)] hover:underline">
            +961 78 702 712
          </a>
        </p>
      </Card>
    </main>
  )
}