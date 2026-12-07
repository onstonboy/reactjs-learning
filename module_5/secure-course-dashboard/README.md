# Module 5 — React Router, Authentication and Secure Dashboard

Secure multi-page course management dashboard using React Router route data APIs.

## Review mapping

- **Lesson 24 — Route trees and navigation:** nested routes under `/`, layout navigation with `NavLink`, dynamic `/courses/:courseId`, route-level lazy loading for admin and form routes.
- **Lesson 25 — Loaders, actions and navigation states:** course/detail/admin loaders, login/logout/save/delete actions, `useNavigation` pending UI and route error boundary.
- **Lesson 26 — Params and search params:** `courseId` path params plus validated `q`, `status` and `page` search params for shareable filters and pagination.
- **Lesson 27 — Authentication flow:** login/logout, session persistence with expiry, redirect-after-login using a safe internal redirect and protected route loaders.
- **Lesson 28 — Role-based UX:** navigation is permission-filtered, `can()` centralizes capabilities, 401/403/404 states have distinct UX, and the mock API independently enforces permissions.
- **Assignment — Secure dashboard:** instructors can update only their own courses, students are read-only, published courses cannot be deleted, forbidden resources return 403/404 responses and unknown URLs render 404 inside the layout.

## Security note

This is a frontend-only learning project, so the mock session uses `sessionStorage` plus an expiry timestamp for the frontend-only demo. Production authentication should use server-issued `HttpOnly`, `Secure`, correctly configured `SameSite` cookies plus CSRF protection. Hiding buttons is only UX; the mock API in `src/api/courseApi.ts` is the layer demonstrating server-side enforcement.

## Verification

- `npm run build --workspace secure-course-dashboard`
- `npm test --workspace secure-course-dashboard` — 6 tests cover central permissions, safe redirects and mock-server enforcement independent of UI.

## Run

```bash
npm run dev --workspace secure-course-dashboard
npm run build --workspace secure-course-dashboard
```

Demo accounts: `admin/admin123`, `instructor/teach123`, `student/learn123`.
