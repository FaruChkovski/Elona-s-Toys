import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Delivery Info',
  description: 'Delivery info & payment methods (Whish Money / Pay Upon Delivery) for Elona\'s Toys, Khaldeh, Lebanon.',
}

export default function Delivery() {
  return (
    <section className="py-16 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-fredoka font-bold text-[var(--purple-primary)] mb-4">
            Delivery Info
          </h1>
          <p className="text-lg text-[var(--ink-muted)]">
            Everything you need to know about getting your toys delivered.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          <div className="space-y-8">
            <div className="card p-6">
              <h2 className="text-xl font-fredoka font-bold text-[var(--purple-primary)] mb-4">
                Delivery Areas
              </h2>
              <p className="text-[var(--ink)] leading-relaxed mb-4">
                We deliver across all of Lebanon — from Beirut to Tripoli,
                Sidon to Khaldeh, and everywhere in between.
              </p>
              <p className="text-sm text-[var(--ink-muted)]">
                Standard delivery times apply based on location.
              </p>
            </div>

            <div className="card p-6">
              <h2 className="text-xl font-fredoka font-bold text-[var(--purple-primary)] mb-4">
                Payment Methods
              </h2>
              <ul className="space-y-4 text-[var(--ink)]">
                <li className="flex items-start gap-3">
                  <span className="text-[var(--purple-primary)]">✓</span>
                  Whish Money (to +961 78 702 712)
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[var(--purple-primary)]">✓</span>
                  Pay Upon Delivery
                </li>
              </ul>
            </div>

            <div className="card p-6">
              <h2 className="text-xl font-fredoka font-bold text-[var(--purple-primary)] mb-4">
                Store Hours
              </h2>
              <p className="text-[var(--ink)] leading-relaxed">
                Monday – Sunday, 9:00 AM – 9:30 PM
              </p>
              <p className="mt-4 text-sm text-[var(--ink-muted)]">
                Orders placed outside hours will be confirmed the next morning.
              </p>
            </div>
          </div>

          <div className="card p-8 text-center">
            <span className="text-5xl mb-4 block">🚚</span>
            <h3 className="text-2xl font-fredoka font-bold text-[var(--purple-primary)] mb-2">
              Ready to order?
            </h3>
            <p className="text-[var(--ink-muted)] mb-6">
              Browse the catalog and check out via WhatsApp.
            </p>
            <a
              href="/catalog"
              className="px-8 py-4 bg-[var(--purple-primary)] text-white rounded-full font-semibold hover:bg-[var(--purple-dark)] transition-colors mb-4 block"
            >
              Browse Catalog
            </a>
            <a
              href="https://wa.me/96178702712"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-[var(--berry-accent)] text-white rounded-full font-semibold hover:bg-[var(--purple-dark)] transition-colors flex items-center justify-center gap-2 mx-auto"
            >
              💬 WhatsApp Us
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
