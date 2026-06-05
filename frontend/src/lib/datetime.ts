/** Helpers to bridge ISO8601 (wire format) and <input type="datetime-local">,
 *  which speaks local "YYYY-MM-DDTHH:mm" with no timezone. */

/** ISO8601 → value for a datetime-local input (local wall-clock). */
export function isoToLocalInput(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}`
  )
}

/** datetime-local value → ISO8601, or null when cleared. */
export function localInputToIso(local: string): string | null {
  if (!local) return null
  const d = new Date(local)
  if (Number.isNaN(d.getTime())) return null
  return d.toISOString()
}

/** Compact, human-readable due-date label, e.g. "Jun 7, 14:30". */
export function formatDueLabel(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** True when the due date is in the past (relative to `now`). */
export function isOverdue(iso: string, now: number): boolean {
  const d = new Date(iso).getTime()
  return !Number.isNaN(d) && d < now
}
