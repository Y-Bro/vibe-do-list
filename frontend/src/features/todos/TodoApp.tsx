import { useCallback, useMemo, useState } from 'react'
import { CheckSquare, GripVertical, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/features/auth/context'
import type { TodoQuery } from '@/api/types'
import { AddTodo } from './AddTodo'
import { TodoList } from './TodoList'
import { ReorderableTodoList } from './ReorderableTodoList'
import { TodoToolbar } from './TodoToolbar'
import { Pagination } from './Pagination'
import { BulkActionBar } from './BulkActionBar'
import { useReorder, useTodos } from './queries'

const PAGE_SIZE = 20

const INITIAL_QUERY: TodoQuery = {
  sort: 'position',
  order: 'asc',
  limit: PAGE_SIZE,
  offset: 0,
}

export function TodoApp() {
  const { user, logout } = useAuth()
  const [query, setQuery] = useState<TodoQuery>(INITIAL_QUERY)
  const [selectMode, setSelectMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  // Any change other than paging resets to the first page so the user never
  // lands on an out-of-range offset after narrowing the result set. Any query
  // change (paging included) also clears the current selection — selected ids
  // can scroll out of view, and a bulk action must never touch hidden todos.
  function patchQuery(patch: Partial<TodoQuery>) {
    setQuery((prev) => {
      const isPaging = Object.keys(patch).length === 1 && 'offset' in patch
      return { ...prev, ...patch, offset: isPaging ? patch.offset! : 0 }
    })
    setSelectedIds(new Set())
    setSelectMode(false)
  }

  const todos = useTodos(query)
  const reorder = useReorder()
  const items = todos.data?.items ?? []
  const total = todos.data?.total ?? 0

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set())
    setSelectMode(false)
  }, [])

  // Drag-reorder only makes sense when the list shows the user's own order in
  // full: sort=position, no filters, and everything on one page.
  const hasFilters =
    query.q != null ||
    query.tag != null ||
    query.priority != null ||
    query.done != null
  const manualMode = useMemo(
    () =>
      query.sort === 'position' &&
      (query.order ?? 'asc') === 'asc' &&
      !hasFilters &&
      total <= (query.limit ?? PAGE_SIZE) &&
      !selectMode,
    [query, hasFilters, total, selectMode],
  )

  const showList = !todos.isPending && !todos.error && items.length > 0

  return (
    <div className="mx-auto max-w-2xl px-6 py-16 sm:py-24">
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-5xl font-semibold tracking-tighter text-transparent sm:text-6xl">
            Things
          </h1>
          <p className="mt-3 text-sm text-zinc-500">
            {user?.email}
            {todos.data ? (
              <>
                {' · '}
                <span className="tnum">{total}</span>{' '}
                {total === 1 ? 'item' : 'items'}
              </>
            ) : null}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={logout} className="shrink-0">
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </header>

      <div className="mt-12 space-y-8">
        <AddTodo />
        <TodoToolbar query={query} onChange={patchQuery} />

        <div className="space-y-4">
          {showList && (
            <div className="flex h-6 items-center justify-between px-1">
              <span className="text-xs text-zinc-600">
                {manualMode && (
                  <span className="inline-flex items-center gap-1.5">
                    <GripVertical className="h-3.5 w-3.5" />
                    Drag to reorder
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectMode((v) => !v)
                  setSelectedIds(new Set())
                }}
                className="inline-flex items-center gap-1.5 rounded-md text-xs text-zinc-400 outline-none transition-colors duration-150 hover:text-zinc-200 focus-visible:ring-2 focus-visible:ring-violet-400/60"
              >
                <CheckSquare className="h-3.5 w-3.5" />
                {selectMode ? 'Done selecting' : 'Select'}
              </button>
            </div>
          )}

          {manualMode && showList ? (
            <ReorderableTodoList
              items={items}
              onPersist={(orderedIds) => reorder.mutate(orderedIds)}
            />
          ) : (
            <TodoList
              todos={items}
              isLoading={todos.isPending}
              error={todos.error}
              onRetry={() => todos.refetch()}
              selectMode={selectMode}
              selectedIds={selectedIds}
              onToggleSelect={toggleSelect}
            />
          )}
        </div>

        <Pagination
          total={total}
          limit={query.limit ?? PAGE_SIZE}
          offset={query.offset ?? 0}
          onOffsetChange={(offset) => patchQuery({ offset })}
        />
      </div>

      <BulkActionBar
        selectedIds={[...selectedIds]}
        onClear={clearSelection}
      />
    </div>
  )
}
