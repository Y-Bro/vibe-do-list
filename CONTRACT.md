# API Contract — single source of truth for FE ↔ BE

## v1 scope (lead-owned — build exactly this, no more)
In scope:
- Auth: email + password registration & login, stateless JWT, multi-tenant
  (every todo is owned by and scoped to a user).
- Todo CRUD: create, list, edit title, toggle done, delete.
- Todo attributes: due date, reminder time (stored only), priority, tags.
- List querying: text search, filter by tag/priority/done, sorting, pagination.
- Bulk actions: bulk update and bulk delete by id list.
- Manual ordering: drag-reorder via a persisted `position` field.
- UI: empty state + basic loading/error feedback.

Out of scope for v1 (do NOT build unless the contract is amended):
- Reminder DELIVERY (push/email/cron). `remindAt` is persisted and displayed
  only — no notification is actually sent in v1.
- Password reset, email verification, OAuth / social / magic-link login.
- Persistence beyond the single local SQLite file.
- Real-time sync / websockets, sharing todos between users, attachments.

## Base URL
http://localhost:8787

## Auth
- All `/todos*` endpoints require header `Authorization: Bearer <token>`.
- Token is a stateless JWT returned by register/login. Missing/invalid token → 401.
- Passwords are hashed (bcrypt or argon2) — never stored or returned in plaintext.

### Auth endpoints
- POST /auth/register  { email: string, password: string } → { token: string, user: User }
- POST /auth/login     { email: string, password: string } → { token: string, user: User }
- GET  /auth/me        → { user: User }            // requires Bearer token

## Todo endpoints (all require Bearer token; all scoped to the authed user)
- GET    /todos        → TodoList            // query params below
- POST   /todos        CreateTodo → Todo
- GET    /todos/:id    → Todo
- PATCH  /todos/:id    UpdateTodo → Todo
- DELETE /todos/:id    → { ok: true }
- PATCH  /todos/bulk   { ids: string[], patch: BulkPatch } → { updated: number }
- DELETE /todos/bulk   { ids: string[] } → { deleted: number }
- PATCH  /todos/reorder { orderedIds: string[] } → { ok: true }

### GET /todos query params (all optional)
- q        string    // case-insensitive substring match on title
- tag      string    // todos containing this tag
- priority "low" | "medium" | "high"
- done     "true" | "false"
- sort     "createdAt" | "dueAt" | "priority" | "position"   // default "createdAt"
- order    "asc" | "desc"                                     // default "desc"
- limit    number    // default 50, max 200
- offset   number    // default 0

## Types
type User = {
  id: string          // uuid
  email: string
  createdAt: string   // ISO8601
}

type Priority = "low" | "medium" | "high"

type Todo = {
  id: string          // uuid
  title: string
  done: boolean
  dueAt: string | null      // ISO8601
  remindAt: string | null   // ISO8601 (stored only, no delivery in v1)
  priority: Priority | null
  tags: string[]
  position: number          // integer; manual ordering, lower = higher in list
  createdAt: string         // ISO8601
  updatedAt: string         // ISO8601
}

type TodoList = {
  items: Todo[]
  total: number       // total matching the filters, ignoring limit/offset
  limit: number
  offset: number
}

type CreateTodo = {
  title: string                 // required, 1..280 chars
  dueAt?: string | null         // ISO8601
  remindAt?: string | null      // ISO8601
  priority?: Priority | null
  tags?: string[]               // each 1..40 chars
}

type UpdateTodo = {             // all optional; at least one required
  title?: string
  done?: boolean
  dueAt?: string | null
  remindAt?: string | null
  priority?: Priority | null
  tags?: string[]
}

type BulkPatch = {              // applied to every id in the list
  done?: boolean
  priority?: Priority | null
  tags?: string[]
}

## Conventions
- Errors return `{ error: string }` with the right HTTP status:
    400 validation failure · 401 missing/invalid token · 403 not owner
    · 404 not found · 409 conflict (e.g. email already registered) · 500 unexpected.
- New todos get the next `position` (appended to the end of the user's list).
- `updatedAt` changes on every successful mutation.
- CORS: allow `http://localhost:5173`.

## Rules
- Both agents MUST read this file before any change that touches request/response shape.
- Any change here requires a note in CHANGELOG-CONTRACT.md and a ping to the other side.
- The contract is lead-owned. Writers propose changes via .coord/ESCALATIONS.md.
