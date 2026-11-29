'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Globe,
  LogIn,
  Menu,
  Moon,
  Search,
  ShoppingCart,
  Sun,
  User,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'
import { onAuthStateChanged } from '@/lib/auth'
import { AuthModal } from '@/components/AuthModal'
import { CartDrawer } from '@/components/CartDrawer'
import { FloatingWhatsApp } from '@/components/FloatingWhatsApp'
import { useCart } from '@/components/ui/cart-provider'

const NAV_EN = [
  { href: '/', label: 'Home' },
  { href: '/catalog', label: 'Catalog' },
  { href: '/about', label: 'About Us' },
  { href: '/watchlist', label: 'Watchlist' },
  { href: '/delivery', label: 'Delivery Info' },
]

const NAV_AR = [
  { href: '/', label: 'الرئيسية' },
  { href: '/catalog', label: 'الكتالوج' },
  { href: '/about', label: 'من نحن' },
  { href: '/watchlist', label: 'المفضلة' },
  { href: '/delivery', label: 'معلومات التوصيل' },
]

type NavLink = (typeof NAV_EN)[number]
type Theme = 'dark' | 'light'

const THEME_KEY = 'elonas-toys-theme'

function subscribeToTheme(onChange: () => void) {
  window.addEventListener('storage', onChange)
  return () => window.removeEventListener('storage', onChange)
}

function getThemeSnapshot(): Theme {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'
}

function getServerThemeSnapshot(): Theme {
  return 'dark'
}

export function Header({ user: initialUser }: { user: { name?: string | null; email?: string | null } | null }) {
  const router = useRouter()
  const [user, setUser] = useState(initialUser)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const theme = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getServerThemeSnapshot)
  const dark = theme === 'dark'
  const [lang, setLang] = useState<'en' | 'ar'>('en')
  const [authOpen, setAuthOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const { itemCount } = useCart()

  useEffect(() => {
    const unsub = onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser ? { name: firebaseUser.displayName ?? undefined, email: firebaseUser.email ?? undefined } : null)
    })
    return () => unsub()
  }, [])

  useEffect(() => {
    let stored: Theme = 'dark'
    try {
      const value = window.localStorage.getItem(THEME_KEY)
      if (value === 'light' || value === 'dark') stored = value
    } catch {
      // keep the dark cosmic default
    }
    document.documentElement.setAttribute('data-theme', stored)
    window.dispatchEvent(new Event('storage'))
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const nav: NavLink[] = lang === 'ar' ? NAV_AR : NAV_EN

  const toggleTheme = () => {
    const next: Theme = dark ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', next)
    try {
      window.localStorage.setItem(THEME_KEY, next)
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new Event('storage'))
  }

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault()
    const term = query.trim()
    setSearchOpen(false)
    router.push(term ? `/catalog?search=${encodeURIComponent(term)}` : '/catalog')
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--header-bg)] backdrop-blur-md">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between gap-3">
            <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Elona's Toys home">
              <Image
                src="/images/logo.png"
                alt="Elona's Toys logo"
                width={1024}
                height={1024}
                className="h-10 w-10 rounded-full object-cover ring-2 ring-[var(--purple-primary)]/30"
              />
              <span className="font-fredoka text-xl font-bold tracking-tighter text-[var(--purple-soft)] sm:text-2xl">
                Elona&apos;s Toys
              </span>
            </Link>

            <nav aria-label="Main navigation" className="hidden items-center gap-6 text-sm font-plus-jakarta-sans md:flex">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-[var(--ink-muted)] transition-colors hover:text-[var(--purple-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-1 sm:gap-2">
              <Button variant="ghost" size="icon" onClick={() => setSearchOpen(true)} aria-label="Search toys">
                <Search className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle light and dark theme">
                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="hidden gap-1 px-2 text-xs sm:inline-flex"
                onClick={() => setLang((current) => (current === 'en' ? 'ar' : 'en'))}
                aria-label="Toggle language between English and Arabic"
              >
                <Globe className="h-4 w-4" />
                {lang === 'en' ? 'EN' : 'AR'}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setAuthOpen(true)}
                aria-label={user ? 'Account' : 'Sign in'}
              >
                {user ? <User className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCartOpen(true)}
                aria-label={`View cart, ${itemCount} items`}
                className="relative"
              >
                <ShoppingCart className="h-5 w-5" />
                {itemCount > 0 && (
                  <Badge className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--purple-primary)] px-1 text-[10px] text-white">
                    {itemCount > 9 ? '9+' : itemCount}
                  </Badge>
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setMenuOpen(true)}
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile navigation — shadcn Sheet */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="bg-[var(--header-bg)] backdrop-blur-xl">
          <SheetTitle className="mb-1 font-fredoka text-2xl text-[var(--purple-soft)]">
            Elona&apos;s Toys
          </SheetTitle>
          <SheetDescription className="mb-4">Explore the store</SheetDescription>
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-4 py-3 text-base font-medium text-[var(--ink)] transition-colors hover:bg-[var(--bg-tint)] hover:text-[var(--purple-primary)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
            <Button variant="outline" size="sm" onClick={toggleTheme} className="flex-1">
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {dark ? 'Light' : 'Dark'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => setLang((current) => (current === 'en' ? 'ar' : 'en'))}
            >
              <Globe className="h-4 w-4" />
              {lang === 'en' ? 'العربية' : 'English'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={() => {
                setMenuOpen(false)
                setAuthOpen(true)
              }}
            >
              {user ? <User className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
              {user ? 'Account' : 'Sign in'}
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Search — shadcn Sheet */}
      <Sheet open={searchOpen} onOpenChange={setSearchOpen}>
        <SheetContent side="top" className="mx-auto max-w-2xl rounded-b-2xl border-[var(--border)]">
          <SheetTitle className="font-fredoka text-2xl text-[var(--purple-soft)]">Search toys</SheetTitle>
          <SheetDescription>Find a toy by name, age, or category.</SheetDescription>
          <form onSubmit={submitSearch} className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="site-search" className="sr-only">Search toys</label>
            <input
              id="site-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="e.g. teddy bear, puzzles, 3–5 Years…"
              className="h-11 flex-1 rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-4 text-sm text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)] focus:ring-2 focus:ring-[var(--ring)]"
            />
            <Button type="submit" variant="default" className="shrink-0">
              <Search className="h-4 w-4" /> Search
            </Button>
            <Button type="button" variant="ghost" size="icon" onClick={() => setSearchOpen(false)} aria-label="Close search">
              <X className="h-4 w-4" />
            </Button>
          </form>
        </SheetContent>
      </Sheet>

      {cartOpen && <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />}
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      <FloatingWhatsApp />
    </>
  )
}
