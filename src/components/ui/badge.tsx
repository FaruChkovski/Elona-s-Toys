import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-[var(--purple-primary)] text-white',
        secondary:
          'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--purple-primary)]',
        destructive:
          'border-[var(--sale-red)] bg-[var(--sale-red)]/20 text-[var(--sale-red)]',
        outline:
          'border-[var(--border)] bg-transparent text-[var(--ink-muted)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}
