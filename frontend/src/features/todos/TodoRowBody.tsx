import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Pencil, Trash2 } from 'lucide-react'
import { Checkbox } from '@/components/ui/Checkbox'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { cn } from '@/lib/utils'
import type { Todo, UpdateTodo } from '@/api/types'
import { useDeleteTodo, useUpdateTodo } from './queries'
import { TodoMeta } from './TodoMeta'
import { TodoAttributesForm } from './controls/TodoAttributesForm'
import type { TodoDraft } from './controls/draft'

const EASE = [0.22, 1, 0.36, 1] as const

function draftFrom(todo: Todo): TodoDraft {
  return {
    dueAt: todo.dueAt,
    remindAt: todo.remindAt,
    priority: todo.priority,
    tags: todo.tags,
  }
}

interface TodoRowBodyProps {
  todo: Todo
  /** Selection (bulk) mode. */
  selectMode?: boolean
  selected?: boolean
  onToggleSelect?: () => void
  /** Drag handle node, rendered at the row's leading edge in reorder mode. */
  dragHandle?: React.ReactNode
}

/** The visible content of a todo row — shared by the animated list row and the
 *  draggable reorder row. Owns its own inline-edit state. */
export function TodoRowBody({
  todo,
  selectMode = false,
  selected = false,
  onToggleSelect,
  dragHandle,
}: TodoRowBodyProps) {
  const update = useUpdateTodo()
  const remove = useDeleteTodo()
  const [editing, setEditing] = useState(false)

  return (
    <>
      <div className="flex items-start gap-4">
        {dragHandle}

        {selectMode && (
          <div className="pt-0.5">
            <Checkbox
              checked={selected}
              onChange={() => onToggleSelect?.()}
              label={selected ? `Deselect "${todo.title}"` : `Select "${todo.title}"`}
            />
          </div>
        )}

        <div className="pt-0.5">
          <Checkbox
            checked={todo.done}
            onChange={() =>
              update.mutate({ id: todo.id, patch: { done: !todo.done } })
            }
            label={
              todo.done
                ? `Mark "${todo.title}" not done`
                : `Mark "${todo.title}" done`
            }
          />
        </div>

        <div className="min-w-0 flex-1">
          {/* Plain text — not a control. Double-click is a mouse convenience;
              keyboard users edit via the explicit Edit button. */}
          <div
            onDoubleClick={() => setEditing(true)}
            className="relative max-w-full cursor-default"
          >
            <span
              className={cn(
                'relative inline transition-colors duration-300',
                todo.done ? 'text-zinc-500' : 'text-zinc-100',
              )}
            >
              {todo.title}
              <span
                aria-hidden
                className={cn(
                  'absolute top-1/2 left-0 h-px w-full origin-left bg-zinc-500',
                  'transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  todo.done ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0',
                )}
              />
            </span>
          </div>
          <TodoMeta todo={todo} />
        </div>

        <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setEditing((v) => !v)}
            aria-label="Edit"
            aria-expanded={editing}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="danger"
            size="icon"
            onClick={() => remove.mutate(todo.id)}
            aria-label="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {editing && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="overflow-hidden"
          >
            <TodoEditor
              todo={todo}
              onCancel={() => setEditing(false)}
              onSave={(patch) => {
                update.mutate({ id: todo.id, patch })
                setEditing(false)
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

interface TodoEditorProps {
  todo: Todo
  onSave: (patch: UpdateTodo) => void
  onCancel: () => void
}

function TodoEditor({ todo, onSave, onCancel }: TodoEditorProps) {
  const [title, setTitle] = useState(todo.title)
  const [draft, setDraft] = useState<TodoDraft>(draftFrom(todo))

  function save() {
    const trimmed = title.trim()
    onSave({
      title: trimmed ? trimmed.slice(0, 280) : todo.title,
      dueAt: draft.dueAt,
      remindAt: draft.remindAt,
      priority: draft.priority,
      tags: draft.tags,
    })
  }

  return (
    <div className="mt-4 space-y-4 border-t border-white/10 pt-4">
      <div className="space-y-1.5">
        <label htmlFor={`title-${todo.id}`} className="text-xs text-zinc-400">
          Title
        </label>
        <Input
          id={`title-${todo.id}`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save()
            if (e.key === 'Escape') onCancel()
          }}
          maxLength={280}
        />
      </div>

      <TodoAttributesForm idPrefix={todo.id} draft={draft} onChange={setDraft} />

      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" size="sm" onClick={save}>
          Save
        </Button>
      </div>
    </div>
  )
}
