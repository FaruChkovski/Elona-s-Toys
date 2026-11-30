'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Heart, LayoutGrid, List, RotateCcw, Search, SlidersHorizontal } from 'lucide-react'
import { ProductCard, type ProductCardProduct } from '@/components/ui/product-card'
import { AddToCartButton } from '@/components/ui/add-to-cart-button'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useWatchlist } from '@/components/ui/watchlist-provider'
import { cn } from '@/lib/utils'
import { imagePath } from '@/lib/utils'

interface CatalogViewProps {
  products: ProductCardProduct[]
  initialSearch?: string
  initialAge?: string
  initialCategory?: string
}

const AGE_OPTIONS = [
  '0–12 Months',
  '1–3 Years',
  '3–5 Years',
  '6–8 Years',
  '9+ Years',
]

const CATEGORY_OPTIONS = [
  'Baby & Toddler',
  'Dolls & Pretend Play',
  'Cars & Action',
  'Educational & STEM',
  'Board Games & Puzzles',
  'Outdoor & Ride-Ons',
  'Kids Essentials',
]

const BUDGET_OPTIONS = [
  { value: 'under-15', label: 'Under $15' },
  { value: '15-30', label: '$15 – $30' },
  { value: '30-50', label: '$30 – $50' },
  { value: 'over-50', label: '$50 & above' },
]

const SORT_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A–Z' },
]

const DISCOUNTS = [29, 24, 28, 26, 30, 20]

const SELECT_TRIGGER_CLASS =
  'h-11 w-full justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-chip)] px-4 text-sm text-[var(--ink)] hover:border-[var(--purple-primary)]/60 hover:bg-[var(--surface-chip-hover)] data-[size=default]:h-11'
const SELECT_CONTENT_CLASS =
  'max-h-72 border border-[var(--border)] bg-[var(--surface-card)] p-1 text-[var(--ink)] shadow-xl'
const SELECT_ITEM_CLASS = 'text-[var(--ink)] focus:bg-[var(--surface-chip-hover)] focus:text-[var(--ink)]'

function matchesBudget(price: number, budget: string) {
  switch (budget) {
    case 'under-15':
      return price < 15
    case '15-30':
      return price >= 15 && price <= 30
    case '30-50':
      return price > 30 && price <= 50
    case 'over-50':
      return price > 50
    default:
      return true
  }
}

export function CatalogView({
  products,
  initialSearch = '',
  initialAge = 'all',
  initialCategory = 'all',
}: CatalogViewProps) {
  const [search, setSearch] = useState(initialSearch)
  const [age, setAge] = useState(initialAge)
  const [category, setCategory] = useState(initialCategory)
  const [budget, setBudget] = useState('all')
  const [sort, setSort] = useState('default')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const { isSaved, toggle } = useWatchlist()

  const visibleProducts = useMemo(() => {
    const term = search.trim().toLowerCase()
    const filtered = products.filter((product) => {
      const matchesSearch =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term)
      return (
        matchesSearch &&
        (age === 'all' || product.ageBracket === age) &&
        (category === 'all' || product.category === category) &&
        matchesBudget(product.price, budget)
      )
    })

    switch (sort) {
      case 'price-asc':
        return [...filtered].sort((a, b) => a.price - b.price)
      case 'price-desc':
        return [...filtered].sort((a, b) => b.price - a.price)
      case 'name-asc':
        return [...filtered].sort((a, b) => a.name.localeCompare(b.name))
      default:
        return filtered
    }
  }, [products, search, age, category, budget, sort])

  const hasFilters = Boolean(
    search.trim() || age !== 'all' || category !== 'all' || budget !== 'all'
  )

  const resetFilters = () => {
    setSearch('')
    setAge('all')
    setCategory('all')
    setBudget('all')
    setSort('default')
  }

  return (
    <>
      {/* Search */}
      <div className="relative mb-6">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--purple-primary)]/70"
          aria-hidden="true"
        />
        <label htmlFor="catalog-search" className="sr-only">Search toys</label>
        <Input
          id="catalog-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search toys..."
          className="h-12 rounded-xl border border-[var(--border)] bg-[var(--surface-chip)] pl-12 text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
        />
      </div>

      {/* Filters */}
      <div className="mb-6 rounded-2xl border border-[var(--border)] bg-[var(--surface-card)]/60 p-5">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[var(--purple-primary)]">
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Filters
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <label htmlFor="filter-age" className="block text-sm font-medium text-[var(--ink-muted)]">
              Filter by Age
            </label>
            <Select value={age} onValueChange={(value) => setAge(value ?? 'all')}>
              <SelectTrigger id="filter-age" className={SELECT_TRIGGER_CLASS}>
                <SelectValue placeholder="Age" />
              </SelectTrigger>
              <SelectContent className={SELECT_CONTENT_CLASS}>
                <SelectItem value="all" className={SELECT_ITEM_CLASS}>Age</SelectItem>
                {AGE_OPTIONS.map((option) => (
                  <SelectItem key={option} value={option} className={SELECT_ITEM_CLASS}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label htmlFor="filter-category" className="block text-sm font-medium text-[var(--ink-muted)]">
              Filter by Category
            </label>
            <Select value={category} onValueChange={(value) => setCategory(value ?? 'all')}>
              <SelectTrigger id="filter-category" className={SELECT_TRIGGER_CLASS}>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent className={SELECT_CONTENT_CLASS}>
                <SelectItem value="all" className={SELECT_ITEM_CLASS}>Category</SelectItem>
                {CATEGORY_OPTIONS.map((option) => (
                  <SelectItem key={option} value={option} className={SELECT_ITEM_CLASS}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label htmlFor="filter-budget" className="block text-sm font-medium text-[var(--ink-muted)]">
              Filter by Budget
            </label>
            <Select value={budget} onValueChange={(value) => setBudget(value ?? 'all')}>
              <SelectTrigger id="filter-budget" className={SELECT_TRIGGER_CLASS}>
                <SelectValue placeholder="Price" />
              </SelectTrigger>
              <SelectContent className={SELECT_CONTENT_CLASS}>
                <SelectItem value="all" className={SELECT_ITEM_CLASS}>Any budget</SelectItem>
                {BUDGET_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value} className={SELECT_ITEM_CLASS}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Sort */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label htmlFor="sort-products" className="text-sm font-medium text-[var(--ink-muted)]">Sort by</label>
        <Select value={sort} onValueChange={(value) => setSort(value ?? 'default')}>
          <SelectTrigger id="sort-products" className={cn(SELECT_TRIGGER_CLASS, 'h-10 w-56')}>
            <SelectValue placeholder="Default" />
          </SelectTrigger>
          <SelectContent className={SELECT_CONTENT_CLASS}>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value} className={SELECT_ITEM_CLASS}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset Filters
          </Button>
        )}
      </div>

      {/* Results + view toggle */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
        <p className="text-sm text-[var(--ink-muted)]" role="status" aria-live="polite">
          {hasFilters
            ? `Showing ${visibleProducts.length} ${visibleProducts.length === 1 ? 'toy' : 'toys'}`
            : `Showing all toys (${products.length})`}
        </p>
        <div className="flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-chip)] p-1" role="group" aria-label="View mode">
          <Button
            variant={view === 'grid' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setView('grid')}
            aria-pressed={view === 'grid'}
            className="rounded-lg"
          >
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            Grid
          </Button>
          <Button
            variant={view === 'list' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setView('list')}
            aria-pressed={view === 'list'}
            className="rounded-lg"
          >
            <List className="h-4 w-4" aria-hidden="true" />
            List
          </Button>
        </div>
      </div>

      {visibleProducts.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-card)]/60 py-20 text-center">
          <div className="mb-4 text-5xl" aria-hidden="true">🔍</div>
          <h3 className="mb-2 font-fredoka text-xl font-bold text-[var(--ink)]">No toys found</h3>
          <p className="mb-6 text-[var(--ink-muted)]">Try adjusting your filters or search.</p>
          {hasFilters && (
            <Button variant="default" onClick={resetFilters}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Filters
            </Button>
          )}
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visibleProducts.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              variant="catalog"
              discount={DISCOUNTS[index % DISCOUNTS.length]}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {visibleProducts.map((product, index) => {
            const image = Array.isArray(product.images) && product.images[0] ? imagePath(product.images[0]) : null
            const saved = isSaved(product.id)
            return (
              <Card
                key={product.id}
                className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-card)] p-4 text-[var(--ink)] transition hover:border-[var(--purple-primary)]/60 sm:flex-row sm:items-center"
              >
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[var(--bg-page)] p-2 sm:h-28 sm:w-28">
                  {image ? (
                    <Image src={image} alt={product.name} width={300} height={300} className="h-full w-full object-contain" sizes="120px" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-4xl" aria-hidden="true">🧸</div>
                  )}
                  {index % 2 === 0 && (
                    <Badge className="absolute left-1 top-1 border-transparent bg-[var(--badge-sale)] text-xs text-white hover:bg-[var(--badge-sale)]">
                      -{DISCOUNTS[index % DISCOUNTS.length]}%
                    </Badge>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-semibold text-[var(--ink)]">{product.name}</h3>
                  <p className="mt-1 text-xs font-medium text-[var(--success)]">• {product.stock || 'In Stock'}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge className="border-transparent bg-[var(--badge-age)] text-white hover:bg-[var(--badge-age)]">
                      {product.ageBracket}
                    </Badge>
                    <span className="text-sm text-[var(--ink-muted)]">{product.category}</span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-[var(--ink-muted)]">{product.description}</p>
                </div>
                <div className="flex w-full shrink-0 flex-col gap-2 sm:w-56">
                  <p className="text-lg font-bold text-[var(--purple-primary)]">$ {product.price}</p>
                  <AddToCartButton
                    id={product.id}
                    name={product.name}
                    price={product.price}
                    image={image}
                    size="full"
                    className="w-full bg-[var(--gold)] font-semibold text-[var(--gold-foreground)] hover:bg-[var(--gold-dark)]"
                  />
                  <Button
                    variant="outline"
                    size="full"
                    aria-pressed={saved}
                    onClick={() =>
                      toggle({
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        image,
                        ageBracket: product.ageBracket,
                      })
                    }
                    className="w-full border border-[var(--purple-primary)]/30 bg-[var(--surface-chip)] text-[var(--ink)] hover:bg-[var(--surface-chip-hover)]"
                  >
                    <Heart className={cn('h-4 w-4 text-[var(--berry-accent)]', saved && 'fill-[var(--berry-accent)]')} aria-hidden="true" />
                    {saved ? 'Saved to Watchlist' : 'Add to Watchlist'}
                  </Button>
                  <Button asChild variant="ghost" size="full" className="w-full border border-[var(--border)] bg-[var(--surface-chip)] text-[var(--ink-muted)] hover:bg-[var(--surface-chip-hover)] hover:text-[var(--ink)]">
                    <Link href={`/product/${product.id}`} className="w-full">
                      View Details
                    </Link>
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </>
  )
}
