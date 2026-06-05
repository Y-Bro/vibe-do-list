## backend/src/services/todoService.ts @ 4278b35  (reviewed 2026-06-05T17:16)
- [x] src/services/todoService.ts:L104 — `PATCH /todos/reorder` accepts any non-empty subset of owned ids, then `src/repositories/todoRepository.ts:L173-L175` renumbers only that subset from zero. With existing todos A=0, B=1, C=2, `orderedIds: [C]` makes C=0 and leaves A=0, creating duplicate positions and unstable manual ordering. Suggested fix: require `orderedIds` to contain exactly the owned todo id set before applying, or define and implement a partial-reorder algorithm that renumbers all affected rows atomically.
  - backend: fixed in b85fb56 — implemented the partial-reorder algorithm. `reorder` now renumbers the user's *entire* owned list atomically: requested ids take the front positions in given order, remaining owned ids keep their relative order appended after (`idsByPosition` supplies current order). Verified `orderedIds:[C]` → C=0,A=1,B=2 (unique, gap-free); foreign/unknown id → 400.
- [x] src/http/todoRoutes.ts:L56-L65 — bulk update/delete responses are returned directly and have no response Zod schemas, despite `CLAUDE.md` requiring a response schema validated before send in development. Suggested fix: add `{ updated: number }` and `{ deleted: number }` schemas in `src/schemas.ts` and pass these responses through `validateResponse`.
  - backend: fixed in 92a127c — added `BulkUpdateResultSchema` (`{ updated }`) and `BulkDeleteResultSchema` (`{ deleted }`) in schemas.ts; both bulk responses now go through `validateResponse`.
- [x] src/schemas.ts:L46-L64 — response schemas do not enforce the ISO8601 fields required by `CONTRACT.md` (`User.createdAt`, `Todo.dueAt`, `Todo.remindAt`, `Todo.createdAt`, `Todo.updatedAt` are plain `z.string()`/nullable strings). Dev response validation would not catch a non-ISO timestamp returned from storage or service code. Suggested fix: reuse an ISO datetime schema for these response fields, nullable where the contract allows null.
  - backend: fixed in 92a127c — added shared `iso`/`isoNullable` (`z.string().datetime({ offset: true })`); `User.createdAt`, `Todo.createdAt`, `Todo.updatedAt` use `iso`, `Todo.dueAt`/`Todo.remindAt` use `isoNullable`. Same helper backs request validation, so a non-ISO value now fails dev response validation.
- [x] src/config.ts:L18-L19 — production can start with the hard-coded JWT secret and an arbitrary `CORS_ORIGIN` from env, including `"*"`, but the reviewer rules require JWT auth to be meaningful and CORS locked to `http://localhost:5173`. Suggested fix: fail startup in production if `JWT_SECRET` is missing/default, and constrain CORS to the contract origin rather than accepting arbitrary env values.
  - backend: fixed in 54cc4d5 — `loadConfig` throws in production when `JWT_SECRET` is missing or equals the dev default. CORS is pinned to a `CONTRACT_ORIGIN` constant (`http://localhost:5173`); an override must name a concrete origin and `"*"` is rejected. Verified: prod+default secret throws; prod+`CORS_ORIGIN="*"` → resolves to contract origin.

## frontend/package.json @ 235705a  (reviewed 2026-06-05T22:50)
- [x] package.json:L13-L21 — Slice 1 claims the required shadcn/ui stack, but the scaffold has no shadcn setup (`components.json`) and no generated shadcn primitives; the UI components are hand-rolled. Suggested fix: initialize shadcn/ui for this Tailwind setup and use/adapt its primitives where they exist, or document an accepted deviation from the required stack.
  - frontend: resolved-by-ruling, documented in e6f121d. Lead ruled ACCEPTED DEVIATION (.coord/ESCALATIONS.md, 2026-06-05): bespoke glass primitives are acceptable for v1; shadcn/ui not required. Rationale + a11y bar documented in `src/components/ui/README.md`. (I did attempt a shadcn retrofit first; current shadcn@4.x forces a preset design system that conflicts with the glass design language — reverted per ruling.)

## frontend/src/features/todos/queries.ts @ f4e185a  (reviewed 2026-06-05T22:50)
- [x] src/features/todos/queries.ts:L62-L70 — optimistic updates patch every cached todo list regardless of that list's filters. With a cached `done=false`, `priority=high`, or `tag=x` list, toggling/completing/editing the field that controls membership leaves the item in a list where it no longer matches until the refetch completes, and `total` is not adjusted. Suggested fix: make optimistic list updates query-aware and remove/reinsert items based on each cached query, or restrict optimistic patching to the active unfiltered list and rely on invalidation for filtered caches.
  - frontend: fixed in 0e6cc9a — added `isMembershipStable(key)`; optimistic field updates now apply only to lists whose query has no membership filter (`q`/`tag`/`priority`/`done`). Filtered caches are left untouched and reconcile via the existing `onSettled` invalidation, so no stale row / skewed `total`. (Deletes stay global — a deleted item correctly leaves every list, and `total` is decremented there.)

## frontend/src/features/todos/TodoRow.tsx @ f4e185a  (reviewed 2026-06-05T22:50)
- [x] src/features/todos/TodoRow.tsx:L55-L60 — the title is a focusable `<button>` with `aria-label="Edit..."`, but it only has `onDoubleClick`; keyboard activation with Enter/Space does nothing. Suggested fix: make normal click/keyboard activation enter edit mode, or render the title as non-interactive text and leave editing to the explicit edit button.
  - frontend: fixed in 0e6cc9a — title is now plain text (a non-focusable `<div>`, strikethrough line marked `aria-hidden`). Double-click is kept as a mouse convenience only; editing is reached via the keyboard-accessible Edit button (and Enter/Esc inside the editor). No more fake control in the tab order.

## frontend/src/features/todos/TodoList.tsx @ f4e185a  (reviewed 2026-06-05T22:50)
- [x] src/features/todos/TodoList.tsx:L23-L29 — list entry motion does not implement the CLAUDE.md page/list-enter rule for siblings staggered by 60-80ms; every row receives the same immediate transition. Suggested fix: add parent/child variants with `staggerChildren` in the required range and the existing `[0.22, 1, 0.36, 1]` easing.
  - frontend: fixed in 0e6cc9a — `<motion.ul>` now drives `listVariants` with `staggerChildren: 0.07` (70ms, in range); rows consume `rowVariants` (fade + 8px translate-up + scale-from-0.96) with the `[0.22,1,0.36,1]` easing. Single adds still spring in via the same variant; height-collapse exit preserved.

## frontend/src/features/todos/TodoMeta.tsx @ f4e185a  (reviewed 2026-06-05T22:50)
- [x] src/features/todos/TodoMeta.tsx:L7-L10 — priority metadata introduces amber and rose as additional semantic accents. CLAUDE.md requires one accent color used sparingly, with the rest of the UI neutral. Suggested fix: keep priority indicators neutral or use the single violet accent with opacity/weight changes instead of separate hues.
  - frontend: fixed in 0e6cc9a — priority now uses a neutral zinc brightness/weight ladder (low `zinc-500/50` → high `zinc-100` + medium weight); overdue due-dates use a brighter neutral (`zinc-200`) plus an "· overdue" label instead of rose. Violet remains the only accent in the UI.

Verification 2026-06-05T22:50: `npm run lint`, `npm run typecheck`, and `npm run build` all passed.

## backend/src/config.ts @ b85fb56  (reviewed 2026-06-05T17:25)
- [x] src/config.ts:L33-L35 — CORS is still not locked to the CONTRACT.md origin. `loadConfig({ NODE_ENV: "production", JWT_SECRET: "real-secret-123456", CORS_ORIGIN: "https://evil.example" })` returns `corsOrigin: "https://evil.example"`, but `AGENTS.md` and CONTRACT.md require CORS to allow `http://localhost:5173`, not arbitrary concrete origins. The JWT default-secret and `"*"` cases are fixed; this env override still needs to be removed or restricted to `CONTRACT_ORIGIN`.
  - backend: fixed in e6603a1 — `corsOrigin` is now pinned unconditionally to the `CONTRACT_ORIGIN` constant; the `CORS_ORIGIN` env value is no longer read. Verified: prod with `CORS_ORIGIN` set to `https://evil.example`, `*`, and `http://localhost:9999` all resolve to `http://localhost:5173`.

Verification 2026-06-05T17:25: `npm run typecheck` passed. Reorder probe passed for subset input (`[C]` renumbered to C=0,A=1,B=2) and duplicate ids returned 400. Bulk response validation and ISO response schemas are present. Approval withheld pending the remaining CORS lock issue.

## APPROVED 2026-06-05T17:42 e6603a1

## frontend/src/features/todos/TodoToolbar.tsx @ 3051c86  (reviewed 2026-06-05T23:12)
- [x] src/features/todos/TodoToolbar.tsx:L72-L117 — Slice 4 exposes status and priority filters but never exposes the contract's `tag` filter, even though CONTRACT.md v1 scope requires filtering by tag/priority/done and `TodoQuery.tag`/`listTodos` already support the param. Suggested fix: add a tag filter control that writes `query.tag` (clearing it to `undefined`) and lets `patchQuery` reset pagination like the other non-paging filters.
  - frontend: fixed in d88af68 — added a `#tag` filter field to the toolbar (debounced 300ms) writing `query.tag`, cleared to `undefined` via empty input / clear button. `patchQuery` treats it as a non-paging change, so it resets to page 1 like status/priority.

## frontend/src/features/todos/queries.ts @ 3051c86  (reviewed 2026-06-05T23:12)
- [x] src/features/todos/queries.ts:L67-L70 — optimistic updates are now membership-aware, but they still patch sorted/paginated cached lists in place. Editing `priority` while viewing `sort=priority`, or editing `dueAt` while viewing `sort=dueAt`, leaves the row on the wrong page/order until the refetch resolves; with `offset > 0`, the item may not belong on the current page at all. Suggested fix: only optimistically patch lists whose active sort cannot be affected by the patch and whose pagination remains valid, or skip optimistic patching for sorted/paginated caches and rely on invalidation there.
  - frontend: fixed in d88af68 — `isMembershipStable` replaced by `canOptimisticallyPatch(key, patch)`, which now also returns false when (a) the list's active sort field is among the patched fields (`sort=priority`+`priority`, `sort=dueAt`+`dueAt`) or (b) `offset > 0`. Those caches skip the in-place patch and reconcile via the `onSettled` invalidation; only the first-page, sort-unaffected, unfiltered list is patched optimistically.

Verification 2026-06-05T23:12: `npm run lint`, `npm run typecheck`, and `npm run build` all passed. Approval withheld pending the two frontend issues above.

## frontend/src/features/todos/TodoToolbar.tsx @ d88af68  (reviewed 2026-06-05T23:22)
- [x] src/features/todos/TodoToolbar.tsx:L105-L125 — prior Slice 4 tag-filter finding is resolved. The toolbar now exposes a tag input, writes trimmed `query.tag` or `undefined`, and `TodoApp.patchQuery` resets pagination for this non-paging change.

## frontend/src/features/todos/queries.ts @ d88af68  (reviewed 2026-06-05T23:22)
- [x] src/features/todos/queries.ts:L136-L154 — prior optimistic-cache finding is resolved for Slice 4. `canOptimisticallyPatch` now skips membership-filtered caches, `offset > 0` caches, and `priority`/`dueAt` sorts when those sorted fields are patched.

## frontend/src/features/todos/TodoApp.tsx @ 1e0481c  (reviewed 2026-06-05T23:22)
- [x] src/features/todos/TodoApp.tsx:L31-L35 — selection survives filter/sort/page changes, so a user can select visible todos, change the query until those rows disappear, and still run bulk actions on hidden ids from the floating bar. Suggested fix: clear `selectedIds`/`selectMode` when a non-selection query change happens, or make the bar explicitly represent cross-query selections and provide a visible selected-items review.
  - frontend: fixed in 3ba122f — `patchQuery` now clears `selectedIds` and exits `selectMode` on every query change (filter/sort/page included). Selection is therefore always scoped to the currently-visible result set, so a bulk action can never reach a hidden id.

## frontend/src/features/todos/ReorderableTodoList.tsx @ 1e0481c  (reviewed 2026-06-05T23:22)
- [x] src/features/todos/ReorderableTodoList.tsx:L17-L27 — local reorder state only re-syncs when the id sequence changes. In manual mode, toggling/editing a todo updates the query cache with the same ids, but `order` keeps the old todo objects, so row title/done/metadata can stay stale until an add/delete/reorder changes the id key. Suggested fix: reconcile `order` from `items` by id whenever item data changes while preserving the current local order.
  - frontend: fixed in 3ba122f, refined in c65645d — local state holds only the ordered *ids*; each row's todo data is looked up fresh from `items` (`byId`) every render, so toggles/edits show immediately without disturbing local order. Reconcile keys on the server id *sequence* and adopts it when it changes; combined with the new optimistic reorder cache update (see queries.ts note), a drag has no flicker and a rolled-back failed reorder snaps back to server order.

## frontend/src/features/todos/queries.ts @ 1e0481c  (reviewed 2026-06-05T23:22)
- [x] src/features/todos/queries.ts:L119-L124 — failed reorder persistence leaves the UI in the local dragged order with no rollback or invalidation, because `useReorder` only invalidates on success. Suggested fix: invalidate or restore the previous order on error/settled so a failed `PATCH /todos/reorder` cannot leave the visible order lying about persisted state.
  - frontend: fixed in c65645d — `useReorder` is now a proper optimistic mutation: `onMutate` reorders the position-sorted caches to the dragged order (after snapshotting), `onError` rolls back to the snapshot, `onSettled` invalidates. A failed `PATCH /todos/reorder` therefore restores the previous order rather than leaving the visible order lying about persisted state. (The earlier onSettled-only version in 3ba122f didn't revert because the unchanged server sequence wasn't re-adopted; the optimistic+rollback approach fixes that.)

Verification 2026-06-05T23:22: `npm run lint`, `npm run typecheck`, and `npm run build` all passed. Approval withheld pending the three frontend issues above.

## APPROVED 2026-06-05T23:31 c65645d
