'use client'

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react'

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
const EMPTY: WatchlistProduct[] = []

let snapshot: WatchlistProduct[] | null = null
const listeners = new Set<() => void>()

function read(): WatchlistProduct[] {
  if (typeof window === 'undefined') return EMPTY
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as WatchlistProduct[]) : EMPTY
  } catch {
    return EMPTY
  }
}

function getSnapshot(): WatchlistProduct[] {
  if (snapshot === null) snapshot = read()
  return snapshot
}

function getServerSnapshot(): WatchlistProduct[] {
  return EMPTY
}

function publish(next: WatchlistProduct[]) {
  snapshot = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore quota / privacy-mode errors
  }
  listeners.forEach((listener) => listener())
}

function onStorage(event: StorageEvent) {
  if (event.key === STORAGE_KEY || event.key === null) {
    snapshot = read()
    listeners.forEach((listener) => listener())
  }
}

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange)
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(onStoreChange)
    window.removeEventListener('storage', onStorage)
  }
}

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
  // The server renders an empty list and React swaps in the stored list after
  // hydration, so the home section and /watchlist page stay in sync.
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const toggle = useCallback((product: WatchlistProduct) => {
    const current = getSnapshot()
    publish(
      current.some((item) => item.id === product.id)
        ? current.filter((item) => item.id !== product.id)
        : [...current, product]
    )
  }, [])

  const remove = useCallback((id: string) => {
    publish(getSnapshot().filter((item) => item.id !== id))
  }, [])

  const clear = useCallback(() => publish(EMPTY), [])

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
