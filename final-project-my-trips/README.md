# My Trips — SkyBooker (Next.js Practical Assignment)

A clean, beginner-friendly **Next.js App Router** application inspired by airline trip management screens (`My Trips`, `Today` boarding view, and `Log In`).

## Quick Start (Running on Any Machine)

### Prerequisites
- **Node.js** v20+ (recommended: **v22 LTS**) and `npm`.

### 1. Clone, configure `.env`, and install
```bash
git clone <your-repo-url>
cd final-project-my-trips
cp .env.example .env
npm install
```

### 2. Run in Development
```bash
npm run dev
```
This starts **both** the Mock Backend API (`http://localhost:4000`) and the Next.js app (`http://localhost:3000`) together.
You can also run them in separate terminals with `npm run dev:api` and `npm run dev:web`.

### 3. Run in Production & Verify
```bash
npm run lint
npm run typecheck
npm test
npm run build

# Start production servers in 2 terminals:
npm run dev:api   # Terminal 1: Mock Backend API (:4000)
npm run start     # Terminal 2: Next.js production (:3000)
```

Open [http://localhost:3000](http://localhost:3000).

### Demo Accounts
- **Admin** (`admin@skybooker.dev` / `password123`) — Full access: create, edit, delete, bulk delete, check-in status, and CSV export.
- **Viewer** (`viewer@skybooker.dev` / `password123`) — Read-only access: can browse Trip List, Today, and Trip Detail, but cannot create, edit, delete, or export.

---

## Architecture & Requirements Checklist

- **App Router & Route Groups (`R1`):**
  - `(auth)/login` — Public login route with its own layout.
  - `(app)/trips`, `(app)/trips/today`, `(app)/trips/new`, `(app)/trips/[id]`, `(app)/trips/[id]/edit` — Protected area with shared navigation layout.
  - Route states: `loading.tsx`, `error.tsx` (with `reset()`), and `not-found.tsx` (`notFound()`).
- **Data Layer (`R3`, `E7`):**
  - `src/lib/data/trips.ts` starts with `import "server-only"` and calls our Mock Backend API (`mock-api/server.mjs` on `http://localhost:4000`) via `fetch()` with `TRIPS_API_BASE_URL` and `TRIPS_API_TOKEN`.
  - Server Components call `getTrips()`, `getTripSummary()`, and `getTripById()` directly (never fetching our own Route Handlers).
  - Environment variables are validated with Zod in `src/lib/env.ts` (no `NEXT_PUBLIC_` secrets).
- **URL State (`R4`):**
  - Search (`q`), `status`, `sort`, `order`, and `page` live in `searchParams` and are validated by `parseTripSearchParams()` in `src/lib/schemas/search-params.ts`.
- **Forms & Validation (`R5` & `R6`):**
  - `TripForm` uses React Hook Form + Zod (`tripFormSchema`) on the client, and Server Actions (`src/app/actions/trips.ts`) re-validate with the exact same schema on the server.
  - Server Actions handle create, update, delete, bulk delete, and status updates, then call `revalidatePath()`.
- **Auth & Authorization (`R7`):**
  - Signed `httpOnly`, `SameSite=Lax` cookie session in `src/lib/auth/session.ts`.
  - `src/proxy.ts` redirects unauthenticated requests to `/login?next=...` with safe internal path checking (`getSafeRedirectPath`).
  - Central `can(role, permission)` in `src/lib/auth/permissions.ts` is enforced on every protected page, Server Action, and `/api/trips/export` Route Handler.
- **Should-Have Features (`S2`, `S4`):**
  - **S2:** Uses `next/font/google` (`Playfair_Display` + `Plus_Jakarta_Sans`) and `next/image` for trip card covers and form previews.
  - **S4:** Uses `@tanstack/react-table` in `TripTable` for URL-synced column sorting, row selection, and permission-checked bulk deletion.

---

## Client Components (`R2`)

Every `page.tsx` and `layout.tsx` is a **Server Component**. Only interactive leaf components use `"use client"`:

1. `src/components/providers/toast-provider.tsx` — Wraps `sonner`'s `<Toaster />` so `RootLayout` stays a Server Component.
2. `src/components/ui/confirm-dialog.tsx` — Uses `useRef` and `useEffect` to control the native `<dialog>.showModal()` and handle `Escape` dismissal.
3. `src/components/app-navbar.tsx` — Uses `usePathname()` to highlight the active navigation tab.
4. `src/components/login-form.tsx` — Uses `useActionState()` for form submission state, password visibility toggle, and demo quick-fill buttons.
5. `src/components/trip-filters.tsx` — Uses `useState`, `useEffect` (debounce), and `useRouter()` to update URL `searchParams`.
6. `src/components/trip-table.tsx` — Uses `@tanstack/react-table` for row selection checkboxes, URL sort triggers, and delete confirmation dialogs.
7. `src/components/trip-form.tsx` — Uses `react-hook-form`, `useTransition`, and `watch()` for instant validation, live image preview, and pending submit state.
8. `src/components/trip-detail-actions.tsx` — Uses `useState` and `useTransition` for quick status updates and delete confirmation.
9. `src/app/(app)/trips/error.tsx` & `src/app/(app)/trips/[id]/error.tsx` — Next.js Error Boundaries must be Client Components to provide the `reset()` retry button.

---

## Legacy Notes (`R10` — Working with Existing Codebases)

Many company projects still run Next.js 14/15 or Pages Router. Here is how older patterns map to Next.js 16:

### 1. `middleware.ts` vs `proxy.ts`
In Next.js 14/15, request interception at the edge used `middleware.ts` exporting `middleware()`. In Next.js 16, it is renamed to `proxy.ts` exporting `proxy()` (running on the Node.js runtime by default) to clarify its role as a network boundary.

```ts
// Old (Next.js 14/15: src/middleware.ts)
export function middleware(request: NextRequest) { ... }

// New (Next.js 16: src/proxy.ts)
export function proxy(request: NextRequest) { ... }
```

### 2. `params` / `searchParams` as Plain Objects vs Promises
In Next.js 14, `params` and `searchParams` were synchronous plain objects. Starting in Next.js 15/16, both are asynchronous `Promise`s and must be `await`ed inside Server Components.

```tsx
// Old (Next.js 14)
export default function Page({ params }: { params: { id: string } }) {
  return <h1>{params.id}</h1>;
}

// New (Next.js 15/16)
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <h1>{id}</h1>;
}
```

### 3. `fetch(..., { next: { revalidate, tags } })` & `export const dynamic = "force-dynamic"` vs Current Caching Model
In Next.js 14, `fetch()` cached by default (`force-cache`), so developers often added `export const dynamic = "force-dynamic"` or `{ cache: "no-store" }` to opt out. In Next.js 15/16, `fetch()` and dynamic routes are uncached by default, and explicit caching uses `cacheComponents` / `"use cache"` or `revalidatePath()` / `revalidateTag()` after mutations.

```ts
// Old (Next.js 14)
export const dynamic = "force-dynamic";
await fetch(url, { next: { revalidate: 60, tags: ["trips"] } });

// New (Next.js 15/16: dynamic by default, revalidate explicitly after mutations)
const trips = await getTrips(params); // uncached server-only call
revalidatePath("/trips"); // inside Server Action after create/update/delete
```

### 4. Pages Router vs App Router
You can tell a project uses **Pages Router** if it has a top-level `pages/` directory (with `_app.tsx`, `_document.tsx`), exports `getServerSideProps` / `getStaticProps`, and imports `useRouter` from `"next/router"`. **App Router** uses an `app/` directory with `layout.tsx`, `page.tsx`, Server Components by default, Server Actions (`"use server"`), and imports `useRouter` from `"next/navigation"`.

```tsx
// Pages Router (pages/trips/[id].tsx)
import { useRouter } from "next/router";
export async function getServerSideProps() { ... }

// App Router (src/app/(app)/trips/[id]/page.tsx)
import { useRouter } from "next/navigation";
export default async function TripDetailPage() { ... }
```
