import { Bell, CalendarClock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDueLabel, isOverdue } from '@/lib/datetime'
import { useNow } from '@/lib/useNow'
import type { Priority, Todo } from '@/api/types'

/*
  One accent only (violet); everything else neutral. Priority is conveyed by
  a neutral dot whose brightness/weight rises with urgency — not by separate
  hues. Overdue is signalled with a brighter neutral, never a second accent.
*/
const PRIORITY_STYLE: Record<Priority, { dot: string; label: string }> = {
  low: { dot: 'bg-zinc-500/50', label: 'text-zinc-500' },
  medium: { dot: 'bg-zinc-300/70', label: 'text-zinc-400' },
  high: { dot: 'bg-zinc-100', label: 'text-zinc-300 font-medium' },
}

/** Compact, read-only attribute row shown under a todo's title. Renders
 *  nothing when the todo has no attributes set. */
export function TodoMeta({ todo }: { todo: Todo }) {
  const now = useNow()
  const hasMeta =
    todo.priority || todo.dueAt || todo.remindAt || todo.tags.length > 0
  if (!hasMeta) return null

  const overdue =
    todo.dueAt && !todo.done && now > 0 && isOverdue(todo.dueAt, now)

  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
      {todo.priority && (
        <span className="inline-flex items-center gap-1.5">
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full',
              PRIORITY_STYLE[todo.priority].dot,
            )}
          />
          <span className={PRIORITY_STYLE[todo.priority].label}>
            {todo.priority}
          </span>
        </span>
      )}

      {todo.dueAt && (
        <span
          className={cn(
            'inline-flex items-center gap-1',
            overdue ? 'text-zinc-200' : 'text-zinc-400',
          )}
        >
          <CalendarClock className="h-3 w-3" />
          {formatDueLabel(todo.dueAt)}
          {overdue && <span className="text-zinc-500">· overdue</span>}
        </span>
      )}

      {todo.remindAt && (
        <span
          className="inline-flex items-center gap-1 text-zinc-500"
          title="Reminder (stored only — no notification in v1)"
        >
          <Bell className="h-3 w-3" />
          {formatDueLabel(todo.remindAt)}
        </span>
      )}

      {todo.tags.map((tag) => (
        <span
          key={tag}
          className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-zinc-400"
        >
          #{tag}
        </span>
      ))}
    </div>
  )
}
