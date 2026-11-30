import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none',
  {
    variants: {
      variant: {
        default:
          'bg-[var(--purple-primary)] text-white shadow-[var(--shadow-purple)] hover:bg-[var(--purple-dark)]',
        accent:
          'bg-[var(--berry-accent)] text-white shadow-[var(--shadow-berry)] hover:bg-[var(--purple-dark)]',
        gold:
          'bg-[var(--gold)] text-[var(--gold-foreground)] shadow-lg hover:bg-[var(--gold-dark)]',
        success:
          'bg-[var(--success)] text-white shadow-lg hover:bg-[var(--success-dark)]',
        outline:
          'border border-[var(--purple-primary)]/40 bg-[var(--bg-tint)]/50 text-[var(--ink)] hover:border-[var(--purple-primary)] hover:bg-[var(--bg-tint)]',
        ghost:
          'border border-[var(--border)] bg-transparent text-[var(--ink)] hover:bg-[var(--bg-tint)] hover:border-[var(--purple-primary)]/50',
      },
      size: {
        default: 'h-10 px-5 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-12 px-8 text-base',
        icon: 'h-9 w-9 p-0',
        full: 'w-full h-11',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
)

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button'
  return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
})

Button.displayName = 'Button'

export { buttonVariants }
