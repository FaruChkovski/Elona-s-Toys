'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useCart } from '@/components/ui/cart-provider'
import { Button } from '@/components/ui/button'

interface AddToCartButtonProps {
  id: string
  name: string
  price: number
  image?: string | null
  className?: string
}

export function AddToCartButton({
  id,
  name,
  price,
  image,
  className,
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
      variant="default"
      size="sm"
      className={className}
      disabled={added}
    >
      {added ? (
        <>
          Added <span role="status" aria-live="polite">
            {name} added to cart
          </span>
        </>
      ) : (
        <>
          <Plus className="w-4 h-4 mr-2" /> Add to Cart
        </>
      )}
    </Button>
  )
}
