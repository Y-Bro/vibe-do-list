import { AnimatePresence, motion } from 'framer-motion'
import { Check, RotateCcw, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { PrioritySelect } from './controls/PrioritySelect'
import { useBulkDelete, useBulkUpdate } from './queries'
import type { Priority } from '@/api/types'

const EASE = [0.22, 1, 0.36, 1] as const

interface BulkActionBarProps {
  selectedIds: string[]
  onClear: () => void
}

/** Floating action bar for the current selection. Fades calmly up from the
 *  bottom while any todos are selected. */
export function BulkActionBar({ selectedIds, onClear }: BulkActionBarProps) {
  const bulkUpdate = useBulkUpdate()
  const bulkDelete = useBulkDelete()
  const count = selectedIds.length
  const busy = bulkUpdate.isPending || bulkDelete.isPending

  function update(patch: { done?: boolean; priority?: Priority | null }) {
    bulkUpdate.mutate({ ids: selectedIds, patch })
  }

  function remove() {
    bulkDelete.mutate(selectedIds, { onSuccess: onClear })
  }

  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.25, ease: EASE }}
          className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-center px-6"
        >
          <div className="glass pointer-events-auto flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3">
            <span className="text-sm text-zinc-300">
              <span className="tnum">{count}</span> selected
            </span>

            <div className="h-5 w-px bg-white/10" />

            <Button
              variant="glass"
              size="sm"
              disabled={busy}
              onClick={() => update({ done: true })}
            >
              <Check className="h-4 w-4" />
              Done
            </Button>
            <Button
              variant="glass"
              size="sm"
              disabled={busy}
              onClick={() => update({ done: false })}
            >
              <RotateCcw className="h-4 w-4" />
              Active
            </Button>

            <PrioritySelect
              value={null}
              onChange={(priority) => update({ priority })}
            />

            <Button
              variant="danger"
              size="sm"
              disabled={busy}
              onClick={remove}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>

            <div className="h-5 w-px bg-white/10" />

            <Button
              variant="ghost"
              size="icon"
              aria-label="Clear selection"
              onClick={onClear}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
