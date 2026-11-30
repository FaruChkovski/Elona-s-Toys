'use client'

import { useEffect, useState } from 'react'
import { useTheme } from '@/components/ui/theme-provider'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Globe,
  Heart,
  LogIn,
  LogOut,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'
import { logout, onAuthStateChanged } from '@/lib/auth'
import { AuthModal } from '@/components/AuthModal'
import { CartDrawer } from '@/components/CartDrawer'
import { FloatingWhatsApp } from '@/components/FloatingWhatsApp'
import { WatchlistPanel } from '@/components/ui/watchlist-panel'
import { useCart } from '@/components/ui/cart-provider'
import { useWatchlist } from '@/components/ui/watchlist-provider'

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

export function Header({ user: initialUser }: { user: { name?: string | null; email?: string | null } | null }) {
  const router = useRouter()
  const [user, setUser] = useState(initialUser)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { resolvedMode, setTheme, activeTheme, forcedTheme } = useTheme()
  // Both SSR and the first client render assume the dark default; theme provider
  // re-renders with the stored theme once it resolves after hydration.
  const dark = resolvedMode !== 'light'
  const [lang, setLang] = useState<'en' | 'ar'>('en')
  const [authOpen, setAuthOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [watchlistOpen, setWatchlistOpen] = useState(false)
  const { itemCount } = useCart()
  const { count: watchlistCount } = useWatchlist()

  useEffect(() => {
    const unsub = onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser ? { name: firebaseUser.displayName ?? undefined, email: firebaseUser.email ?? undefined } : null)
    })
    return () => unsub()
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const nav: NavLink[] = lang === 'ar' ? NAV_AR : NAV_EN

  const toggleTheme = () => setTheme(dark ? 'light' : 'dark')

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault()
    const term = query.trim()
    setSearchOpen(false)
    router.push(term ? `/catalog?search=${encodeURIComponent(term)}` : '/catalog')
  }

  const handleSignOut = async () => {
    try {
      await logout()
    } finally {
      setWatchlistOpen(false)
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--header-bg)] backdrop-blur-md">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between gap-3">
            <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Elona's Toys home">
              <Image
                src={activeTheme?.assets?.logo ?? "/images/logo.png"}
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
              {!forcedTheme && (
                <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle light and dark theme">
                  {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </Button>
              )}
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
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button variant="ghost" size="icon" aria-label="Account">
                        <User className="h-4 w-4" />
                      </Button>
                    }
                  />
                  <DropdownMenuContent>
                    <DropdownMenuLabel>{user.name ?? user.email ?? 'Account'}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setWatchlistOpen(true)}>
                      <Heart className="h-4 w-4" />
                      My Watchlist
                      {watchlistCount > 0 && (
                        <Badge className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--purple-primary)] px-1.5 text-[10px] text-white">
                          {watchlistCount > 9 ? '9+' : watchlistCount}
                        </Badge>
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleSignOut} variant="destructive">
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setAuthOpen(true)}
                  aria-label="Sign in"
                >
                  <LogIn className="h-4 w-4" />
                </Button>
              )}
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
            {!forcedTheme && (
              <Button variant="outline" size="sm" onClick={toggleTheme} className="flex-1">
                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                {dark ? 'Light' : 'Dark'}
              </Button>
            )}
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
                if (user) {
                  setWatchlistOpen(true)
                } else {
                  setAuthOpen(true)
                }
              }}
            >
              {user ? <Heart className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
              {user ? 'My Watchlist' : 'Sign in'}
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
      <WatchlistPanel open={watchlistOpen} onClose={() => setWatchlistOpen(false)} />
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        user={user}
        onSignOut={handleSignOut}
      />
      <FloatingWhatsApp />
    </>
  )
}
