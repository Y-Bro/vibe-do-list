/**
 * Background atmospherics: large, blurred radial color blobs on a very dark
 * base to give the page depth. Twilight palette — deep blue, violet, faint
 * teal. Fixed behind all content, non-interactive, drifts slowly.
 */
export function Atmosphere() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div
        className="absolute -top-40 -left-32 h-[40rem] w-[40rem] rounded-full opacity-60 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at center, rgba(99,102,241,0.35), transparent 70%)',
          animation: 'drift-a 26s ease-in-out infinite alternate',
        }}
      />
      <div
        className="absolute top-1/3 -right-40 h-[44rem] w-[44rem] rounded-full opacity-50 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at center, rgba(167,139,250,0.30), transparent 70%)',
          animation: 'drift-b 32s ease-in-out infinite alternate',
        }}
      />
      <div
        className="absolute -bottom-48 left-1/4 h-[38rem] w-[38rem] rounded-full opacity-40 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at center, rgba(45,212,191,0.18), transparent 70%)',
          animation: 'drift-c 38s ease-in-out infinite alternate',
        }}
      />
      <style>{`
        @keyframes drift-a {
          from { transform: translate3d(0,0,0) scale(1); }
          to   { transform: translate3d(4rem,3rem,0) scale(1.08); }
        }
        @keyframes drift-b {
          from { transform: translate3d(0,0,0) scale(1); }
          to   { transform: translate3d(-5rem,2rem,0) scale(1.05); }
        }
        @keyframes drift-c {
          from { transform: translate3d(0,0,0) scale(1); }
          to   { transform: translate3d(3rem,-3rem,0) scale(1.1); }
        }
        @media (prefers-reduced-motion: reduce) {
          [aria-hidden] > div { animation: none !important; }
        }
      `}</style>
    </div>
  )
}
