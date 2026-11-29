'use client';

import { useState } from 'react';
import { StaggerContainer } from '@/components/motion-presets/StaggerContainer';
import { SpringCard } from '@/components/motion-presets/SpringCard';

interface WatchlistItem {
  id: string;
  name: string;
  price: number;
}

export default function Watchlist() {
  const [items, setItems] = useState<WatchlistItem[]>([]);

  const toggleItem = (id: string, name: string, price: number) => {
    setItems((prev) => {
      const exists = prev.find((i) => i.id === id);
      if (exists) {
        return prev.filter((i) => i.id !== id);
      }
      return [...prev, { id, name, price }];
    });
  };

  return (
    <section className="py-16 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-heading text-[var(--color-primary)] mb-2">
            Your Watchlist
          </h1>
          <p className="text-[var(--color-text-muted)]">
            Save toys you love and get notified when they&apos;re on offer.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-20">
            <span className="text-6xl mb-6 block">💖</span>
            <h2 className="text-2xl font-heading text-[var(--color-primary)] mb-2">
              Your watchlist is empty
            </h2>
            <p className="text-[var(--color-text-muted)] mb-8">
              Browse the catalog and tap the heart to save toys.
            </p>
            <a
              href="/catalog"
              className="px-8 py-4 bg-[var(--color-primary)] text-white rounded-full font-semibold hover:opacity-90 transition-colors"
            >
              Browse Catalog
            </a>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center gap-2">
              <span className="font-semibold text-[var(--color-text)]">{items.length}</span>
              <span className="text-[var(--color-text-muted)]">saved toys</span>
            </div>
            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {items.map((item) => (
                <SpringCard
                  key={item.id}
                  className="card p-4 flex flex-col cursor-pointer"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => toggleItem(item.id, item.name, item.price)}
                >
                  <div className="w-full h-40 rounded-lg bg-[var(--color-border)] mb-4 flex items-center justify-center text-4xl">
                    🧸
                  </div>
                  <h3 className="text-lg font-heading text-[var(--color-primary)] mb-1 line-clamp-1">
                    {item.name}
                  </h3>
                  <p className="font-bold text-[var(--color-text)] mt-auto">
                    $ {item.price}
                  </p>
                </SpringCard>
              ))}
            </StaggerContainer>
            <button
              onClick={() => setItems([])}
              className="mt-8 px-6 py-3 border border-[var(--color-border)] rounded-lg text-[var(--color-text)] hover:bg-[var(--color-surface)] transition-colors"
            >
              Clear All
            </button>
          </>
        )}
      </div>
    </section>
  );
}
