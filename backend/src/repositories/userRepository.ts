import type { DB } from "../db.js";
import type { User, UserRow } from "../types.js";

/**
 * All user persistence. Every query is a prepared statement with bound
 * parameters — no value is ever concatenated into SQL.
 */
export class UserRepository {
  private readonly insert;
  private readonly byId;
  private readonly byEmail;

  constructor(db: DB) {
    this.insert = db.prepare(
      `INSERT INTO users (id, email, passwordHash, createdAt)
       VALUES (@id, @email, @passwordHash, @createdAt)`,
    );
    this.byId = db.prepare(`SELECT * FROM users WHERE id = ?`);
    this.byEmail = db.prepare(`SELECT * FROM users WHERE email = ?`);
  }

  create(row: UserRow): void {
    this.insert.run(row);
  }

  findById(id: string): UserRow | undefined {
    return this.byId.get(id) as UserRow | undefined;
  }

  findByEmail(email: string): UserRow | undefined {
    return this.byEmail.get(email) as UserRow | undefined;
  }

  static toPublic(row: UserRow): User {
    return { id: row.id, email: row.email, createdAt: row.createdAt };
  }
}
