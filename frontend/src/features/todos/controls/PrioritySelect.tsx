import { cn } from '@/lib/utils'
import type { Priority } from '@/api/types'

const OPTIONS: { value: Priority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

interface PrioritySelectProps {
  value: Priority | null
  onChange: (value: Priority | null) => void
}

/** Segmented priority picker. Selecting the active value again clears it. */
export function PrioritySelect({ value, onChange }: PrioritySelectProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Priority"
      className="inline-flex rounded-2xl bg-white/[0.04] p-1 ring-1 ring-white/10"
    >
      {OPTIONS.map((opt) => {
        const active = value === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(active ? null : opt.value)}
            className={cn(
              'rounded-xl px-3 py-1 text-xs outline-none',
              'transition-[background-color,color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]',
              'focus-visible:ring-2 focus-visible:ring-violet-400/60',
              active
                ? 'bg-white/[0.1] text-zinc-100'
                : 'text-zinc-500 hover:text-zinc-300',
            )}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
