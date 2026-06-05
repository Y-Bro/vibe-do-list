import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, SlidersHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { useCreateTodo } from './queries'
import { TodoAttributesForm } from './controls/TodoAttributesForm'
import { emptyDraft, type TodoDraft } from './controls/draft'

const MAX_TITLE = 280
const EASE = [0.22, 1, 0.36, 1] as const

/** The visual anchor: a large glass field with a soft violet glow on focus.
 *  A details toggle reveals due/remind/priority/tags for richer todos. */
export function AddTodo() {
  const [title, setTitle] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [draft, setDraft] = useState<TodoDraft>(emptyDraft)
  const create = useCreateTodo()

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed || create.isPending) return
    create.mutate(
      {
        title: trimmed.slice(0, MAX_TITLE),
        dueAt: draft.dueAt,
        remindAt: draft.remindAt,
        priority: draft.priority,
        tags: draft.tags,
      },
      {
        onSuccess: () => {
          setTitle('')
          setDraft(emptyDraft)
          setExpanded(false)
        },
      },
    )
  }

  return (
    <form onSubmit={onSubmit}>
      <div
        className={cn(
          'glass rounded-3xl px-5 py-2',
          'transition-shadow duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          'focus-within:shadow-[0_0_40px_rgba(167,139,250,0.15)]',
        )}
      >
        <div className="flex items-center gap-3">
          <Plus className="h-5 w-5 shrink-0 text-zinc-500" />
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={MAX_TITLE}
            placeholder="Add something to do…"
            aria-label="Add a to-do"
            className="h-12 w-full bg-transparent text-lg text-zinc-100 placeholder:text-zinc-500 outline-none"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Details"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
            className={cn('shrink-0', expanded && 'text-violet-300')}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="overflow-hidden"
            >
              <div className="border-t border-white/10 px-1 py-5">
                <TodoAttributesForm
                  idPrefix="add"
                  draft={draft}
                  onChange={setDraft}
                />
                <div className="mt-5 flex justify-end">
                  <Button type="submit" variant="primary" size="sm">
                    Add to-do
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </form>
  )
}
