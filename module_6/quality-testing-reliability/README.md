# Module 6 — Quality, Testing and Reliability

Reliability-focused course directory with reusable UI, tests, performance and security controls.

## Review mapping

- **Lesson 29 — Consistent UI and design system basics:** CSS design tokens, Tailwind integration and copy-owned shadcn-style `Button` variants using `class-variance-authority`; shared `Badge` and `StatePanel` cover reusable states.
- **Lesson 30 — Testing user interactions:** Vitest + React Testing Library test visible behavior in `App.test.tsx` using role/label queries and `userEvent`; `reportService.test.ts` demonstrates MSW network mocking and failure overrides.
- **Lesson 31 — Quality gates:** scripts cover `typecheck`, `lint`, `test`, production `build` and format checking through the workspace toolchain.
- **Lesson 32 — React performance:** filtered data is `useMemo`, row callbacks are `useCallback`, rows are `React.memo`; optimization is targeted at a large list instead of memoizing everything blindly.
- **Lesson 33 — Splitting and virtualization:** `/admin` is lazy-loaded as a real route through React Router route-level `lazy`; 1,000 courses render through `react-window` v2 virtualization.
- **Lesson 34 — Frontend security:** `SafeHtml` sanitizes rich text with DOMPurify, URL helpers reject `javascript:`, `data:` and protocol-relative URLs, redirect validation keeps paths internal, token-storage/CSRF tradeoffs are documented in the security panel, and tests cover attack strings.

## Run

```bash
npm run dev --workspace quality-testing-reliability
npm run build --workspace quality-testing-reliability
npm test --workspace quality-testing-reliability
```
