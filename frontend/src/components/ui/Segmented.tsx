import { cn } from '@/lib/utils'

export interface SegmentedOption<T extends string> {
  value: T
  label: string
}

interface SegmentedProps<T extends string> {
  label: string
  value: T
  options: SegmentedOption<T>[]
  onChange: (value: T) => void
}

/** Compact segmented control — a glass track with a single active segment.
 *  Used for filter and sort choices. The accent never appears here; the active
 *  segment is a neutral lift so the control stays quiet. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: SegmentedProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex rounded-2xl bg-white/[0.04] p-1 ring-1 ring-white/10"
    >
      {options.map((opt) => {
        const active = value === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'rounded-xl px-3 py-1 text-xs whitespace-nowrap outline-none',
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
