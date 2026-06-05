import { AnimatePresence, motion } from 'framer-motion'
import { ListChecks } from 'lucide-react'
import { Skeleton } from '@/components/ui/Skeleton'
import { Button } from '@/components/ui/Button'
import { ApiError } from '@/api/client'
import type { Todo } from '@/api/types'
import { TodoRow } from './TodoRow'

const EASE = [0.22, 1, 0.36, 1] as const

interface TodoListProps {
  todos: Todo[]
  isLoading: boolean
  error: unknown
  onRetry: () => void
  selectMode?: boolean
  selectedIds?: Set<string>
  onToggleSelect?: (id: string) => void
}

export function TodoList({
  todos,
  isLoading,
  error,
  onRetry,
  selectMode = false,
  selectedIds,
  onToggleSelect,
}: TodoListProps) {
  if (isLoading) return <LoadingState />
  if (error) return <ErrorState error={error} onRetry={onRetry} />
  if (todos.length === 0) return <EmptyState />

  return (
    <motion.ul
      layout
      className="space-y-3"
      variants={listVariants}
      initial="initial"
      animate="animate"
    >
      <AnimatePresence initial={false} mode="popLayout">
        {todos.map((todo) => (
          <TodoRow
            key={todo.id}
            todo={todo}
            selectMode={selectMode}
            selected={selectedIds?.has(todo.id)}
            onToggleSelect={() => onToggleSelect?.(todo.id)}
          />
        ))}
      </AnimatePresence>
    </motion.ul>
  )
}

// Siblings fade/translate in staggered ~70ms apart on first paint.
const listVariants = {
  initial: {},
  animate: { transition: { staggerChildren: 0.07 } },
}

function LoadingState() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading to-dos">
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-[60px] rounded-2xl" />
      ))}
    </div>
  )
}

function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="flex flex-col items-center gap-4 py-24 text-center"
    >
      <div className="glass flex h-16 w-16 items-center justify-center rounded-2xl">
        <ListChecks className="h-7 w-7 text-zinc-400" />
      </div>
      <p className="text-lg text-zinc-400">Nothing here yet — and that's fine.</p>
    </motion.div>
  )
}

function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const message =
    error instanceof ApiError ? error.message : 'Could not load your list.'
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center">
      <p className="text-zinc-400">{message}</p>
      <Button variant="glass" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
