import { useEffect, useState } from 'react'
import { ArrowDownNarrowWide, ArrowUpWideNarrow, Search, X } from 'lucide-react'
import { Segmented } from '@/components/ui/Segmented'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { useDebouncedValue } from '@/lib/useDebouncedValue'
import type { Priority, SortOrder, TodoQuery, TodoSort } from '@/api/types'

interface TodoToolbarProps {
  query: TodoQuery
  onChange: (patch: Partial<TodoQuery>) => void
}

const DONE_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'done', label: 'Done' },
] as const

const PRIORITY_OPTIONS = [
  { value: 'any', label: 'Any' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Med' },
  { value: 'high', label: 'High' },
] as const

const SORT_OPTIONS = [
  { value: 'position', label: 'Manual' },
  { value: 'createdAt', label: 'Created' },
  { value: 'dueAt', label: 'Due' },
  { value: 'priority', label: 'Priority' },
] as const

export function TodoToolbar({ query, onChange }: TodoToolbarProps) {
  // Local text mirrors the input; the debounced value drives the query so we
  // don't refetch on every keystroke.
  const [search, setSearch] = useState(query.q ?? '')
  const debounced = useDebouncedValue(search, 300)

  useEffect(() => {
    const next = debounced.trim() || undefined
    if (next !== query.q) onChange({ q: next })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  // Tag filter (exact tag match per CONTRACT.md `tag` param), debounced.
  const [tag, setTag] = useState(query.tag ?? '')
  const debouncedTag = useDebouncedValue(tag, 300)

  useEffect(() => {
    const next = debouncedTag.trim() || undefined
    if (next !== query.tag) onChange({ tag: next })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedTag])

  const doneValue = query.done === undefined ? 'all' : query.done ? 'done' : 'active'
  const order: SortOrder = query.order ?? 'desc'

  return (
    <div className="glass space-y-4 rounded-3xl p-5">
      <div className="flex items-center gap-3">
        <Search className="h-4 w-4 shrink-0 text-zinc-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search to-dos…"
          aria-label="Search to-dos"
          className="h-8 w-full bg-transparent text-zinc-100 placeholder:text-zinc-500 outline-none"
        />
        {search && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setSearch('')}
            className="rounded-md p-1 text-zinc-500 outline-none transition-colors duration-150 hover:text-zinc-200 focus-visible:ring-2 focus-visible:ring-violet-400/60"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-4">
        <Field label="Status">
          <Segmented
            label="Filter by status"
            value={doneValue}
            options={DONE_OPTIONS.map((o) => ({ ...o }))}
            onChange={(v) =>
              onChange({ done: v === 'all' ? undefined : v === 'done' })
            }
          />
        </Field>

        <Field label="Priority">
          <Segmented
            label="Filter by priority"
            value={query.priority ?? 'any'}
            options={PRIORITY_OPTIONS.map((o) => ({ ...o }))}
            onChange={(v) =>
              onChange({ priority: v === 'any' ? undefined : (v as Priority) })
            }
          />
        </Field>

        <Field label="Tag">
          <div className="flex items-center rounded-2xl bg-white/[0.04] px-2.5 ring-1 ring-white/10 transition-[box-shadow] duration-300 focus-within:ring-violet-400/40">
            <span className="text-xs text-zinc-600">#</span>
            <input
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="any"
              aria-label="Filter by tag"
              className="h-7 w-20 bg-transparent px-1 text-xs text-zinc-100 placeholder:text-zinc-600 outline-none"
            />
            {tag && (
              <button
                type="button"
                aria-label="Clear tag filter"
                onClick={() => setTag('')}
                className="rounded-md p-0.5 text-zinc-500 outline-none transition-colors duration-150 hover:text-zinc-200 focus-visible:ring-2 focus-visible:ring-violet-400/60"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </Field>

        <Field label="Sort">
          <div className="flex items-center gap-2">
            <Segmented
              label="Sort by"
              value={(query.sort ?? 'position') as TodoSort}
              options={SORT_OPTIONS.map((o) => ({ ...o }))}
              onChange={(v) => onChange({ sort: v as TodoSort })}
            />
            <Button
              variant="ghost"
              size="icon"
              aria-label={order === 'asc' ? 'Ascending' : 'Descending'}
              onClick={() => onChange({ order: order === 'asc' ? 'desc' : 'asc' })}
              className={cn('shrink-0')}
            >
              {order === 'asc' ? (
                <ArrowUpWideNarrow className="h-4 w-4" />
              ) : (
                <ArrowDownNarrowWide className="h-4 w-4" />
              )}
            </Button>
          </div>
        </Field>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-zinc-500">{label}</span>
      {children}
    </div>
  )
}
