/**
 * Wire types — mirror ../CONTRACT.md exactly. Do not add fields the contract
 * does not define. Any shape change must go through the contract first.
 */

export type Priority = 'low' | 'medium' | 'high'

export interface User {
  id: string
  email: string
  createdAt: string
}

export interface Todo {
  id: string
  title: string
  done: boolean
  dueAt: string | null
  remindAt: string | null
  priority: Priority | null
  tags: string[]
  position: number
  createdAt: string
  updatedAt: string
}

export interface TodoList {
  items: Todo[]
  total: number
  limit: number
  offset: number
}

export interface CreateTodo {
  title: string
  dueAt?: string | null
  remindAt?: string | null
  priority?: Priority | null
  tags?: string[]
}

export interface UpdateTodo {
  title?: string
  done?: boolean
  dueAt?: string | null
  remindAt?: string | null
  priority?: Priority | null
  tags?: string[]
}

export interface BulkPatch {
  done?: boolean
  priority?: Priority | null
  tags?: string[]
}

export type TodoSort = 'createdAt' | 'dueAt' | 'priority' | 'position'
export type SortOrder = 'asc' | 'desc'

/** Query params for GET /todos. All optional. */
export interface TodoQuery {
  q?: string
  tag?: string
  priority?: Priority
  done?: boolean
  sort?: TodoSort
  order?: SortOrder
  limit?: number
  offset?: number
}

export interface AuthResponse {
  token: string
  user: User
}
