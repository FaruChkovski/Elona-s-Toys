import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { AddToCartButton } from '@/components/ui/add-to-cart-button';
import { StaggerContainer } from '@/components/motion-presets/StaggerContainer';
import { SpringCard } from '@/components/motion-presets/SpringCard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Catalog',
  description: 'Browse all our toys — filter by age, category, or search by name.',
};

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

export default async function Catalog({ searchParams }: { searchParams: { category?: string; age?: string; search?: string } }) {
  const where: Record<string, unknown> = {};

  if (searchParams.category) {
    where.category = searchParams.category;
  }
  if (searchParams.age) {
    where.ageBracket = searchParams.age;
  }
  if (searchParams.search) {
    where.name = { contains: searchParams.search, mode: 'insensitive' };
  }

  let products: Product[] = [];
  try {
    products = (await prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    })) as unknown as Product[];
  } catch (e) {
    console.error('Failed to fetch products:', e);
  }

  // Distinct age brackets and categories for filter chips
  const ageBrackets = [
    '0–12 Months',
    '1–3 Years',
    '3–5 Years',
    '6–8 Years',
    '9+ Years',
  ];
  const allCategories = [
    'Baby & Toddler',
    'Dolls & Pretend Play',
    'Cars & Action',
    'Educational & STEM',
    'Board Games & Puzzles',
    'Outdoor & Ride-Ons',
    'Kids Essentials',
  ];

  return (
    <section className="py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="font-fredoka text-3xl md:text-4xl font-bold text-[var(--ink)] mb-2">
            Catalog
          </h1>
          <p className="text-[var(--ink-muted)]">
            Browse all our toys — filter by age, category, or search by name.
          </p>
        </div>

        {/* Search + Filters */}
        <div className="mb-8 bg-[var(--surface)] rounded-2xl p-6 border border-[var(--border)]">
          <div className="flex flex-col lg:flex-row gap-4 items-end lg:items-start">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-2 text-[var(--ink-muted)]">Search toys</label>
              <input
                type="text"
                defaultValue={searchParams.search ?? ''}
                placeholder="Search by name, age, or category..."
                className="w-full px-4 py-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--purple-primary)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
              <div>
                <label className="block text-sm font-medium mb-2 text-[var(--ink-muted)]">Filter by Age</label>
                <div className="flex flex-wrap gap-2">
                  {ageBrackets.map((bracket) => (
                    <button
                      key={bracket}
                      className={`px-3 py-2 rounded-lg text-sm border text-[var(--ink)] hover:bg-[var(--purple-primary)] hover:text-white transition-colors ${
                        searchParams.age === bracket ? 'bg-[var(--purple-primary)] text-white' : 'bg-[var(--surface)] border-[var(--border)]'
                      }`}
                    >
                      {bracket}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-[var(--ink-muted)]">Filter by Category</label>
                <div className="flex flex-wrap gap-2">
                  {allCategories.map((cat) => (
                    <button
                      key={cat}
                      className={`px-3 py-2 rounded-lg text-sm border text-[var(--ink)] hover:bg-[var(--purple-primary)] hover:text-white transition-colors ${
                        searchParams.category === cat ? 'bg-[var(--purple-primary)] text-white' : 'bg-[var(--surface)] border-[var(--border)]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Result count */}
        <div className="mb-6 flex items-center gap-2">
          <span className="font-semibold text-[var(--ink)]">{products.length}</span>
          <span className="text-[var(--ink-muted)]">results</span>
        </div>

        {/* Product grid */}
        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.length > 0 ? (
            products.map((p) => (
              <SpringCard key={p.id} className="card p-4 flex flex-col border-[var(--border)] hover:border-[var(--purple-primary)]">
                <Link href={`/product/${p.id}`} className="block">
                  {Array.isArray(p.images) && p.images[0] ? (
                    <Image
                      src={p.images[0]}
                      alt={p.name}
                      width={600}
                      height={600}
                      className="w-full h-40 object-cover rounded-lg mb-4"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  ) : (
                    <div className="w-full h-40 rounded-lg bg-[var(--border)] mb-4 flex items-center justify-center text-4xl">
                      🧸
                    </div>
                  )}
                </Link>
                <h3 className="text-lg font-fredoka font-bold text-[var(--purple-primary)] mb-1 line-clamp-1">{p.name}</h3>
                <p className="text-[var(--ink-muted)] text-sm mb-3">{p.ageBracket} · {p.category}</p>
                <div className="mt-auto flex items-center justify-between">
                  <span className="font-bold text-[var(--ink)]">$ {p.price}</span>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                    p.stock === 'In Stock' ? 'bg-[var(--purple-primary)]/10 text-[var(--purple-primary)]' : p.stock === 'Low Stock' ? 'bg-[var(--berry-accent)]/10 text-[var(--berry-accent)]' : 'bg-[var(--sale-red)]/10 text-[var(--sale-red)]'
                  }`}>
                    {p.stock}
                  </span>
                </div>
                <AddToCartButton id={p.id} name={p.name} price={p.price} image={Array.isArray(p.images) ? p.images[0] : null} className="mt-4 w-full" />
              </SpringCard>
            ))
          ) : (
            <div className="col-span-full text-center py-20 text-[var(--ink-muted)]">
              <span className="text-4xl mb-4 block">🔍</span>
              <h3 className="text-xl font-fredoka font-bold mb-2">No toys found</h3>
              <p>Try adjusting your filters or search.</p>
            </div>
          )}
        </StaggerContainer>
      </div>
    </section>
  );
}
