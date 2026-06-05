# vibe-do-list

A stylish, glassmorphism to-do app — built by a multi-agent team against a shared
[API contract](./CONTRACT.md).

- **Frontend** (`frontend/`): Vite + React + TypeScript + Tailwind + Framer Motion → http://localhost:5173
- **Backend** (`backend/`): Node + Hono + better-sqlite3 + Zod → http://localhost:8787

## Run it

```bash
./run.sh            # start both dev servers (installs deps on first run)
./run.sh --build    # build the frontend and serve a production preview
./run.sh --install  # (re)install dependencies for both apps, then exit
```

Then open http://localhost:5173. `Ctrl-C` stops both servers.

### Run a side on its own

```bash
cd backend  && npm install && npm run dev     # API on :8787
cd frontend && npm install && npm run dev     # UI  on :5173
```

## Features

Email/password auth (JWT), per-user todos with due dates, reminders, priorities,
and tags; search, filter, sort, pagination, bulk actions, and drag-to-reorder.
