import { isoToLocalInput, localInputToIso } from '@/lib/datetime'
import { cn } from '@/lib/utils'

interface DateFieldProps {
  id: string
  label: string
  value: string | null
  onChange: (iso: string | null) => void
}

/** Glass-styled datetime-local that reads/writes ISO8601. */
export function DateField({ id, label, value, onChange }: DateFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-xs text-zinc-400">
        {label}
      </label>
      <input
        id={id}
        type="datetime-local"
        value={isoToLocalInput(value)}
        onChange={(e) => onChange(localInputToIso(e.target.value))}
        className={cn(
          'h-10 w-full rounded-2xl bg-white/[0.04] px-3 text-sm text-zinc-200',
          'border border-white/10 outline-none [color-scheme:dark]',
          'transition-[border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          'focus:border-violet-400/40 focus:shadow-[0_0_30px_rgba(167,139,250,0.12)]',
        )}
      />
    </div>
  )
}
