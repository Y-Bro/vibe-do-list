import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CheckboxProps {
  checked: boolean
  onChange: () => void
  label: string
}

/** Round glass checkbox. Fills with the violet accent only when complete. */
export function Checkbox({ checked, onChange, label }: CheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border outline-none',
        'transition-[background-color,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
        'focus-visible:ring-2 focus-visible:ring-violet-400/60',
        checked
          ? 'border-violet-400/60 bg-violet-400/90'
          : 'border-white/20 bg-white/[0.03] hover:border-white/40',
      )}
    >
      <Check
        className={cn(
          'h-3.5 w-3.5 text-zinc-950 transition-opacity duration-200',
          checked ? 'opacity-100' : 'opacity-0',
        )}
        strokeWidth={3}
      />
    </button>
  )
}
