import type { Priority } from "./schemas.js";

/** Public-facing user (no passwordHash). Mirrors CONTRACT.md `User`. */
export interface User {
  id: string;
  email: string;
  createdAt: string;
}

/** Public-facing todo. Mirrors CONTRACT.md `Todo`. */
export interface Todo {
  id: string;
  title: string;
  done: boolean;
  dueAt: string | null;
  remindAt: string | null;
  priority: Priority | null;
  tags: string[];
  position: number;
  createdAt: string;
  updatedAt: string;
}

/** Row shapes as stored in SQLite (booleans as 0/1, tags as JSON text). */
export interface UserRow {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface TodoRow {
  id: string;
  userId: string;
  title: string;
  done: number;
  dueAt: string | null;
  remindAt: string | null;
  priority: string | null;
  tags: string;
  position: number;
  createdAt: string;
  updatedAt: string;
}
