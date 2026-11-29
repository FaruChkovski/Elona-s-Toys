import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Normalize product image paths so Next <Image> always gets a root-relative
// URL. Remote DB stores some images as bare "assets/..." (no leading slash),
// which Next rejects as 400. Map anything non-absolute to /images/<file>.
export function imagePath(src?: string | null): string {
  if (!src) return '/images/placeholder-bear-card.png'
  if (src.startsWith('/') || src.startsWith('http')) return src
  const name = src.split('/').pop() ?? src
  return `/images/${name}`
}
