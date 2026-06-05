import Database from "better-sqlite3";

/**
 * Owns the SQLite connection and the one-time schema migration.
 *
 * Per project conventions this module owns the connection. Prepared statements
 * live in the repositories (one repository per aggregate) so each follows the
 * single-responsibility principle; they all receive this `Database` via DI.
 */
export type DB = Database.Database;

export function createDb(file: string): DB {
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);
  return db;
}

function migrate(db: DB): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id           TEXT PRIMARY KEY,
      email        TEXT NOT NULL UNIQUE,
      passwordHash TEXT NOT NULL,
      createdAt    TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS todos (
      id        TEXT PRIMARY KEY,
      userId    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title     TEXT NOT NULL,
      done      INTEGER NOT NULL DEFAULT 0,
      dueAt     TEXT,
      remindAt  TEXT,
      priority  TEXT,
      tags      TEXT NOT NULL DEFAULT '[]',
      position  INTEGER NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_todos_user ON todos(userId);
    CREATE INDEX IF NOT EXISTS idx_todos_user_position ON todos(userId, position);
  `);
}
