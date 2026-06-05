import { randomUUID } from "node:crypto";
import { badRequest, notFound } from "../errors.js";
import type { TodoRepository } from "../repositories/todoRepository.js";
import { TodoRepository as TodoRepo } from "../repositories/todoRepository.js";
import type {
  BulkPatch,
  CreateTodo,
  ListQuery,
  UpdateTodo,
} from "../schemas.js";
import type { Todo, TodoRow } from "../types.js";

/**
 * Todo business logic, always operating on behalf of a single authenticated
 * user. Ownership scoping is enforced here and in the repository (every query
 * carries the userId), so cross-user access fails as a clean 404.
 */
export class TodoService {
  constructor(private readonly todos: TodoRepository) {}

  create(userId: string, input: CreateTodo): Todo {
    const now = new Date().toISOString();
    const row: TodoRow = {
      id: randomUUID(),
      userId,
      title: input.title,
      done: 0,
      dueAt: input.dueAt ?? null,
      remindAt: input.remindAt ?? null,
      priority: input.priority ?? null,
      tags: JSON.stringify(input.tags ?? []),
      position: this.todos.nextPosition(userId),
      createdAt: now,
      updatedAt: now,
    };
    this.todos.create(row);
    return TodoRepo.toPublic(row);
  }

  get(userId: string, id: string): Todo {
    const row = this.todos.findById(id, userId);
    if (!row) throw notFound("Todo not found");
    return TodoRepo.toPublic(row);
  }

  list(userId: string, query: ListQuery): {
    items: Todo[];
    total: number;
    limit: number;
    offset: number;
  } {
    const { rows, total } = this.todos.list(userId, query);
    return {
      items: rows.map(TodoRepo.toPublic),
      total,
      limit: query.limit,
      offset: query.offset,
    };
  }

  update(userId: string, id: string, patch: UpdateTodo): Todo {
    const existing = this.todos.findById(id, userId);
    if (!existing) throw notFound("Todo not found");

    const next: TodoRow = {
      ...existing,
      title: patch.title ?? existing.title,
      done: patch.done !== undefined ? (patch.done ? 1 : 0) : existing.done,
      dueAt: patch.dueAt !== undefined ? patch.dueAt : existing.dueAt,
      remindAt:
        patch.remindAt !== undefined ? patch.remindAt : existing.remindAt,
      priority:
        patch.priority !== undefined ? patch.priority : existing.priority,
      tags: patch.tags !== undefined ? JSON.stringify(patch.tags) : existing.tags,
      updatedAt: new Date().toISOString(),
    };
    this.todos.update(next);
    return TodoRepo.toPublic(next);
  }

  delete(userId: string, id: string): void {
    if (!this.todos.delete(id, userId)) throw notFound("Todo not found");
  }

  bulkUpdate(userId: string, ids: string[], patch: BulkPatch): number {
    return this.todos.bulkUpdate(
      userId,
      ids,
      {
        ...(patch.done !== undefined ? { done: patch.done ? 1 : 0 } : {}),
        ...(patch.priority !== undefined ? { priority: patch.priority } : {}),
        ...(patch.tags !== undefined
          ? { tags: JSON.stringify(patch.tags) }
          : {}),
      },
      new Date().toISOString(),
    );
  }

  bulkDelete(userId: string, ids: string[]): number {
    return this.todos.bulkDelete(userId, ids);
  }

  reorder(userId: string, orderedIds: string[]): void {
    if (new Set(orderedIds).size !== orderedIds.length) {
      throw badRequest("orderedIds contains duplicates");
    }
    const currentOrder = this.todos.idsByPosition(userId);
    const owned = new Set(currentOrder);
    const unknown = orderedIds.filter((id) => !owned.has(id));
    if (unknown.length > 0) {
      throw badRequest("orderedIds contains ids not owned by the user");
    }

    // Renumber the *whole* list: requested ids first (in given order), then any
    // owned ids not mentioned, keeping their existing relative order. This keeps
    // positions unique and gap-free even when only a subset is supplied.
    const requested = new Set(orderedIds);
    const fullOrder = [
      ...orderedIds,
      ...currentOrder.filter((id) => !requested.has(id)),
    ];
    this.todos.reorder(userId, fullOrder, new Date().toISOString());
  }
}
