import { forwardRef } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

/*
  Buttons carry NO shadow by default. They earn a hairline ring on hover and
  a violet focus ring. Motion is a short, specified transition — never
  transition-all. Variants stay neutral; the accent appears only on `primary`.
*/
const button = cva(
  'inline-flex items-center justify-center gap-2 rounded-2xl text-sm font-medium ' +
    'outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ' +
    'focus-visible:ring-2 focus-visible:ring-violet-400/60 ' +
    'disabled:pointer-events-none disabled:opacity-40',
  {
    variants: {
      variant: {
        primary:
          'bg-violet-400/90 text-zinc-950 hover:bg-violet-300 font-semibold',
        glass:
          'bg-white/[0.06] text-zinc-100 ring-1 ring-white/10 hover:bg-white/[0.1]',
        ghost: 'text-zinc-300 hover:bg-white/[0.06] hover:text-zinc-100',
        danger:
          'text-rose-300/90 hover:bg-rose-500/10 hover:text-rose-200 ring-1 ring-transparent hover:ring-rose-400/20',
      },
      size: {
        sm: 'h-8 px-3',
        md: 'h-10 px-4',
        lg: 'h-12 px-6 text-base',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: { variant: 'glass', size: 'md' },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof button> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(button({ variant, size }), className)}
      {...props}
    />
  ),
)
Button.displayName = 'Button'
