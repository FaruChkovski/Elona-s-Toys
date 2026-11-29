import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { BlurFade } from '@/components/motion-presets/BlurFade'
import { StaggerContainer } from '@/components/motion-presets/StaggerContainer'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'About Us — Elona\'s Toys',
  description:
    "Elona's Toys is your one-stop kids store in Khaldeh, Lebanon — right beside Rammal Supermarket. Quality toys for ages 0–12 Months through 9+ Years, delivered across Lebanon.",
}

const WHATSAPP_URL = 'https://wa.me/96178702712'
const INSTAGRAM_URL = 'https://www.instagram.com/elonastoys/'
const TIKTOK_URL = 'https://www.tiktok.com/@elonas.toys'
const MAPS_URL = 'https://maps.app.goo.gl/q7bAm5MAj171wZNE6'
const PHONE = '+961 78 702 712'
const ADDRESS_LINE = 'Khaldeh, facing/beside Rammal Supermarket'
const MAPS_PIN = '(QFPH+QQV, Khalde), Lebanon'
const HOURS = 'Monday – Sunday, 9:00 AM – 9:30 PM'

export default function About() {
  return (
    <section className="py-16 px-4">
      <BlurFade className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <div className="text-4xl mb-4">🧸</div>
          <h1 className="text-3xl md:text-4xl font-fredoka font-bold text-[var(--purple-primary)] mb-4">
            About Us
          </h1>
          <p className="text-lg text-[var(--ink-muted)] leading-relaxed">
            Elona\'s Toys is your one-stop kids store in Khaldeh, Lebanon — right beside Rammal Supermarket. We believe every child deserves toys that spark joy, imagination, and learning.
          </p>
          <p className="text-lg text-[var(--ink-muted)] leading-relaxed">
            From cuddly teddy bears to educational STEM kits, we handpick quality toys for ages 0–12 Months through 9+ Years. We deliver across Lebanon and accept Whish Money or Pay Upon Delivery.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="Button-whatsapp"
              data-whatsapp="true"
            >
              <Button size="sm" className="flex items-center gap-2 bg-[#25D366] hover:bg-[#128C7E]">
                <span>📱</span> Message on WhatsApp
              </Button>
            </a>
            <Link href="/catalog" className="Button-primary">
              <Button size="sm">Shop Now</Button>
            </Link>
          </div>
        </div>

        <StaggerContainer className="grid lg:grid-cols-2 gap-12">
          <div className="space-y-6">
            <h2 className="text-2xl font-fredoka font-bold text-[var(--purple-primary)]">
              Our Story
            </h2>
            <p className="text-[var(--ink)] leading-relaxed">
              Elona\'s Toys is your one-stop kids store, bringing quality toys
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
              Elona\'s Toys
            </h3>
            <p className="mb-4">
              {ADDRESS_LINE}<br />
              {MAPS_PIN}
            </p>
            <p className="mb-4">
              <strong>📞 {PHONE}</strong>
            </p>
            <p className="mb-6">{HOURS}</p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-[var(--berry-accent)] text-white rounded-full font-semibold hover:bg-[var(--purple-dark)] transition-colors w-full"
            >
              WhatsApp Us
            </a>
          </div>
        </StaggerContainer>

        {/* Instagram section */}
        <section id="instagram" className="mt-16 about-section">
          <h2 className="text-2xl font-fredoka font-bold text-[var(--purple-primary)] mb-3">
            📸 Follow Us on Instagram
          </h2>
          <p className="about-guide text-[var(--ink-muted)] leading-relaxed mb-6">
            See our toys in action — unboxings, playtime, new arrivals, and customer shoutouts. We post fresh videos daily with toys for ages 0–12 Months through 9+ Years.<br /><br />
            <strong>Guide:</strong> Tap "Open on Instagram" below, then hit Follow so you never miss a restock or special offer. Tag <strong>@elonastoys</strong> in your toy photos for a chance to be featured!
          </p>
          <div className="about-actions flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-instagram"
            >
              <Button size="sm" className="flex items-center gap-2 bg-[var(--ink)] hover:bg-[var(--ink-muted)]">
                <Image src="/icons/instagram.png" alt="Instagram" width={20} height={20} className="shrink-0" />
                Open on Instagram
              </Button>
            </a>
            <Link href="/catalog" className="btn btn-primary">
              <Button size="sm">Shop Now</Button>
            </Link>
          </div>
        </section>

        {/* TikTok section */}
        <section id="tiktok" className="mt-12 about-section">
          <h2 className="text-2xl font-fredoka font-bold text-[var(--purple-primary)] mb-3">
            🎵 Follow Us on TikTok
          </h2>
          <p className="about-guide text-[var(--ink-muted)] leading-relaxed mb-6">
            Short, fun videos of our best toys — squishies, dolls, ride-ons, STEM kits, and more. Watch kids play, see toy demos, and catch behind-the-scenes from Khaldeh.<br /><br />
            <strong>Guide:</strong> Tap "Open on TikTok" below, then Follow @elonas.toys. Like and comment on your favorite toys to let us know what to restock next!
          </p>
          <div className="about-actions flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={TIKTOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-tiktok"
            >
              <Button size="sm" className="flex items-center gap-2 bg-black hover:bg-[#0f0f0f]">
                <Image src="/icons/tiktok.png" alt="TikTok" width={20} height={20} className="shrink-0" />
                Open on TikTok
              </Button>
            </a>
            <Link href="/catalog" className="btn btn-primary">
              <Button size="sm">Shop Now</Button>
            </Link>
          </div>
        </section>

        {/* Location section */}
        <section id="location" className="mt-12 about-section">
          <h2 className="text-2xl font-fredoka font-bold text-[var(--purple-primary)] mb-3">
            🗺️ Visit Us in Khaldeh
          </h2>
          <p className="about-guide text-[var(--ink-muted)] leading-relaxed mb-6">
            Find us in Khaldeh, right beside Rammal Supermarket (QFPH+QQV, Khalde), Lebanon.<br /><br />
            <strong>Hours:</strong> {HOURS}<br />
            <strong>Phone:</strong> {PHONE}<br />
            <strong>Delivery:</strong> Available across Lebanon — Whish Money or Pay Upon Delivery.<br /><br />
            <strong>Guide:</strong> Tap "Open in Maps" below for turn-by-turn directions, or call ahead to check stock before you visit.
          </p>
          <div className="about-actions flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-accent"
            >
              <Button size="sm" className="flex items-center gap-2 bg-[var(--purple-primary)] hover:bg-[var(--purple-dark)]">
                <span>🗺️</span> Open in Google Maps
              </Button>
            </a>
            <Link href="/catalog" className="btn btn-primary">
              <Button size="sm">Shop Now</Button>
            </Link>
          </div>
        </section>
      </BlurFade>
    </section>
  )
}
