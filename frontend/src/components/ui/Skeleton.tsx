import { cn } from '@/lib/utils'

/** Subtle shimmer placeholder — used instead of loading spinners. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl bg-white/[0.04]',
        'after:absolute after:inset-0 after:-translate-x-full',
        'after:bg-gradient-to-r after:from-transparent after:via-white/[0.06] after:to-transparent',
        'after:animate-[shimmer_1.8s_infinite]',
        className,
      )}
    >
      <style>{`
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  )
}
