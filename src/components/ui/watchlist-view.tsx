'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Heart, Sparkles, Trash2 } from 'lucide-react'
import { SpringCard } from '@/components/motion-presets/SpringCard'
import { StaggerContainer } from '@/components/motion-presets/StaggerContainer'
import { AddToCartButton } from '@/components/ui/add-to-cart-button'
import { imagePath } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useWatchlist } from '@/components/ui/watchlist-provider'

/**
 * Shared watchlist UI. Reads the same context as the catalog cards, so the
 * home section and /watchlist page always show the same saved items.
 */
export function WatchlistView({ className = 'px-4 py-20' }: { className?: string }) {
  const { items, remove, clear } = useWatchlist()

  return (
    <section className={className}>
      <div className="w-full">
        <div className="mb-8 text-center">
          <h2 className="mb-3 font-fredoka text-3xl font-bold text-[var(--purple-soft)] md:text-4xl">
            Your Watchlist
          </h2>
          <p className="w-full text-[var(--ink-muted)]">
            Save toys you love and get notified when they&apos;re on offer.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="mx-auto flex w-full flex-col items-center rounded-3xl border border-[var(--border)] bg-[var(--surface)]/70 p-8 py-16 text-center backdrop-blur-sm">
            <div className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-[var(--bg-tint)]/70 ring-1 ring-[var(--purple-primary)]/25">
              <Heart
                className="h-12 w-12 fill-[var(--berry-accent)] text-[var(--berry-accent)] drop-shadow-[0_0_18px_var(--glow-berry)]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <Sparkles className="absolute -left-1 -top-1 h-6 w-6 text-[var(--gold)]" aria-hidden="true" />
            </div>
            <h3 className="mb-2 font-fredoka text-2xl font-bold text-[var(--purple-soft)]">
              Your watchlist is empty
            </h3>
            <p className="mb-8 text-sm text-[var(--ink-muted)]">
              Browse the catalog and tap the heart to save toys.
            </p>
            <Button asChild variant="default" size="lg">
              <Link href="/catalog">Browse Catalog</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[var(--ink-muted)]">
                <span className="font-semibold text-[var(--ink)]">{items.length}</span>{' '}
                saved {items.length === 1 ? 'toy' : 'toys'}
              </p>
              <Button variant="ghost" size="sm" onClick={clear}>
                Clear All
              </Button>
            </div>

            <StaggerContainer className="flex flex-col gap-4">
              {items.map((item) => (
                <SpringCard key={item.id} whileTap={{ scale: 0.98 }}>
                  <Card className="flex flex-row items-stretch gap-4 overflow-hidden border-[var(--border)] bg-[var(--surface-card)] p-3 transition-all hover:border-[var(--purple-primary)]/60 hover:shadow-[0_0_28px_var(--glow-purple)] motion-reduce:transition-none">
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-page)] sm:h-32 sm:w-32">
                      {item.image ? (
                        <Image
                          src={imagePath(item.image)}
                          alt={item.name}
                          fill
                          className="object-cover"
                          sizes="96px"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-4xl" aria-hidden="true">
                          🧸
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="line-clamp-1 font-fredoka text-lg font-bold text-[var(--ink)]">
                          {item.name}
                        </h3>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => remove(item.id)}
                          aria-label={`Remove ${item.name} from watchlist`}
                          className="h-8 w-8 shrink-0 rounded-full border border-[var(--border)] bg-[var(--header-bg)] backdrop-blur-md"
                        >
                          <Trash2 className="h-4 w-4 text-[var(--berry-accent)]" />
                        </Button>
                      </div>
                      {item.ageBracket && (
                        <Badge variant="secondary" className="mb-2 w-fit">
                          {item.ageBracket}
                        </Badge>
                      )}
                      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-2">
                        <p className="font-fredoka text-xl font-bold text-[var(--gold)]">
                          $ {item.price}
                        </p>
                        <AddToCartButton
                          id={item.id}
                          name={item.name}
                          price={item.price}
                          image={item.image}
                          variant="gold"
                          size="default"
                        />
                      </div>
                    </div>
                  </Card>
                </SpringCard>
              ))}
            </StaggerContainer>
          </>
        )}
      </div>
    </section>
  )
}
