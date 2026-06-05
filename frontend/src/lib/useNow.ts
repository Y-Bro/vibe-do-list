import { useEffect, useState } from 'react'

/** Current wall-clock time in ms, refreshed on an interval. Returns 0 until
 *  the first tick (just after mount) so reads stay out of the render path and
 *  components remain pure. Callers should treat 0 as "not yet known". */
export function useNow(intervalMs = 60_000): number {
  const [now, setNow] = useState(0)
  useEffect(() => {
    const tick = () => setNow(Date.now())
    const initial = setTimeout(tick, 0)
    const id = setInterval(tick, intervalMs)
    return () => {
      clearTimeout(initial)
      clearInterval(id)
    }
  }, [intervalMs])
  return now
}
