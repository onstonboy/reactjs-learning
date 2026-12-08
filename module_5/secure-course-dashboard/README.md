# Module 5 — Assignment: Secure Multi-Page Course Management Dashboard

Multi-page secure course dashboard built to the assignment spec: React Router data router, TanStack Query, cookie-based auth with refresh, role-based authorization.

## Setup

1. Start the mock backend (required — the frontend talks to it on port 3000):

```bash
git clone https://github.com/vunt286/reactjs-learning-backend-api.git
cd reactjs-learning-backend-api
npm install
npm start
```

2. Start the frontend (from the repo root):

```bash
npm install
npm run dev --workspace secure-course-dashboard
```

Open http://localhost:5173. Demo accounts (password `Password123!`):
`admin@demo.com` (admin), `teacher1@demo.com` / `teacher2@demo.com` (instructor), `student@demo.com` (student).

## Verification

```bash
npm run build --workspace secure-course-dashboard   # typecheck + production build
npm test --workspace secure-course-dashboard        # unit tests: can, getSafeRedirect, parseFilters, serializeFilters
```

The production build emits separate chunks for the lazy `CourseDetailPage`, `CourseFormPage` and `AdminPage` (Task 1).

## Manual test scenarios

1. Not logged in → open `/courses/1` → redirected to login → after login land back on `/courses/1`.
2. `/courses?q=react&status=published&page=2` → refresh keeps the same view.
3. Change a filter → `page` resets to 1; unrelated params are preserved.
4. Type in search → URL updates with `replace` (no history spam); Back restores the input.
5. `?page=999` clamps to the last page; `?status=hacked` falls back to `all`.
6. Student sees no New/Edit/Publish/Delete actions; opening `/admin` by URL renders the Forbidden page without changing the URL.
7. Login as admin, run `POST /debug/expire-access` → next request is 401 → one silent refresh → data loads; `POST /debug/revoke-session` → "Your session has expired" and back to login.
8. Unknown URL → 404 page inside the layout with a way back.
9. Logout in one tab → other tabs log out too (BroadcastChannel).

## Security note (Task 4)

- The session lives in **HttpOnly cookies** set by the backend (`access_token` short-lived, `refresh_token` rotated, path-scoped). JavaScript cannot read them, so an XSS bug could **not exfiltrate the tokens directly** — but it could still make authenticated requests on the user's behalf and read everything the user can see, which is why sanitization/CSP still matter.
- The client never stores tokens in `localStorage`/`sessionStorage`.
- In production I would: serve frontend and API same-site over HTTPS with `Secure` cookies, add CSRF tokens for state-changing requests (the backend's origin check is a start), tighten CORS to the exact deployed origin, and add a strict Content-Security-Policy.

## Frontend vs backend authorization (Task 5)

- All permission checks in the UI (`can`, `useCan`, `<Can>`, `RequirePermission`) are **UX only**. The mock API enforces every rule independently: 403 for forbidden mutations, 404 for another instructor's private courses.
- **Backend-authorization proof:** removing the client-side `<Can permission="course:delete">` guard and calling `DELETE /courses/<published-id>` as an instructor still returns `403 COURSE_PUBLISHED`/`FORBIDDEN` from the server, and the UI shows a toast without logging the user out. The same applies to `POST /courses` as a student (`403`) and opening `/courses/<other-instructor-draft>` (`404`).
- After a 403 the app refreshes `/me` so a role change takes effect immediately.
