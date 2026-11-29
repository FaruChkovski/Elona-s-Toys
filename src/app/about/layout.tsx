import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'About Us — Elona\'s Toys',
  description:
    "Elona's Toys is your one-stop kids store in Khaldeh, Lebanon — right beside Rammal Supermarket. Quality toys for ages 0–12 Months through 9+ Years, delivered across Lebanon.",
}

export default function AboutLayout({ children }: { children: ReactNode }) {
  return children
}
