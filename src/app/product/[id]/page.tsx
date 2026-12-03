import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'
import { AddToCartButton } from '@/components/ui/add-to-cart-button'
import { ProductGallery } from '@/components/ui/product-gallery'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Product Detail',
  description: 'View product details and order via WhatsApp.',
}

interface Product {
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
  deletedAt?: Date | null
}

export default async function ProductDetail({
  params,
}: { params: Promise<{ id: string }> }) {
  const { id } = await params
  let product: Product | null = null
  try {
    const row = (await prisma.product.findUnique({ where: { id } })) as unknown as Product | null
    product = row && !row.deletedAt ? row : null
  } catch (e) {
    console.error('Failed to fetch product:', e)
  }

  if (!product) {
    return (
      <section className="py-20 px-4">
        <div className="w-full text-center">
          <h1 className="text-3xl font-fredoka font-bold text-[var(--purple-primary)] mb-4">
            Product not found
          </h1>
          <p className="text-[var(--ink-muted)] mb-6">
            The toy you&apos;re looking for doesn&apos;t exist.
          </p>
          <a
            href="/catalog"
            className="px-8 py-4 bg-[var(--purple-primary)] text-white rounded-full font-semibold hover:opacity-90 transition-colors"
          >
            Browse Catalog
          </a>
        </div>
      </section>
    )
  }

  return (
    <section className="py-12 px-4">
      <div className="w-full">
        <nav className="mb-8">
          <a
            href="/catalog"
            className="text-sm text-[var(--purple-primary)] hover:underline flex items-center gap-1"
          >
            ← Back to Catalog
          </a>
        </nav>

        <div className="lg:grid lg:grid-cols-2 lg:gap-8">
          {/* Image gallery */}
          <ProductGallery
            images={product.images}
            name={product.name}
            altPrefix=""
          />

          {/* Product info */}
          <div className="lg:col-span-1 space-y-6">
            <h1 className="text-3xl md:text-4xl font-fredoka font-bold text-[var(--purple-primary)]">
              {product.name}
            </h1>
            {product.nameAr && (
              <p className="text-lg text-[var(--ink-muted)]">{product.nameAr}</p>
            )}
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--ink)]">
                {product.ageBracket}
              </span>
              <span className="px-3 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--ink)]">
                {product.category}
              </span>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                product.stock === 'In Stock' ? 'bg-[var(--purple-primary)]/10 text-[var(--purple-primary)] border-[var(--purple-primary)]/30' : product.stock === 'Low Stock' ? 'bg-[var(--berry-accent)]/10 text-[var(--berry-accent)] border-[var(--berry-accent)]/30' : 'bg-[var(--sale-red)]/10 text-[var(--sale-red)] border-[var(--sale-red)]/30'
              }`}>
                {product.stock}
              </span>
            </div>
            <p className="text-2xl font-bold text-[var(--ink)]">
              $ {product.price}
            </p>
            <p className="text-[var(--ink-muted)] leading-relaxed">
              {product.description}
            </p>
            {product.details && (
              <div className="pt-4 border-t border-[var(--border)]">
                <p className="text-sm font-semibold text-[var(--purple-primary)] mb-2">
                  Details
                </p>
                <p className="text-[var(--ink-muted)] leading-relaxed">
                  {product.details}
                </p>
              </div>
            )}
            <div className="pt-6 space-y-3">
              <AddToCartButton
                id={product.id}
                name={product.name}
                price={product.price}
                image={Array.isArray(product.images) ? product.images[0] : null}
                className="w-full"
              />
              <a
                href={`https://wa.me/96178702712?text=Hi%20Elona's%20Toys%2C%20I%20am%20interested%20in%20${encodeURIComponent(product.name)}%20(%24${product.price})`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full px-8 py-4 bg-[var(--berry-accent)] text-white rounded-full font-bold text-center hover:bg-[var(--purple-dark)] transition-colors flex items-center justify-center gap-2"
              >
                💬 Order via WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
