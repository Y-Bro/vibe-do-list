import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

/*
  Glass input. Faint fill, hairline border, violet focus ring with a slow soft
  glow. Only the transition properties that change are animated.
*/
export const Input = forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'h-11 w-full rounded-2xl bg-white/[0.05] px-4 text-zinc-100 placeholder:text-zinc-500',
      'border border-white/10 outline-none',
      'transition-[box-shadow,border-color,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
      'focus:border-violet-400/40 focus:bg-white/[0.07]',
      'focus:shadow-[0_0_40px_rgba(167,139,250,0.15)]',
      className,
    )}
    {...props}
  />
))
Input.displayName = 'Input'
