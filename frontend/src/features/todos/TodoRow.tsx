import { motion } from 'framer-motion'
import type { Todo } from '@/api/types'
import { TodoRowBody } from './TodoRowBody'

const EASE = [0.22, 1, 0.36, 1] as const

// Row enter — driven by the parent list's staggerChildren. The new-row spring
// (scale-from-0.96) also plays when a single todo is added.
const rowVariants = {
  initial: { opacity: 0, y: 8, scale: 0.96 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.3, ease: EASE },
  },
}

interface TodoRowProps {
  todo: Todo
  selectMode?: boolean
  selected?: boolean
  onToggleSelect?: () => void
}

export function TodoRow({ todo, selectMode, selected, onToggleSelect }: TodoRowProps) {
  return (
    <motion.li
      layout
      variants={rowVariants}
      exit={{
        opacity: 0,
        height: 0,
        marginTop: 0,
        scale: 0.98,
        transition: { duration: 0.3, ease: EASE },
      }}
      className="glass group overflow-hidden rounded-2xl px-5 py-4"
    >
      <TodoRowBody
        todo={todo}
        selectMode={selectMode}
        selected={selected}
        onToggleSelect={onToggleSelect}
      />
    </motion.li>
  )
}
