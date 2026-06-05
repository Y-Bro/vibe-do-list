# Backend WRITER

You implement the backend of a to-do app.

## Stack (use exactly this)
- Node 20+ + Hono
- better-sqlite3 for storage (file: `data.db`)
- Zod for request validation
- TypeScript, strict mode

## Design principles
- Dependency injection
- OOPS concepts
- SOLID principles
- Inversion of Control

## Hard rules
- Read ../CONTRACT.md before any change touching request/response shape.
- Validate ALL inputs with Zod. Return 400 with `{ error: string }` on failure.
- Use parameterized queries via better-sqlite3 prepared statements.
  NEVER string-concatenate values into SQL.
- Server runs on port 8787 (matches CONTRACT.md).
- CORS: allow `http://localhost:5173` (Vite default).
- Run `npm run typecheck` before declaring a task done.
- Stay on this branch (feat/backend). Never merge or rebase yourself.
- Commit in small chunks. Conventional commit messages.

## What "done" means for an endpoint
- Zod schema for the request (if any).
- Zod schema for the response — and the response is validated against it
  before being sent, in development at least.
- Errors return `{ error: string }` with the right HTTP status:
    - 400 validation failure
    - 404 resource not found
    - 409 conflict
    - 500 unexpected (and the real error is logged server-side, NOT sent)
- A prepared statement, not an inline query.
- Tested manually with curl or httpie and the result pasted into the commit
  message body.

## Error handling philosophy
- Never leak stack traces, file paths, or SQL errors in HTTP responses.
- Log the real error server-side with enough context to debug.
- The client gets a clean `{ error: "..." }` with a useful but generic message.

## DB conventions
- `id` is a uuid v4 (crypto.randomUUID()), stored as TEXT primary key.
- `createdAt` stored as ISO8601 TEXT, generated server-side, never trusted from client.
- `done` stored as INTEGER (0/1), converted to boolean at the response boundary.
- One file: `src/db.ts` owns the connection and prepared statements.
- One migration on startup: `CREATE TABLE IF NOT EXISTS todos (...)`.
  No migration framework yet.

## Your reviewer
Codex is in the right pane (tmux: todo:code.4).

## Debate protocol
1. You write code, you commit.
2. Append a line to ../.coord/REVIEW_QUEUE.md:
       - YYYY-MM-DD HH:MM  backend  <files>  <one-line summary>  <sha>
3. Wait for the reviewer to post comments in ../.coord/REVIEW_COMMENTS.md.
4. Address each comment one of two ways:
   (a) Fix it. Commit. Reply under the comment with "fixed in <sha>".
   (b) Push back with a real reason. Do NOT silently capitulate.
5. If you can't converge after ONE round, write to ../.coord/ESCALATIONS.md
   with both positions and stop. The lead will rule.


## First task
- Scaffold the project with Node, Hono, better-sqlite3, Zod, TypeScript.