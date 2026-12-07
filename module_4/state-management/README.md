# Module 4 — State Management

Course state dashboard implementing the Module 4 lesson areas.

## Review mapping

- **Lesson 19 — Classifying application state:** server data is fetched through TanStack Query; search is local UI state that could become URL state; selection is shared client state; notifications are ephemeral shared UI state.
- **Lesson 20 — `useReducer` + Context:** `NotificationContext` uses a pure reducer and separate state/dispatch contexts with a narrow provider boundary.
- **Lesson 21 — Zustand or Redux Toolkit:** Zustand is intentionally chosen for the small selection store because the state is simple, client-only and does not need Redux DevTools/action conventions; persistence is versioned, partialized and validated before merge. The README tradeoff documents the evaluation.
- **Lesson 22 — API layer + TanStack Query:** `useCourseQueries` centralizes query keys, passes TanStack Query `AbortSignal` into the API layer, mutations, stale time and invalidation.
- **Lesson 23 — React 19 modern patterns:** `CourseListPanel` uses `useActionState` with a native form action and `useOptimistic` for temporary create UI; `UseHookNote` demonstrates `use()` with a stable promise inside Suspense.

## State decision notes

- Zustand is sufficient for `selectedIds` because it is small shared client state.
- Redux Toolkit would be preferable if the domain needed strict action history, complex slices, middleware or team-wide conventions.
- Server data is deliberately **not** copied into Zustand or Context.

## Run

```bash
npm run dev --workspace state-management
npm run build --workspace state-management
```
