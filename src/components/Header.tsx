'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Menu, Moon, Sun, Mail, LogIn, User, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { onAuthStateChanged } from '@/lib/auth';
import { AuthModal } from '@/components/AuthModal';
import { CartDrawer } from '@/components/CartDrawer';
import { FloatingWhatsApp } from '@/components/FloatingWhatsApp';
import { StaggerContainer } from '@/components/motion-presets/StaggerContainer';
import { useCart } from '@/components/ui/cart-provider';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/catalog', label: 'Catalog' },
  { href: '/about', label: 'About Us' },
  { href: '/watchlist', label: 'Watchlist' },
  { href: '/delivery', label: 'Delivery Info' },
];

export function Header({ user: initialUser }: { user: { name?: string | null; email?: string | null } | null }) {
  const [user, setUser] = useState<{ name?: string | null; email?: string | null } | null>(initialUser);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const { itemCount } = useCart();

  useEffect(() => {
    const unsub = onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser ? { name: firebaseUser.displayName ?? undefined, email: firebaseUser.email ?? undefined } : null);
    });
    return () => unsub();
  }, []);

  return (
    <>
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
                <span className="font-heading text-xl font-bold">lona&apos;s Toys</span>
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
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setMenuOpen(false);
                  setAuthOpen(true);
                }}
                aria-label="Sign in"
              >
                {user ? <User className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setMenuOpen(!menuOpen)} aria-label="Open menu">
                <Menu className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCartOpen((c) => !c)}
                aria-label="View cart"
                className="relative"
              >
                <ShoppingCart className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute top-0 right-0 h-4 w-4 rounded-full bg-accent text-[var(--color-text)] text-[10px] flex items-center justify-center font-bold border border-[var(--color-border)]">
                    {itemCount > 9 ? '9+' : itemCount}
                  </span>
                )}
              </Button>
            </div>
          </div>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className={cn('md:hidden transition-all absolute top-full left-0 right-0 border-t border-[var(--color-border)] bg-[var(--color-surface)] max-h-[85dvh] overflow-y-auto', menuOpen ? '' : 'hidden')}
                onKeyDown={(e) => { if (e.key === 'Escape') setMenuOpen(false) }}
              >
                <StaggerContainer className="px-4 py-4 space-y-3">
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
                </StaggerContainer>
              </motion.div>
            )}
          </AnimatePresence>

          {cartOpen && <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />}
          <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
        </div>
      </header>
      <FloatingWhatsApp />
    </>
  );
}
