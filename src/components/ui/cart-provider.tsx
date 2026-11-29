'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

export interface CartItem {
  id: string
  name: string
  price: number
  image?: string | null
  qty: number
}

interface CartContextType {
  items: CartItem[]
  addItem: (item: Omit<CartItem, 'qty'> & { qty?: number }) => void
  removeItem: (id: string) => void
  setQty: (id: string, qty: number) => void
  clearCart: () => void
  itemCount: number
  total: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

const STORAGE_KEY = 'elonas-toys-cart'

function loadCart(): CartItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as CartItem[]) : []
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart())

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // ignore quota errors
    }
  }, [items])

  const addItem = useCallback(
    (item: Omit<CartItem, 'qty'> & { qty?: number }) => {
      setItems((prev: CartItem[]) => {
        const existing = prev.find((i: CartItem) => i.id === item.id)
        if (existing) {
          return prev.map((i: CartItem) =>
            i.id === item.id ? { ...i, qty: i.qty + (item.qty ?? 1) } : i,
          )
        }
        return [...prev, { ...item, qty: item.qty ?? 1 }]
      })
    },
    [],
  )

  const removeItem = useCallback((id: string) => {
    setItems((prev: CartItem[]) => prev.filter((i: CartItem) => i.id !== id))
  }, [])

  const setQty = useCallback((id: string, qty: number) => {
    if (qty <= 0) {
      removeItem(id)
      return
    }
    setItems((prev: CartItem[]) =>
      prev.map((i: CartItem) => (i.id === id ? { ...i, qty } : i)),
    )
  }, [removeItem])

  const clearCart = useCallback(() => setItems([]), [])

  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.qty, 0), [items])
  const total = useMemo(() => items.reduce((sum, i) => sum + i.price * i.qty, 0), [items])

  const value = useMemo(
    () => ({ items, addItem, removeItem, setQty, clearCart, itemCount, total }),
    [items, addItem, removeItem, setQty, clearCart, itemCount, total],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return ctx
}
