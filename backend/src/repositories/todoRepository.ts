import type { DB } from "../db.js";
import type { ListQuery } from "../schemas.js";
import type { Todo, TodoRow } from "../types.js";

/**
 * All todo persistence, always scoped to a `userId` so a user can never read or
 * mutate another user's rows. Filter/sort/pagination is the one place SQL is
 * assembled dynamically: column/direction tokens come from a fixed whitelist
 * (validated enums), and every *value* is still passed as a bound parameter.
 */

const SORT_COLUMNS: Record<ListQuery["sort"], string> = {
  createdAt: "createdAt",
  dueAt: "dueAt",
  priority: "priorityRank",
  position: "position",
};

// Map textual priority to a rank so ordering is meaningful (high first on desc).
const PRIORITY_RANK_SQL =
  "CASE priority WHEN 'high' THEN 3 WHEN 'medium' THEN 2 WHEN 'low' THEN 1 ELSE 0 END";

export class TodoRepository {
  private readonly insert;
  private readonly byId;
  private readonly del;
  private readonly maxPosition;
  private readonly setPosition;

  constructor(private readonly db: DB) {
    this.insert = db.prepare(
      `INSERT INTO todos
         (id, userId, title, done, dueAt, remindAt, priority, tags, position, createdAt, updatedAt)
       VALUES
         (@id, @userId, @title, @done, @dueAt, @remindAt, @priority, @tags, @position, @createdAt, @updatedAt)`,
    );
    this.byId = db.prepare(`SELECT * FROM todos WHERE id = ? AND userId = ?`);
    this.del = db.prepare(`DELETE FROM todos WHERE id = ? AND userId = ?`);
    this.maxPosition = db.prepare(
      `SELECT COALESCE(MAX(position), -1) AS maxPos FROM todos WHERE userId = ?`,
    );
    this.setPosition = db.prepare(
      `UPDATE todos SET position = @position, updatedAt = @updatedAt
       WHERE id = @id AND userId = @userId`,
    );
  }

  create(row: TodoRow): void {
    this.insert.run(row);
  }

  nextPosition(userId: string): number {
    const { maxPos } = this.maxPosition.get(userId) as { maxPos: number };
    return maxPos + 1;
  }

  findById(id: string, userId: string): TodoRow | undefined {
    return this.byId.get(id, userId) as TodoRow | undefined;
  }

  delete(id: string, userId: string): boolean {
    return this.del.run(id, userId).changes > 0;
  }

  /** Replace the mutable columns of an existing row in one statement. */
  update(row: TodoRow): void {
    this.db
      .prepare(
        `UPDATE todos SET
           title = @title, done = @done, dueAt = @dueAt, remindAt = @remindAt,
           priority = @priority, tags = @tags, updatedAt = @updatedAt
         WHERE id = @id AND userId = @userId`,
      )
      .run(row);
  }

  list(
    userId: string,
    query: ListQuery,
  ): { rows: TodoRow[]; total: number } {
    const where: string[] = ["userId = @userId"];
    const params: Record<string, unknown> = { userId };

    if (query.q !== undefined) {
      where.push("LOWER(title) LIKE @q");
      params.q = `%${query.q.toLowerCase()}%`;
    }
    if (query.priority !== undefined) {
      where.push("priority = @priority");
      params.priority = query.priority;
    }
    if (query.done !== undefined) {
      where.push("done = @done");
      params.done = query.done ? 1 : 0;
    }
    if (query.tag !== undefined) {
      // tags is a JSON array; match an exact element via json_each.
      where.push(
        "EXISTS (SELECT 1 FROM json_each(todos.tags) WHERE json_each.value = @tag)",
      );
      params.tag = query.tag;
    }

    const whereSql = where.join(" AND ");

    const total = (
      this.db
        .prepare(`SELECT COUNT(*) AS c FROM todos WHERE ${whereSql}`)
        .get(params) as { c: number }
    ).c;

    const sortCol = SORT_COLUMNS[query.sort];
    const dir = query.order === "asc" ? "ASC" : "DESC";
    const rows = this.db
      .prepare(
        `SELECT *, ${PRIORITY_RANK_SQL} AS priorityRank
         FROM todos
         WHERE ${whereSql}
         ORDER BY ${sortCol} ${dir}, createdAt DESC
         LIMIT @limit OFFSET @offset`,
      )
      .all({ ...params, limit: query.limit, offset: query.offset }) as TodoRow[];

    return { rows, total };
  }

  /** Bulk-apply a partial column set to many ids owned by the user. */
  bulkUpdate(
    userId: string,
    ids: string[],
    columns: Partial<Pick<TodoRow, "done" | "priority" | "tags">>,
    updatedAt: string,
  ): number {
    const sets: string[] = ["updatedAt = @updatedAt"];
    const params: Record<string, unknown> = { userId, updatedAt };
    if (columns.done !== undefined) {
      sets.push("done = @done");
      params.done = columns.done;
    }
    if (columns.priority !== undefined) {
      sets.push("priority = @priority");
      params.priority = columns.priority;
    }
    if (columns.tags !== undefined) {
      sets.push("tags = @tags");
      params.tags = columns.tags;
    }

    const placeholders = ids.map((_, i) => `@id${i}`);
    ids.forEach((id, i) => (params[`id${i}`] = id));

    const stmt = this.db.prepare(
      `UPDATE todos SET ${sets.join(", ")}
       WHERE userId = @userId AND id IN (${placeholders.join(", ")})`,
    );
    return stmt.run(params).changes;
  }

  bulkDelete(userId: string, ids: string[]): number {
    const placeholders = ids.map((_, i) => `@id${i}`);
    const params: Record<string, unknown> = { userId };
    ids.forEach((id, i) => (params[`id${i}`] = id));
    const stmt = this.db.prepare(
      `DELETE FROM todos
       WHERE userId = @userId AND id IN (${placeholders.join(", ")})`,
    );
    return stmt.run(params).changes;
  }

  /** Persist a new manual ordering. Runs in a transaction for atomicity. */
  reorder(userId: string, orderedIds: string[], updatedAt: string): void {
    const apply = this.db.transaction((ids: string[]) => {
      ids.forEach((id, index) => {
        this.setPosition.run({ id, userId, position: index, updatedAt });
      });
    });
    apply(orderedIds);
  }

  /** Owned todo ids in current manual order (position asc, then createdAt). */
  idsByPosition(userId: string): string[] {
    const rows = this.db
      .prepare(
        `SELECT id FROM todos WHERE userId = ? ORDER BY position ASC, createdAt ASC`,
      )
      .all(userId) as { id: string }[];
    return rows.map((r) => r.id);
  }

  static toPublic(row: TodoRow): Todo {
    return {
      id: row.id,
      title: row.title,
      done: row.done === 1,
      dueAt: row.dueAt,
      remindAt: row.remindAt,
      priority: (row.priority as Todo["priority"]) ?? null,
      tags: JSON.parse(row.tags) as string[],
      position: row.position,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }
}
