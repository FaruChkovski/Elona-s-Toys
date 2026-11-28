import type { Metadata } from 'next'
import Image from 'next/image'
import { query } from '@/lib/db'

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
}

export default async function ProductDetail({
  params,
}: { params: Promise<{ id: string }> }) {
  const { id } = await params
  let product: Product | null = null
  try {
    const res = await query('SELECT * FROM "Product" WHERE id = $1', [
      id,
    ])
    product = res.rows[0] ?? null
  } catch (e) {
    console.error('Failed to fetch product:', e)
  }

  if (!product) {
    return (
      <section className="py-20 px-4">
        <div className="max-w-xl mx-auto text-center">
          <h1 className="text-3xl font-heading text-[var(--color-primary)] mb-4">
            Product not found
          </h1>
          <p className="text-[var(--color-text-muted)] mb-6">
            The toy you're looking for doesn't exist.
          </p>
          <a
            href="/catalog"
            className="px-8 py-4 bg-[var(--color-primary)] text-white rounded-full font-semibold hover:opacity-90 transition-colors"
          >
            Browse Catalog
          </a>
        </div>
      </section>
    )
  }

  const firstImage =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images[0]
      : null

  return (
    <section className="py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <nav className="mb-8">
          <a
            href="/catalog"
            className="text-sm text-[var(--color-primary)] hover:underline flex items-center gap-1"
          >
            ← Back to Catalog
          </a>
        </nav>

        <div className="lg:grid lg:grid-cols-2 lg:gap-8">
          {/* Image gallery */}
          <div className="space-y-4 lg:col-span-1">
            {firstImage ? (
              <Image
                src={firstImage}
                alt={product.name}
                width={1200}
                height={1200}
                className="w-full h-64 object-cover rounded-2xl border border-[var(--color-border)]"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            ) : (
              <div className="w-full h-64 rounded-2xl bg-[var(--color-border)] flex items-center justify-center text-5xl">
                🧸
              </div>
            )}
            {Array.isArray(product.images) && product.images.length > 1 && (
              <div className="grid grid-cols-3 gap-3">
                {product.images.slice(1).map((img, i) => (
                  <Image
                    key={i}
                    src={img}
                    alt=""
                    width={300}
                    height={300}
                    className="w-full h-20 object-cover rounded-lg border border-[var(--color-border)] hover:opacity-80 transition-opacity cursor-pointer"
                    sizes="(max-width: 1024px) 33vw, 15vw"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Product info */}
          <div className="lg:col-span-1 space-y-6">
            <h1 className="text-3xl md:text-4xl font-heading text-[var(--color-primary)]">
              {product.name}
            </h1>
            {product.nameAr && (
              <p className="text-lg text-[var(--color-text-muted)]">{product.nameAr}</p>
            )}
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] text-sm text-[var(--color-text)]">
                {product.ageBracket}
              </span>
              <span className="px-3 py-1 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] text-sm text-[var(--color-text)]">
                {product.category}
              </span>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                product.stock === 'In Stock'
                  ? 'bg-green-100 text-green-700 border-green-200'
                  : product.stock === 'Low Stock'
                  ? 'bg-yellow-100 text-yellow-700 border-yellow-200'
                  : 'bg-red-100 text-red-700 border-red-200'
              }`}>
                {product.stock}
              </span>
            </div>
            <p className="text-2xl font-bold text-[var(--color-text)]">
              $ {product.price}
            </p>
            <p className="text-[var(--color-text-muted)] leading-relaxed">
              {product.description}
            </p>
            {product.details && (
              <div className="pt-4 border-t border-[var(--color-border)]">
                <p className="text-sm font-semibold text-[var(--color-primary)] mb-2">
                  Details
                </p>
                <p className="text-[var(--color-text-muted)] leading-relaxed">
                  {product.details}
                </p>
              </div>
            )}
            <div className="pt-6 space-y-3">
              <a
                href={`https://wa.me/96178702712?text=Hi%20Elona's%20Toys%2C%20I%20am%20interested%20in%20${encodeURIComponent(product.name)}%20(%24${product.price})`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full px-8 py-4 bg-[#F1C40F] text-black rounded-full font-bold text-center hover:opacity-90 transition-colors flex items-center justify-center gap-2"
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
