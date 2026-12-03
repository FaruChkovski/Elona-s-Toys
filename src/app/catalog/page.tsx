import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'
import { getFlag } from '@/lib/flags'
import { BlurFade } from '@/components/motion-presets/BlurFade'
import { CatalogView } from '@/components/catalog-view'
import type { ProductCardProduct } from '@/components/ui/product-card'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Catalog',
  description: 'Browse all our toys — filter by age, category, or search by name.',
}

interface CatalogSearchParams {
  category?: string
  age?: string
  search?: string
}

export default async function Catalog({
  searchParams,
}: {
  searchParams: Promise<CatalogSearchParams>
}) {
  const params = await searchParams

  const catalogFlag = await getFlag('catalog_enabled')
  if (!catalogFlag.enabled) {
    return (
      <section className="px-4 py-16">
        <div className="w-full text-center">
          <BlurFade>
            <h1 className="font-fredoka text-3xl font-bold text-[var(--purple-soft)] md:text-4xl">
              Catalog
            </h1>
            <p className="mt-2 text-[var(--ink-muted)]">
              Our catalog is temporarily unavailable. Please check back soon.
            </p>
          </BlurFade>
        </div>
      </section>
    )
  }

  let products: ProductCardProduct[] = []
  try {
    products = (await prisma.product.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
    })) as unknown as ProductCardProduct[]
  } catch (e) {
    console.error('Failed to fetch products:', e)
  }

  return (
    <section className="px-4 py-16">
      <div className="w-full">
        <div className="mb-10 text-center">
          <BlurFade>
            <h1 className="font-fredoka text-3xl font-bold text-[var(--purple-soft)] md:text-4xl">
              Catalog
            </h1>
            <p className="mt-2 text-[var(--ink-muted)]">
              Browse all our toys — filter by age, category, or search by name.
            </p>
          </BlurFade>
        </div>

        <CatalogView
          products={products}
          initialSearch={params.search}
          initialAge={params.age}
          initialCategory={params.category}
        />
      </div>
    </section>
  )
}
