'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Menu, Moon, Sun, Mail, LogIn, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { onAuthStateChanged, logout } from '@/lib/auth'
import { AuthModal } from '@/components/AuthModal'

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/catalog', label: 'Catalog' },
  { href: '/about', label: 'About Us' },
  { href: '/watchlist', label: 'Watchlist' },
  { href: '/delivery', label: 'Delivery Info' },
]

export function Header({ user: initialUser }: { user: { name?: string | null; email?: string | null } | null }) {
  const [user, setUser] = useState<{ name?: string | null; email?: string | null } | null>(initialUser)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dark, setDark] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)

  useEffect(() => {
    const unsub = onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser ? { name: firebaseUser.displayName ?? undefined, email: firebaseUser.email ?? undefined } : null)
    })
    return () => unsub()
  }, [])

  const handleSignOut = async () => {
    await logout()
    setAuthOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]/80 backdrop-blur">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/images/logo.png"
                alt="Elona's Toys logo"
                width={1024}
                height={1024}
                className="w-10 h-10 object-cover"
              />
              <span className="text-2xl font-bold text-[var(--color-primary)] tracking-tighter">E</span>
              <span className="font-heading text-xl font-bold">lona's Toys</span>
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="hover:text-[var(--color-primary)] transition-colors">
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setDark((d) => !d)} aria-label="Toggle theme">
              {dark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </Button>
            <Link href="https://wa.me/96178702712" target="_blank" rel="noopener noreferrer" className="hidden sm:flex items-center gap-2 text-xs text-[var(--color-text-muted)] hover:text-[var(--color-primary)]">
              <Mail className="w-3 h-3" /> WhatsApp
            </Link>
            <Button variant="ghost" size="sm" onClick={() => setAuthOpen(true)} aria-label="Sign in">
              {user ? <User className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setMenuOpen(!menuOpen)} aria-label="Open menu">
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className={cn('md:hidden transition-all absolute top-full left-0 right-0 border-t border-[var(--color-border)] bg-[var(--color-surface)]', menuOpen ? 'block' : 'hidden')}>
          <div className="px-4 py-4 space-y-3">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="block px-4 py-2 rounded-lg hover:bg-accent/50 transition-colors" onClick={() => setMenuOpen(false)}>
                {n.label}
              </Link>
            ))}
            <div className="pt-4 border-t border-[var(--color-border)] flex gap-2">
              <Button variant="ghost" onClick={() => setDark((d) => !d)} className="flex-1">
                {dark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </Button>
              <Button variant="ghost" onClick={() => setMenuOpen(false)} className="flex-1">
                {user ? <User className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </div>

        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} user={user} />
      </div>
    </header>
  )
}
