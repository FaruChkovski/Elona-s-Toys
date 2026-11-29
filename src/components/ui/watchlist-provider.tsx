'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

export interface WatchlistProduct {
  id: string
  name: string
  price: number
  image?: string | null
  ageBracket?: string
}

interface WatchlistContextType {
  items: WatchlistProduct[]
  count: number
  isSaved: (id: string) => boolean
  toggle: (product: WatchlistProduct) => void
  remove: (id: string) => void
  clear: () => void
}

const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined)

const STORAGE_KEY = 'elonas-toys-watchlist'

function loadWatchlist(): WatchlistProduct[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as WatchlistProduct[]) : []
  } catch {
    return []
  }
}

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WatchlistProduct[]>(loadWatchlist)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // ignore quota / privacy-mode errors
    }
  }, [items])

  const toggle = useCallback((product: WatchlistProduct) => {
    setItems((prev) =>
      prev.some((item) => item.id === product.id)
        ? prev.filter((item) => item.id !== product.id)
        : [...prev, product]
    )
  }, [])

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const isSaved = useCallback((id: string) => items.some((item) => item.id === id), [items])

  const value = useMemo(
    () => ({ items, count: items.length, isSaved, toggle, remove, clear }),
    [items, isSaved, toggle, remove, clear]
  )

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>
}

export function useWatchlist() {
  const ctx = useContext(WatchlistContext)
  if (!ctx) throw new Error('useWatchlist must be used within a WatchlistProvider')
  return ctx
}
