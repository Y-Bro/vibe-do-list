# Contract changelog

## 2026-06-05 — lead
- Added "v1 scope" section: pinned in-scope features (CRUD todos + toggle/edit, empty/loading/error UI) and explicit non-goals (auth, due dates, tags, pagination, etc.). No endpoint or type changes.

## 2026-06-05 — lead (v1 scope expansion)
- Promoted all former non-goals into v1: auth (email+password+JWT, multi-tenant), due dates, reminders (store-only), priorities, tags, search/filter/sort, pagination, bulk actions, drag-reorder.
- Todo type gained: dueAt, remindAt, priority, tags, position, updatedAt.
- GET /todos now returns TodoList envelope { items, total, limit, offset } (was bare Todo[]) and accepts q/tag/priority/done/sort/order/limit/offset.
- Added /auth/register, /auth/login, /auth/me; all /todos* now require Bearer JWT and are owner-scoped.
- Added /todos/bulk (PATCH, DELETE) and /todos/reorder.
- Reminder delivery explicitly OUT of scope (remindAt stored/displayed only).
