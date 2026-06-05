import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from '@tanstack/react-query'
import {
  bulkDelete,
  bulkUpdate,
  createTodo,
  deleteTodo,
  listTodos,
  reorderTodos,
  updateTodo,
} from '@/api/todos'
import type {
  BulkPatch,
  CreateTodo,
  Todo,
  TodoList,
  TodoQuery,
  UpdateTodo,
} from '@/api/types'

/** Query-key factory. The list key carries the active filters so each
 *  distinct query (search/sort/page) is cached independently. */
export const todoKeys = {
  all: ['todos'] as const,
  list: (query: TodoQuery) => ['todos', 'list', query] as const,
}

export function useTodos(query: TodoQuery) {
  return useQuery({
    queryKey: todoKeys.list(query),
    queryFn: () => listTodos(query),
    placeholderData: (prev) => prev, // keep prior page visible while refetching
  })
}

/** Invalidate every cached todo list after a mutation. */
function useInvalidateTodos() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: todoKeys.all })
}

export function useCreateTodo() {
  const invalidate = useInvalidateTodos()
  return useMutation({
    mutationFn: (body: CreateTodo) => createTodo(body),
    onSuccess: invalidate,
  })
}

export function useUpdateTodo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: UpdateTodo }) =>
      updateTodo(id, patch),
    // Optimistically apply the patch so toggles/edits feel instant — but only
    // on lists where the patch can't change membership (no q/tag/priority/done
    // filter). Filtered lists could need the item added/removed, so we leave
    // them to the onSettled invalidation rather than risk a stale row.
    onMutate: async ({ id, patch }) => {
      await qc.cancelQueries({ queryKey: todoKeys.all })
      const snapshots = qc.getQueriesData<TodoList>({ queryKey: todoKeys.all })
      for (const [key, data] of snapshots) {
        if (!data || !canOptimisticallyPatch(key, patch)) continue
        qc.setQueryData<TodoList>(key, {
          ...data,
          items: data.items.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })
      }
      return { snapshots }
    },
    onError: (_err, _vars, ctx) => rollback(qc, ctx?.snapshots),
    onSettled: () => qc.invalidateQueries({ queryKey: todoKeys.all }),
  })
}

export function useDeleteTodo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteTodo(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: todoKeys.all })
      const snapshots = qc.getQueriesData<TodoList>({ queryKey: todoKeys.all })
      for (const [key, data] of snapshots) {
        if (!data) continue
        qc.setQueryData<TodoList>(key, {
          ...data,
          items: data.items.filter((t) => t.id !== id),
          total: Math.max(0, data.total - 1),
        })
      }
      return { snapshots }
    },
    onError: (_err, _id, ctx) => rollback(qc, ctx?.snapshots),
    onSettled: () => qc.invalidateQueries({ queryKey: todoKeys.all }),
  })
}

export function useBulkUpdate() {
  const invalidate = useInvalidateTodos()
  return useMutation({
    mutationFn: ({ ids, patch }: { ids: string[]; patch: BulkPatch }) =>
      bulkUpdate(ids, patch),
    onSuccess: invalidate,
  })
}

export function useBulkDelete() {
  const invalidate = useInvalidateTodos()
  return useMutation({
    mutationFn: (ids: string[]) => bulkDelete(ids),
    onSuccess: invalidate,
  })
}

export function useReorder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (orderedIds: string[]) => reorderTodos(orderedIds),
    // Optimistically reorder the position-sorted caches to match the dragged
    // order, snapshotting first. On error we roll back to the snapshot (so a
    // failed persist can't leave the visible order lying about server state);
    // onSettled we invalidate to reconcile with the authoritative order.
    onMutate: async (orderedIds) => {
      await qc.cancelQueries({ queryKey: todoKeys.all })
      const snapshots = qc.getQueriesData<TodoList>({ queryKey: todoKeys.all })
      const indexOf = new Map(orderedIds.map((id, i) => [id, i]))
      for (const [key, data] of snapshots) {
        if (!data) continue
        const query = key[2] as TodoQuery | undefined
        if ((query?.sort ?? 'createdAt') !== 'position') continue
        const items = [...data.items].sort(
          (a, b) =>
            (indexOf.get(a.id) ?? Infinity) - (indexOf.get(b.id) ?? Infinity),
        )
        qc.setQueryData<TodoList>(key, { ...data, items })
      }
      return { snapshots }
    },
    onError: (_err, _ids, ctx) => rollback(qc, ctx?.snapshots),
    onSettled: () => qc.invalidateQueries({ queryKey: todoKeys.all }),
  })
}

/** Whether an in-place optimistic patch is safe for a given cached list. We
 *  only patch when the result is guaranteed correct without a refetch:
 *   - no membership filter the patch could push the item in/out of
 *     (q/tag/priority/done),
 *   - the list's sort field is not one of the patched fields (else the row
 *     would sit in a now-wrong position until invalidation),
 *   - the list is the first page (offset 0) — a paginated slice can't be
 *     reasoned about in isolation.
 *  Everything else is left to the onSettled invalidation. */
function canOptimisticallyPatch(key: QueryKey, patch: UpdateTodo): boolean {
  const query = key[2] as TodoQuery | undefined
  if (!query) return true

  const hasMembershipFilter =
    query.q != null ||
    query.tag != null ||
    query.priority != null ||
    query.done != null
  if (hasMembershipFilter) return false

  if ((query.offset ?? 0) > 0) return false

  // Sort field touched by the patch → ordering would go stale.
  const sort = query.sort ?? 'createdAt'
  if (sort === 'priority' && 'priority' in patch) return false
  if (sort === 'dueAt' && 'dueAt' in patch) return false

  return true
}

type Snapshot = [QueryKey, TodoList | undefined]

function rollback(
  qc: ReturnType<typeof useQueryClient>,
  snapshots: Snapshot[] | undefined,
) {
  if (!snapshots) return
  for (const [key, data] of snapshots) qc.setQueryData(key, data)
}

export type { Todo }
