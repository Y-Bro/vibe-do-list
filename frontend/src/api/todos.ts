import { request } from './client'
import type {
  BulkPatch,
  CreateTodo,
  Todo,
  TodoList,
  TodoQuery,
  UpdateTodo,
} from './types'

export function listTodos(query: TodoQuery = {}) {
  return request<TodoList>('/todos', {
    query: {
      q: query.q,
      tag: query.tag,
      priority: query.priority,
      done: query.done,
      sort: query.sort,
      order: query.order,
      limit: query.limit,
      offset: query.offset,
    },
  })
}

export function getTodo(id: string) {
  return request<Todo>(`/todos/${id}`)
}

export function createTodo(body: CreateTodo) {
  return request<Todo>('/todos', { method: 'POST', body })
}

export function updateTodo(id: string, body: UpdateTodo) {
  return request<Todo>(`/todos/${id}`, { method: 'PATCH', body })
}

export function deleteTodo(id: string) {
  return request<{ ok: true }>(`/todos/${id}`, { method: 'DELETE' })
}

export function bulkUpdate(ids: string[], patch: BulkPatch) {
  return request<{ updated: number }>('/todos/bulk', {
    method: 'PATCH',
    body: { ids, patch },
  })
}

export function bulkDelete(ids: string[]) {
  return request<{ deleted: number }>('/todos/bulk', {
    method: 'DELETE',
    body: { ids },
  })
}

export function reorderTodos(orderedIds: string[]) {
  return request<{ ok: true }>('/todos/reorder', {
    method: 'PATCH',
    body: { orderedIds },
  })
}
