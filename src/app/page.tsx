import type { Metadata } from 'next';
import Image from 'next/image';
import { prisma } from '@/lib/prisma';
import { BlurFade } from '@/components/motion-presets/BlurFade';
import { StaggerContainer } from '@/components/motion-presets/StaggerContainer';
import { HeroEmoji } from '@/components/ui/hero-emoji';

interface Product {
  id: string;
  name: string;
  nameAr?: string | null;
  price: number;
  ageBracket: string;
  category: string;
  stock: string;
  images: string[];
  description: string;
  descriptionAr?: string | null;
  details?: string | null;
  isSpecial: boolean;
}

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Elona\'s Toys',
  description: 'Your One-Stop Kids Store — Toys & Essentials — Quality You Can Trust. Local toy store in Khaldeh, Lebanon. Delivery across Lebanon.',
};

const categories = [
  { key: 'Baby & Toddler', emoji: '👶' },
  { key: 'Dolls & Pretend Play', emoji: '🎭' },
  { key: 'Cars & Action', emoji: '🚗' },
  { key: 'Educational & STEM', emoji: '🧠' },
  { key: 'Board Games & Puzzles', emoji: '🧩' },
  { key: 'Outdoor & Ride-Ons', emoji: '🚲' },
  { key: 'Kids Essentials', emoji: '🎒' },
];

export default async function Home() {
  // Fetch special offers from DB (products flagged isSpecial)
  let specialOffers: Product[] = [];
  try {
    specialOffers = (await prisma.product.findMany({
      where: { isSpecial: true },
      orderBy: { createdAt: 'desc' },
      take: 6,
    })) as unknown as Product[];
  } catch (e) {
    console.error('Failed to fetch special offers:', e);
  }

  return (
    <>
      {/* Hero */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-[var(--color-primary)]/10"></div>
        <BlurFade className="relative max-w-5xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-[var(--color-primary)] tracking-tighter mb-6">
            <span className="text-5xl md:text-7xl">E</span>
            <span className="text-3xl md:text-4xl font-heading">lona&apos;s Toys</span>
          </h1>
          <p className="text-lg md:text-xl text-[var(--color-text-muted)] mb-8 max-w-2xl mx-auto">
            Your One-Stop Kids Store — Toys & Essentials — Quality You Can Trust
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/catalog" className="px-8 py-4 bg-[var(--color-primary)] text-white rounded-full font-semibold hover:opacity-90 transition-colors">
              Shop Toys
            </a>
            <a
              href="https://wa.me/96178702712"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-[#F1C40F] text-black rounded-full font-semibold hover:opacity-90 transition-colors flex items-center gap-2"
            >
              💬 WhatsApp Us
            </a>
          </div>
          <HeroEmoji />
        </BlurFade>

        {/* Watchlist section */}
        <section className="py-16 px-4">
          <BlurFade>
            <div className="max-w-5xl mx-auto text-center">
              <h2 className="text-2xl md:text-3xl font-heading text-[var(--color-primary)] mb-4">
                Your Watchlist
              </h2>
              <p className="text-[var(--color-text-muted)] mb-8">
                Save toys you love and get notified when they&apos;re on offer.
              </p>
              <div className="flex justify-center">
                <a
                  href="/catalog"
                  className="px-8 py-4 bg-[var(--color-primary)] text-white rounded-full font-semibold hover:opacity-90 transition-colors"
                >
                  Browse Catalog
                </a>
              </div>
            </div>
          </BlurFade>
        </section>

        {/* Special Offers */}
        <section className="py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <div className="mb-8 text-center">
              <BlurFade>
                <h2 className="text-2xl md:text-3xl font-heading text-[var(--color-primary)] mb-2">
                  Special Offers
                </h2>
                <p className="text-[var(--color-text-muted)]">Limited-time deals on your favorite toys.</p>
              </BlurFade>
            </div>
            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {specialOffers.length > 0 ? (
                specialOffers.map((p) => (
                  <div key={p.id} className="card p-4 flex flex-col">
                    {Array.isArray(p.images) && p.images[0] ? (
                      <Image
                        src={p.images[0]}
                        alt={p.name}
                        width={600}
                        height={600}
                        className="w-full h-32 object-cover rounded-lg mb-4"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    ) : (
                      <div className="w-full h-32 rounded-lg bg-[var(--color-border)] mb-4 flex items-center justify-center text-4xl">
                        🧸
                      </div>
                    )}
                    <h3 className="text-lg font-heading text-[var(--color-primary)] mb-1">{p.name}</h3>
                    <p className="text-[var(--color-text-muted)] text-sm mb-3">{p.ageBracket} · {p.category}</p>
                    <p className="font-bold text-[var(--color-text)] mt-auto">$ {p.price}</p>
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-10 text-[var(--color-text-muted)]">
                  No special offers available.
                </div>
              )}
            </StaggerContainer>
          </div>
        </section>

        {/* Categories */}
        <section className="py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <div className="mb-8 text-center">
              <BlurFade>
                <h2 className="text-2xl md:text-3xl font-heading text-[var(--color-primary)] mb-2">
                  Categories
                </h2>
                <p className="text-[var(--color-text-muted)]">Browse all our toy categories.</p>
              </BlurFade>
            </div>
            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((c) => (
                <a
                  key={c.key}
                  href={`/catalog?category=${encodeURIComponent(c.key)}`}
                  className="card p-6 text-center flex flex-col items-center justify-center hover:shadow-lg transition-shadow"
                >
                  <div className="text-4xl mb-4">{c.emoji}</div>
                  <h3 className="text-lg font-heading text-[var(--color-primary)]">{c.key}</h3>
                </a>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* Socials */}
        <section className="py-16 px-4 bg-[var(--color-surface)]">
          <div className="max-w-5xl mx-auto text-center">
            <BlurFade>
              <h2 className="text-2xl md:text-3xl font-heading text-[var(--color-primary)] mb-4">
                Follow Us
              </h2>
              <p className="text-[var(--color-text-muted)] mb-8">
                See our toys in action on Instagram and TikTok.
              </p>
            </BlurFade>
            <div className="flex justify-center gap-6">
              <a
                href="https://instagram.com/elonastoys"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-full border border-[var(--color-border)] hover:bg-accent transition-colors"
                aria-label="Instagram"
              >
                📷
              </a>
              <a
                href="https://tiktok.com/@elonastoys"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-full border border-[var(--color-border)] hover:bg-accent transition-colors"
                aria-label="TikTok"
              >
                🎵
              </a>
            </div>
          </div>
        </section>

        {/* Customer Feedbacks */}
        <section className="py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <div className="mb-8 text-center">
              <BlurFade>
                <h2 className="text-2xl md:text-3xl font-heading text-[var(--color-primary)] mb-2">
                  Customer Feedbacks
                </h2>
                <p className="text-[var(--color-text-muted)]">What parents are saying about Elona&apos;s Toys.</p>
              </BlurFade>
            </div>
            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { user: 'Layla · Khaldeh', stars: '⭐⭐⭐⭐⭐', text: 'Best toy store in Khaldeh! My kids love everything here.' },
                { user: 'Omar · Beirut', stars: '⭐⭐⭐⭐⭐', text: 'Fast delivery across Lebanon and great quality toys.' },
                { user: 'Sara · Sidon', stars: '⭐⭐⭐⭐⭐', text: 'The teddy bears are absolutely adorable!' },
                { user: 'Ali · Tripoli', stars: '⭐⭐⭐⭐⭐', text: 'WhatsApp ordering made it so easy.' },
              ].map((f) => (
                <div key={f.user} className="card p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">🧸</span>
                    <span className="font-semibold">{f.user}</span>
                  </div>
                  <div className="text-yellow-400 mb-3">{f.stars}</div>
                  <p className="text-[var(--color-text)]">{f.text}</p>
                </div>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* Location */}
        <section className="py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-8">
              <BlurFade>
                <h2 className="text-2xl md:text-3xl font-heading text-[var(--color-primary)] mb-2">
                  Visit Us
                </h2>
                <p className="text-[var(--color-text-muted)]">
                  Find us in Khaldeh, right beside Rammal Supermarket.
                </p>
              </BlurFade>
            </div>
            <div className="max-w-md mx-auto card p-8 text-center">
              <span className="text-3xl mb-4 block">📍</span>
              <h3 className="text-xl font-heading text-[var(--color-primary)] mb-2">Elona&apos;s Toys</h3>
              <p className="mb-2">Khaldeh, facing/beside Rammal Supermarket<br/>(QFPH+QQV, Khalde), Lebanon</p>
              <p className="mb-2"><strong>📞 +961 78 702 712</strong></p>
              <p className="mb-4">Monday – Sunday, 9:00 AM – 9:30 PM</p>
              <p className="text-sm">Delivery available across Lebanon 🇱🇧</p>
            </div>
          </div>
        </section>
      </section>
    </>
  );
}
