# Module 3 — Reliable React Features

Course library app demonstrating the five lesson areas in Module 3.

## Review mapping

- **Lesson 14 — TypeScript for React components:** typed props in `CourseCard`, generic `DataList<T>`, typed event handlers and form values.
- **Lesson 15 — `useEffect` for external synchronization:** `useDocumentTitle` synchronizes the document title and restores it in cleanup.
- **Lesson 16 — Safe asynchronous effects:** `useCourses` uses `AbortController`, cleanup, an ignore flag, retry state and error state to avoid race conditions; API responses are parsed with Zod before entering UI state.
- **Lesson 17 — Custom hooks:** `useCourses`, `useDebouncedValue` and `useDocumentTitle` expose small reusable contracts.
- **Lesson 18 — React Hook Form + Zod:** `CourseForm` validates all input with `zodResolver`, maps duplicate-title server errors back to the title field/root error, and uses accessible labels/error text.

## Run

```bash
npm run dev --workspace reliable-react-features
npm run build --workspace reliable-react-features
```
