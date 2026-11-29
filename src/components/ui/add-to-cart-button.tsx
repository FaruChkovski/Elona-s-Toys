'use client'

import { useState } from 'react'
import { Check, ShoppingCart } from 'lucide-react'
import { useCart } from '@/components/ui/cart-provider'
import { Button, type ButtonProps } from '@/components/ui/button'

interface AddToCartButtonProps {
  id: string
  name: string
  price: number
  image?: string | null
  className?: string
  variant?: ButtonProps['variant']
  size?: ButtonProps['size']
}

export function AddToCartButton({
  id,
  name,
  price,
  image,
  className,
  variant = 'default',
  size = 'sm',
}: AddToCartButtonProps) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)

  const handleAdd = () => {
    addItem({ id, name, price, image })
    setAdded(true)
    setTimeout(() => setAdded(false), 1200)
  }

  return (
    <Button
      onClick={handleAdd}
      variant={added ? 'success' : variant}
      size={size}
      className={className}
      disabled={added}
      aria-label={`Add ${name} to cart`}
    >
      {added ? (
        <>
          <Check className="h-4 w-4" aria-hidden="true" /> Added to cart
          <span className="sr-only" role="status" aria-live="polite">
            {name} added to cart
          </span>
        </>
      ) : (
        <>
          <ShoppingCart className="h-4 w-4" aria-hidden="true" /> Add to Cart
        </>
      )}
    </Button>
  )
}
