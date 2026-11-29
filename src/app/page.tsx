import type { Metadata } from 'next'
import Link from 'next/link'
import { Heart, Camera, Music2, Sparkles } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { BlurFade } from '@/components/motion-presets/BlurFade'
import { StaggerContainer } from '@/components/motion-presets/StaggerContainer'
import { HeroEmoji } from '@/components/ui/hero-emoji'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ProductCard, type ProductCardProduct } from '@/components/ui/product-card'

type Product = ProductCardProduct

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: "Elona's Toys",
  description: 'Your One-Stop Kids Store — Toys & Essentials — Quality You Can Trust. Local toy store in Khaldeh, Lebanon. Delivery across Lebanon.',
}

const categories = [
  { key: 'Baby & Toddler', emoji: '👶' },
  { key: 'Dolls & Pretend Play', emoji: '🎭' },
  { key: 'Cars & Action', emoji: '🚗' },
  { key: 'Educational & STEM', emoji: '🧠' },
  { key: 'Board Games & Puzzles', emoji: '🧩' },
  { key: 'Outdoor & Ride-Ons', emoji: '🚲' },
  { key: 'Kids Essentials', emoji: '🎒' },
]

const discounts = [29, 24, 35, 18, 22, 30]

export default async function Home() {
  let specialOffers: Product[] = []
  try {
    specialOffers = (await prisma.product.findMany({
      where: { isSpecial: true },
      orderBy: { createdAt: 'desc' },
      take: 6,
    })) as unknown as Product[]
  } catch (e) {
    console.error('Failed to fetch special offers:', e)
  }

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[70dvh] items-center overflow-hidden px-4 py-20">
        <div className="absolute inset-0 bg-[var(--hero-overlay)]" aria-hidden="true" />
        <BlurFade className="relative mx-auto max-w-5xl text-center">
          <div className="mb-6"><HeroEmoji /></div>
          <h1 className="mb-6 bg-gradient-to-r from-[var(--purple-soft)] to-[var(--purple-primary)] bg-clip-text font-fredoka text-4xl font-bold tracking-tighter text-transparent md:text-7xl">
            Elona&apos;s Toys
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-lg text-[var(--ink-muted)] md:text-xl">
            Your One-Stop Kids Store — Toys &amp; Essentials — Quality You Can Trust
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Button asChild variant="default" size="lg">
              <Link href="/catalog">Shop Toys</Link>
            </Button>
            <Button asChild variant="success" size="lg">
              <a href="https://wa.me/96178702712" target="_blank" rel="noopener noreferrer">
                WhatsApp Us
              </a>
            </Button>
          </div>
        </BlurFade>
      </section>

      {/* Watchlist */}
      <section className="px-4 py-20">
        <BlurFade>
          <div className="mx-auto max-w-5xl text-center">
            <h2 className="mb-3 font-fredoka text-3xl font-bold text-[var(--purple-soft)] md:text-4xl">
              Your Watchlist
            </h2>
            <p className="mx-auto mb-10 max-w-xl text-[var(--ink-muted)]">
              Save toys you love and get notified when they&apos;re on offer.
            </p>
            <div className="mx-auto flex max-w-sm flex-col items-center gap-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)]/70 p-8 backdrop-blur-sm">
              <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[var(--bg-tint)]/70 ring-1 ring-[var(--purple-primary)]/25">
                <Heart
                  className="h-12 w-12 fill-[var(--berry-accent)] text-[var(--berry-accent)] drop-shadow-[0_0_18px_var(--glow-berry)]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <Sparkles className="absolute -left-1 -top-1 h-6 w-6 text-[var(--gold)]" aria-hidden="true" />
              </div>
              <div>
                <p className="font-fredoka text-lg font-bold text-[var(--purple-soft)]">
                  Your watchlist is empty
                </p>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">
                  Browse the catalog and tap the heart to save toys.
                </p>
              </div>
              <Button asChild variant="default" size="lg">
                <Link href="/catalog">Browse Catalog</Link>
              </Button>
            </div>
          </div>
        </BlurFade>
      </section>

      {/* Special Offers */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <BlurFade>
              <h2 className="mb-2 font-fredoka text-3xl font-bold text-[var(--purple-soft)] md:text-4xl">
                Special Offers
              </h2>
              <p className="text-[var(--ink-muted)]">Limited-time deals on your favorite toys.</p>
            </BlurFade>
          </div>
          <StaggerContainer className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {specialOffers.length > 0 ? (
              specialOffers.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  discount={discounts[index % discounts.length]}
                />
              ))
            ) : (
              <div className="col-span-full py-20 text-center text-[var(--ink-muted)]">
                No special offers available right now.
              </div>
            )}
          </StaggerContainer>
        </div>
      </section>

      {/* Categories */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <BlurFade>
              <h2 className="mb-2 font-fredoka text-3xl font-bold text-[var(--purple-soft)] md:text-4xl">
                Categories
              </h2>
              <p className="text-[var(--ink-muted)]">Browse all our toy categories.</p>
            </BlurFade>
          </div>
          <StaggerContainer className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.key}
                href={`/catalog?category=${encodeURIComponent(category.key)}`}
                className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center transition-all duration-300 hover:-translate-y-1 hover:border-[var(--purple-primary)]/60 hover:shadow-[0_0_28px_var(--glow-purple)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] motion-reduce:transition-none motion-reduce:hover:transform-none"
              >
                <div className="mb-4 text-4xl transition-transform group-hover:scale-110 motion-reduce:transition-none" aria-hidden="true">
                  {category.emoji}
                </div>
                <h3 className="font-fredoka text-lg font-bold text-[var(--purple-soft)]">{category.key}</h3>
              </Link>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Socials */}
      <section className="bg-[var(--bg-subtle)] px-4 py-20">
        <div className="mx-auto max-w-6xl text-center">
          <BlurFade>
            <h2 className="mb-4 font-fredoka text-3xl font-bold text-[var(--purple-soft)] md:text-4xl">
              Follow Us
            </h2>
            <p className="mb-10 text-[var(--ink-muted)]">See our toys in action on Instagram and TikTok.</p>
          </BlurFade>
          <div className="flex justify-center gap-6">
            <Button asChild variant="outline" size="icon" className="h-12 w-12 rounded-full">
              <a href="https://instagram.com/elonastoys" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <Camera className="h-5 w-5" />
              </a>
            </Button>
            <Button asChild variant="outline" size="icon" className="h-12 w-12 rounded-full">
              <a href="https://tiktok.com/@elonastoys" target="_blank" rel="noopener noreferrer" aria-label="TikTok">
                <Music2 className="h-5 w-5" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Customer Feedbacks */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <BlurFade>
              <h2 className="mb-2 font-fredoka text-3xl font-bold text-[var(--purple-soft)] md:text-4xl">
                Customer Feedbacks
              </h2>
              <p className="text-[var(--ink-muted)]">What parents are saying about Elona&apos;s Toys.</p>
            </BlurFade>
          </div>
          <StaggerContainer className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { user: 'Layla · Khaldeh', stars: '⭐⭐⭐⭐⭐', text: 'Best toy store in Khaldeh! My kids love everything here.' },
              { user: 'Omar · Beirut', stars: '⭐⭐⭐⭐⭐', text: 'Fast delivery across Lebanon and great quality toys.' },
              { user: 'Sara · Sidon', stars: '⭐⭐⭐⭐⭐', text: 'The teddy bears are absolutely adorable!' },
              { user: 'Ali · Tripoli', stars: '⭐⭐⭐⭐⭐', text: 'WhatsApp ordering made it so easy.' },
            ].map((feedback) => (
              <Card key={feedback.user} className="p-6">
                <div className="mb-3 flex items-center gap-2">
                  <span className="text-xl" aria-hidden="true">🧸</span>
                  <span className="font-semibold text-[var(--ink)]">{feedback.user}</span>
                </div>
                <div className="mb-3 text-[var(--gold)]" aria-label="5 out of 5 stars">{feedback.stars}</div>
                <p className="text-[var(--ink-muted)]">{feedback.text}</p>
              </Card>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Location */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <BlurFade>
              <h2 className="mb-2 font-fredoka text-3xl font-bold text-[var(--purple-soft)] md:text-4xl">
                Visit Us
              </h2>
              <p className="text-[var(--ink-muted)]">Find us in Khaldeh, right beside Rammal Supermarket.</p>
            </BlurFade>
          </div>
          <Card className="mx-auto max-w-md p-8 text-center">
            <span className="mb-4 block text-4xl" aria-hidden="true">📍</span>
            <h3 className="mb-2 font-fredoka text-xl font-bold text-[var(--purple-soft)]">Elona&apos;s Toys</h3>
            <p className="mb-2">Khaldeh, facing/beside Rammal Supermarket<br />(QFPH+QQV, Khalde), Lebanon</p>
            <p className="mb-2"><strong className="text-[var(--purple-soft)]">📞 +961 78 702 712</strong></p>
            <p className="mb-4">Monday – Sunday, 9:00 AM – 9:30 PM</p>
            <p className="text-sm text-[var(--ink-muted)]">Delivery available across Lebanon 🇱🇧</p>
          </Card>
        </div>
      </section>
    </>
  )
}
