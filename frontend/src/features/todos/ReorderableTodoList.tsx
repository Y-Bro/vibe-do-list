import { useState } from 'react'
import { Reorder, useDragControls } from 'framer-motion'
import { GripVertical } from 'lucide-react'
import type { Todo } from '@/api/types'
import { TodoRowBody } from './TodoRowBody'

interface ReorderableTodoListProps {
  items: Todo[]
  /** Persist the new id order (called once a drag settles). */
  onPersist: (orderedIds: string[]) => void
}

/** Manual drag-reorder list. Only used when the active sort is `position` with
 *  no filters, so the visible order is the user's own ordering. Local order is
 *  applied instantly; the new order is persisted when a drag settles.
 *
 *  We track only the ordered *ids* and look the todo data up fresh from `items`
 *  on every render, so toggling/editing a row (same ids, new data) shows the
 *  update immediately while the user's manual order is preserved. */
export function ReorderableTodoList({ items, onPersist }: ReorderableTodoListProps) {
  const byId = new Map(items.map((t) => [t.id, t]))
  // Order-sensitive signature of the server's list. We adopt the server order
  // whenever it changes — including after a reorder persist (optimistically
  // applied in useReorder, so this matches our drag with no flicker) and after
  // a failed reorder rolls the cache back. A drag in progress updates local
  // state only and leaves this key untouched until the persist resolves.
  const serverKey = items.map((t) => t.id).join(',')

  const [orderedIds, setOrderedIds] = useState(() => items.map((t) => t.id))
  const [syncedKey, setSyncedKey] = useState(serverKey)

  // Reconcile during render (React's endorsed pattern) when the server order
  // changes. Note we key on the id *sequence*, not the set — but row data is
  // always looked up fresh from `items` below, so toggling/editing a todo
  // (same sequence) updates the row without disturbing local order.
  if (serverKey !== syncedKey) {
    setOrderedIds(items.map((t) => t.id))
    setSyncedKey(serverKey)
  }

  return (
    <Reorder.Group
      axis="y"
      values={orderedIds}
      onReorder={setOrderedIds}
      className="space-y-3"
    >
      {orderedIds.map((id) => {
        const todo = byId.get(id)
        if (!todo) return null
        return (
          <ReorderRow
            key={id}
            id={id}
            todo={todo}
            onCommit={() => onPersist(orderedIds)}
          />
        )
      })}
    </Reorder.Group>
  )
}

function ReorderRow({
  id,
  todo,
  onCommit,
}: {
  id: string
  todo: Todo
  onCommit: () => void
}) {
  const controls = useDragControls()
  return (
    <Reorder.Item
      value={id}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onCommit}
      className="glass group overflow-hidden rounded-2xl px-5 py-4"
    >
      <TodoRowBody
        todo={todo}
        dragHandle={
          <button
            type="button"
            aria-label="Drag to reorder"
            onPointerDown={(e) => controls.start(e)}
            className="-ml-1 cursor-grab touch-none rounded-md p-1 text-zinc-600 outline-none transition-colors duration-150 hover:text-zinc-300 focus-visible:ring-2 focus-visible:ring-violet-400/60 active:cursor-grabbing"
          >
            <GripVertical className="h-4 w-4" />
          </button>
        }
      />
    </Reorder.Item>
  )
}
