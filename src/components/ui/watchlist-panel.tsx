'use client'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'
import { WatchlistView } from '@/components/ui/watchlist-view'

/**
 * Watchlist as a slide-over panel, opened from the account dropdown in the
 * header. Reads the same shared watchlist context as the catalog cards.
 */
export function WatchlistPanel({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="bg-[var(--header-bg)] backdrop-blur-xl">
        <SheetTitle className="font-fredoka text-2xl text-[var(--purple-soft)]">
          My Watchlist
        </SheetTitle>
        <SheetDescription>
          Toys you&apos;ve saved to check back on later.
        </SheetDescription>
        <WatchlistView className="px-0 py-2" />
      </SheetContent>
    </Sheet>
  )
}