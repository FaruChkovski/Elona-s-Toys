'use client'

import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'motion/react'
import { BlurFade } from '@/components/motion-presets/BlurFade'
import { StaggerContainer } from '@/components/motion-presets/StaggerContainer'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'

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
    <section className="px-4 py-16">
      <BlurFade className="max-w-4xl mx-auto">
        {/* Hero intro */}
        <div className="flex flex-col lg:flex-row items-center gap-12 mb-16 text-center lg:text-left">
          <div className="lg:shrink-0">
            <motion.div
              animate={{
                y: [0, -20, 0],
                rotate: [0, 5, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="inline-block"
            >
              <Image
                src="/images/placeholder-bear.png"
                alt="Elona's Toys bear"
                width={300}
                height={250}
                className="drop-shadow-lg"
              />
            </motion.div>
          </div>
          <div className="flex-1">
            <h1 className="font-heading text-4xl md:text-5xl font-bold text-[var(--ink)] mb-4 tracking-tight">
              About Us
            </h1>
            <p className="text-lg text-[var(--ink-muted)] leading-relaxed">
              Elona&apos;s Toys is your one-stop kids store in Khaldeh, Lebanon — right beside Rammal
              Supermarket. We believe every child deserves toys that spark joy, imagination, and
              learning.
            </p>
            <p className="text-lg text-[var(--ink-muted)] leading-relaxed mt-4">
              From cuddly teddy bears to educational STEM kits, we handpick quality toys for ages
              0–12 Months through 9+ Years. We deliver across Lebanon and accept Whish Money or Pay
              Upon Delivery.
            </p>
          </div>
        </div>

        {/* Story + card side by side */}
        <StaggerContainer className="grid lg:grid-cols-2 gap-12 items-start">
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="font-heading text-2xl md:text-3xl font-bold text-[var(--purple-primary)] flex items-center gap-2">
                <span>✨</span> Our Story
              </h2>
              <p className="text-[var(--ink)] leading-relaxed">
                Elona&apos;s Toys is your one-stop kids store, bringing quality toys and essentials to
                families across Lebanon. From teddy bears to educational games, we handpick every
                item with care.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="font-heading text-2xl md:text-3xl font-bold text-[var(--purple-primary)] flex items-center gap-2">
                <span>🌟</span> Why Choose Us
              </h2>
              <ul className="space-y-3 text-[var(--ink)] leading-relaxed">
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
          </div>

          <Card className="p-8 text-center border-[var(--purple-primary)]/30 bg-[var(--surface-elevated)] shadow-[var(--shadow-purple)]">
            <div className="flex justify-center mb-4">
              <Image src="/images/placeholder-bear.png" alt="Elona's Toys bear" width={96} height={96} className="drop-shadow-lg" />
            </div>
            <CardTitle className="text-[var(--purple-primary)] mb-2">
              Elona&apos;s Toys
            </CardTitle>
            <p className="text-[var(--ink-muted)] mb-6">
              {ADDRESS_LINE}<br />
              {MAPS_PIN}
            </p>
            <p className="mb-4">
              <strong className="text-[var(--ink)]">📞 {PHONE}</strong>
            </p>
            <p className="mb-6 text-[var(--ink-muted)]">{HOURS}</p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full"
            >
              <Button size="lg" variant="default" className="w-full bg-[#25D366] hover:bg-[#128C7E] text-[#12071f] font-bold">
                📱 WhatsApp Us
              </Button>
            </a>
          </Card>
        </StaggerContainer>

        {/* Social sections */}
        <section id="instagram" className="mt-20 about-section">
          <SocialCard
            icon="📸"
            title="Follow Us on Instagram"
            iconColor="text-[var(--purple-primary)]"
            body={
              <>
                See our toys in action — unboxings, playtime, new arrivals, and customer shoutouts.
                We post fresh videos daily with toys for ages 0–12 Months through 9+ Years.
                <br /><br />
                <strong className="text-[var(--ink)]">Guide:</strong> Tap &quot;Open on Instagram&quot;
                below, then hit Follow so you never miss a restock or special offer. Tag{' '}
                <strong className="text-[var(--ink)]">@elonastoys</strong> in your toy photos for a
                chance to be featured!
              </>
            }
          >
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2"
            >
              <Button size="lg" variant="outline" className="px-6 py-3">
                <Image src="/icons/instagram.png" alt="Instagram" width={20} height={20} className="shrink-0 mr-2" />
                Open on Instagram
              </Button>
            </a>
            <Link href="/catalog" className="ml-auto">
              <Button size="lg" variant="default" className="px-6 py-3">
                🛍️ Shop Catalog
              </Button>
            </Link>
          </SocialCard>
        </section>

        <section id="tiktok" className="mt-12 about-section">
          <SocialCard
            icon="🎵"
            title="Follow Us on TikTok"
            iconColor="text-[var(--berry-accent)]"
            body={
              <>
                Short, fun videos of our best toys — squishies, dolls, ride-ons, STEM kits, and
                more. Watch kids play, see toy demos, and catch behind-the-scenes from Khaldeh.
                <br /><br />
                <strong className="text-[var(--ink)]">Guide:</strong> Tap &quot;Open on TikTok&quot; below,
                then Follow @elonas.toys. Like and comment on your favorite toys to let us know
                what to restock next!
              </>
            }
          >
            <a
              href={TIKTOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2"
            >
              <Button size="lg" variant="outline" className="px-6 py-3">
                <Image src="/icons/tiktok.png" alt="TikTok" width={20} height={20} className="shrink-0 mr-2" />
                Open on TikTok
              </Button>
            </a>
            <Link href="/catalog" className="ml-auto">
              <Button size="lg" variant="default" className="px-6 py-3">
                🛍️ Shop Catalog
              </Button>
            </Link>
          </SocialCard>
        </section>

        {/* Location section */}
        <section id="location" className="mt-12 about-section">
          <SocialCard
            icon="🗺️"
            title="Visit Us in Khaldeh"
            iconColor="text-[var(--gold)]"
            body={
              <>
                Find us in Khaldeh, right beside Rammal Supermarket (QFPH+QQV, Khalde), Lebanon.
                <br /><br />
                <strong className="text-[var(--ink)]">Hours:</strong> {HOURS}<br />
                <strong className="text-[var(--ink)]">Phone:</strong> {PHONE}<br />
                <strong className="text-[var(--ink)]">Delivery:</strong> Available across Lebanon{' '}
                — Whish Money or Pay Upon Delivery.<br /><br />
                <strong className="text-[var(--ink)]">Guide:</strong> Tap &quot;Open in Maps&quot; below for
                turn-by-turn directions, or call ahead to check stock before you visit.
              </>
            }
          >
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2"
            >
              <Button size="lg" variant="accent" className="px-6 py-3">
                <span>🗺️</span> Open in Google Maps
              </Button>
            </a>
            <Link href="/catalog" className="ml-auto">
              <Button size="lg" variant="default" className="px-6 py-3">
                🛍️ Shop Catalog
              </Button>
            </Link>
          </SocialCard>
        </section>
      </BlurFade>
    </section>
  )
}

interface SocialCardProps {
  icon: string
  title: string
  iconColor: string
  body: React.ReactNode
  children: React.ReactNode
}

function SocialCard({ icon, title, iconColor, body, children }: SocialCardProps) {
  return (
    <Card className="p-8 border-[var(--border)] bg-[var(--surface-card)] shadow-lg shadow-[var(--shadow-purple)]">
      <div className="flex items-center gap-3 mb-6">
        <span className={`${iconColor} text-3xl`}>{icon}</span>
        <h2 className="font-heading text-2xl font-bold text-[var(--ink)]">{title}</h2>
      </div>
      <p className="text-[var(--ink-muted)] leading-relaxed mb-8">{body}</p>
      <div className="flex flex-col sm:flex-row gap-3 justify-end">{children}</div>
    </Card>
  )
}
