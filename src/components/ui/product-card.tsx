'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Eye, Heart, Sparkles } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { AddToCartButton } from '@/components/ui/add-to-cart-button'
import { useWatchlist } from '@/components/ui/watchlist-provider'
import { cn, imagePath } from '@/lib/utils'

export interface ProductCardProduct {
  id: string
  name: string
  nameAr?: string | null
  price: number
  ageBracket: string
  category: string
  stock: string
  images: string[]
  description: string
  descriptionAr?: string | null
  details?: string | null
  isSpecial: boolean
}

interface ProductCardProps {
  product: ProductCardProduct
  discount?: number
  variant?: 'home' | 'catalog'
}

const CART_BUTTON_CLASS =
  'w-full bg-[var(--gold)] font-semibold text-[var(--gold-foreground)] hover:bg-[var(--gold-dark)]'

const watchlistButtonClass =
  'w-full border border-[var(--purple-primary)]/30 bg-[var(--surface-chip)] text-[var(--ink)] hover:bg-[var(--surface-chip-hover)]'

const STYLES = {
  home: {
    image: 'h-40 w-full rounded-lg object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none',
    price: 'mt-2 font-fredoka text-xl font-bold text-[var(--purple-primary)]',
    watchlist: watchlistButtonClass,
    details: 'w-full border border-[var(--border)] text-[var(--ink-muted)] hover:bg-[var(--surface-chip)] hover:text-[var(--ink)]',
  },
  catalog: {
    image: 'h-36 w-full object-contain transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none',
    price: 'mt-2 text-lg font-bold text-[var(--purple-primary)]',
    watchlist: watchlistButtonClass,
    details: 'w-full border border-[var(--border)] bg-[var(--surface-chip)] text-[var(--ink-muted)] hover:bg-[var(--surface-chip-hover)] hover:text-[var(--ink)]',
  },
} as const

export function ProductCard({ product, discount = 29, variant = 'home' }: ProductCardProps) {
  const [detailsOpen, setDetailsOpen] = useState(false)
  const { isSaved, toggle } = useWatchlist()
  const saved = isSaved(product.id)
  const image = Array.isArray(product.images) && product.images[0] ? imagePath(product.images[0]) : null
  const inStock = product.stock === 'In Stock'
  const styles = STYLES[variant]

  const watchlistData = {
    id: product.id,
    name: product.name,
    price: product.price,
    image,
    ageBracket: product.ageBracket,
  }

  return (
    <Card className="group flex h-full flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] text-[var(--ink)] transition duration-300 hover:border-[var(--purple-primary)]/60 hover:shadow-[0_0_32px_var(--glow-purple)] focus-within:ring-2 focus-within:ring-[var(--purple-primary)]/60 motion-reduce:transition-none">
      <div>
        {/* Image + floating badges */}
        <CardHeader className="p-3 pb-0">
          <div className="relative overflow-hidden rounded-xl bg-[var(--bg-page)] p-4">
            {image ? (
              <Image
                src={image}
                alt={product.name}
                width={600}
                height={600}
                className={styles.image}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              />
            ) : (
              <div className="flex h-36 w-full items-center justify-center rounded-lg text-6xl" aria-hidden="true">
                🧸
              </div>
            )}
            <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
              <Badge className="border-transparent bg-[var(--badge-age)] text-white hover:bg-[var(--badge-age)]">
                {product.ageBracket}
              </Badge>
              {discount > 0 && (
                <Badge className="border-transparent bg-[var(--badge-sale)] text-white hover:bg-[var(--badge-sale)]">
                  -{discount}%
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>

        {/* Product info */}
        <CardContent className="px-5 pb-2 pt-4">
          <CardTitle className="text-base font-semibold leading-snug text-[var(--ink)]">
            {product.name}
          </CardTitle>
          <CardDescription className="mt-1 text-xs font-medium text-[var(--success)]">
            • {product.stock || 'In Stock'}
          </CardDescription>
          <p className={styles.price}>$ {product.price}</p>
        </CardContent>
      </div>

      {/* Stacked actions */}
      <CardFooter className="mt-auto flex flex-col gap-2 border-t border-[var(--border)] p-4">
        {inStock ? (
          <AddToCartButton
            id={product.id}
            name={product.name}
            price={product.price}
            image={image}
            size="full"
            className={CART_BUTTON_CLASS}
          />
        ) : (
          <Button size="full" disabled className="w-full bg-[var(--gold)]/40 font-semibold text-[var(--gold-foreground)]/70">
            Out of Stock
          </Button>
        )}
        <Button
          variant="outline"
          size="full"
          aria-pressed={saved}
          onClick={() => toggle(watchlistData)}
          className={styles.watchlist}
        >
          <Heart className={cn('h-4 w-4 text-[var(--berry-accent)]', saved && 'fill-[var(--berry-accent)]')} aria-hidden="true" />
          {saved ? 'Saved to Watchlist' : 'Add to Watchlist'}
        </Button>
        <Button variant="ghost" size="full" onClick={() => setDetailsOpen(true)} className={styles.details}>
          <Eye className="h-4 w-4" aria-hidden="true" />
          View Details
        </Button>
      </CardFooter>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] p-6 text-[var(--ink)] sm:max-w-lg">
          <DialogHeader>
            <div className="relative mb-2 h-48 w-full overflow-hidden rounded-xl bg-[var(--bg-page)] p-3">
              {image ? (
                <Image
                  src={imagePath(image)}
                  alt={product.name}
                  width={600}
                  height={600}
                  className="h-full w-full rounded-lg object-contain"
                  sizes="(max-width: 640px) 100vw, 32rem"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-6xl" aria-hidden="true">🧸</div>
              )}
              {discount > 0 && (
                <Badge className="absolute left-5 top-5 border-transparent bg-[var(--badge-sale)] text-white hover:bg-[var(--badge-sale)]">
                  -{discount}%
                </Badge>
              )}
            </div>
            <DialogTitle className="font-fredoka text-2xl text-[var(--ink)]">{product.name}</DialogTitle>
            <DialogDescription className="text-[var(--ink-muted)]">{product.category}</DialogDescription>
          </DialogHeader>

          <div className="flex flex-wrap items-center gap-2">
            <Badge className="border-transparent bg-[var(--badge-age)] text-white hover:bg-[var(--badge-age)]">
              Age recommendation: {product.ageBracket}
            </Badge>
            <span className="flex items-center gap-1.5 text-sm font-medium text-[var(--success)]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {product.stock || 'In Stock'}
            </span>
          </div>

          <p className="text-xl font-bold text-[var(--purple-primary)]">$ {product.price}</p>

          {product.description && (
            <p className="text-sm leading-relaxed text-[var(--ink-muted)]">{product.description}</p>
          )}
          {product.details && (
            <div className="border-t border-[var(--border)] pt-3">
              <p className="mb-1 text-sm font-semibold text-[var(--purple-primary)]">Full specifications</p>
              <p className="text-sm leading-relaxed text-[var(--ink-muted)]">{product.details}</p>
            </div>
          )}

          <DialogFooter className="flex flex-col gap-2 border-t border-[var(--border)] pt-4 sm:flex-col">
            {inStock ? (
              <AddToCartButton
                id={product.id}
                name={product.name}
                price={product.price}
                image={image}
                size="full"
                className={CART_BUTTON_CLASS}
              />
            ) : (
              <Button size="full" disabled className={CART_BUTTON_CLASS}>Out of Stock</Button>
            )}
            <Button
              variant="outline"
              size="full"
              onClick={() => toggle(watchlistData)}
              className={styles.watchlist}
            >
              <Heart className={cn('h-4 w-4 text-[var(--berry-accent)]', saved && 'fill-[var(--berry-accent)]')} aria-hidden="true" />
              {saved ? 'Saved to Watchlist' : 'Add to Watchlist'}
            </Button>
            <Button asChild variant="ghost" size="full" className={styles.details}>
              <Link href={`/product/${product.id}`} className="w-full">
                See full product page
              </Link>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
