import type { Priority } from '@/api/types'

/** The editable attributes shared by create and edit forms. */
export interface TodoDraft {
  dueAt: string | null
  remindAt: string | null
  priority: Priority | null
  tags: string[]
}

export const emptyDraft: TodoDraft = {
  dueAt: null,
  remindAt: null,
  priority: null,
  tags: [],
}
