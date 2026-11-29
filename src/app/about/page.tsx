import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About Us',
  description: 'About Elona\'s Toys — your local toy & kids essentials store in Khaldeh, Lebanon.',
}

export default function About() {
  return (
    <section className="py-16 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-fredoka font-bold text-[var(--purple-primary)] mb-4">
            About Us
          </h1>
          <p className="text-lg text-[var(--ink-muted)]">
            Your local toy & kids essentials store in Khaldeh, Lebanon.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          <div className="space-y-6">
            <h2 className="text-2xl font-fredoka font-bold text-[var(--purple-primary)]">
              Our Story
            </h2>
            <p className="text-[var(--ink)] leading-relaxed">
              Elona&apos;s Toys is your one-stop kids store, bringing quality toys
              and essentials to families across Lebanon. From teddy bears to
              educational games, we handpick every item with care.
            </p>
            <h2 className="text-2xl font-fredoka font-bold text-[var(--purple-primary)] mt-8">
              Why Choose Us
            </h2>
            <ul className="space-y-4 text-[var(--ink)] leading-relaxed">
              <li className="flex items-start gap-3">
                <span className="text-[var(--purple-primary)]">✓</span>
                Quality toys you can trust
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[var(--purple-primary)]">✓</span>
                Delivery across Lebanon
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[var(--purple-primary)]">✓</span>
                Easy WhatsApp ordering
              </li>
            </ul>
          </div>

          <div className="card p-8 text-center">
            <span className="text-6xl mb-4 block">🧸</span>
            <h3 className="text-2xl font-fredoka font-bold text-[var(--purple-primary)] mb-2">
              Elona&apos;s Toys
            </h3>
            <p className="mb-4">
              Khaldeh, facing/beside Rammal Supermarket<br/>
              (QFPH+QQV, Khalde), Lebanon
            </p>
            <p className="mb-4">
              <strong>📞 +961 78 702 712</strong>
            </p>
            <p className="mb-6">Monday – Sunday, 9:00 AM – 9:30 PM</p>
            <a
              href="https://wa.me/96178702712"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-[var(--berry-accent)] text-white rounded-full font-semibold hover:bg-[var(--purple-dark)] transition-colors"
            >
              WhatsApp Us
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
