import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Suspense, use, useState } from 'react';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import { CourseListPanel } from './components/CourseListPanel';
import { NotificationProvider } from './context/NotificationContext';
import { useNotifications } from './hooks/useNotifications';
import {
  useCoursesQuery,
  useCreateCourse,
  usePublishCourse,
} from './hooks/useCourseQueries';
import { useSelectionStore } from './store/selectionStore';

const modernPatternNotePromise = Promise.resolve(
  'use() can read a stable promise in render when a Suspense boundary owns the loading state.',
);

function UseHookNote() {
  const note = use(modernPatternNotePromise);
  return <p className="demo-note">{note}</p>;
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
});

function NotificationStack() {
  const { notices } = useNotifications();
  return (
    <div aria-live="polite">
      {notices.map((notice) => (
        <div
          key={notice.id}
          className={notice.tone === 'error' ? 'notice notice-error' : 'notice'}
        >
          {notice.message}
        </div>
      ))}
    </div>
  );
}

function Dashboard() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 250);
  const coursesQuery = useCoursesQuery(debouncedSearch);
  const createMutation = useCreateCourse();
  const publishMutation = usePublishCourse();
  const selectedIds = useSelectionStore((state) => state.selectedIds);
  const toggleCourse = useSelectionStore((state) => state.toggleCourse);
  const clearSelection = useSelectionStore((state) => state.clearSelection);
  const { notify } = useNotifications();

  async function quickCreate(title: string) {
    const created = await createMutation.mutateAsync({
      title,
      instructor: 'React Actions',
      level: 'Beginner',
      students: 0,
      status: 'draft',
      description: 'Created through a native form action with optimistic UI.',
    });
    notify(`Created “${created.title}”.`);
    return created;
  }

  function publish(id: string) {
    publishMutation.mutate(id, {
      onSuccess: (course) => notify(`Published “${course.title}”.`),
      onError: (error) => notify(error.message, 'error'),
    });
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="brand">
            <span className="brand-mark">M4</span>State Management
          </div>
        </div>
      </header>
      <main className="page">
        <div className="page-header">
          <div>
            <h1>Course state dashboard</h1>
            <p>
              Server state in TanStack Query, shared client state in Zustand,
              notifications in useReducer + Context, and React 19 form actions.
            </p>
          </div>
        </div>
        <NotificationStack />
        <Suspense
          fallback={
            <div className="state-panel">Loading modern pattern note…</div>
          }
        >
          <UseHookNote />
        </Suspense>
        <div className="summary-strip">
          <div className="summary-item">
            <strong>{coursesQuery.data?.length ?? 0}</strong>
            <span>server rows</span>
          </div>
          <div className="summary-item">
            <strong>{selectedIds.length}</strong>
            <span>selected client state</span>
          </div>
          <div className="summary-item">
            <strong>{coursesQuery.isFetching ? 'Yes' : 'No'}</strong>
            <span>background fetching</span>
          </div>
        </div>
        <div className="toolbar card">
          <div className="field">
            <label htmlFor="course-search">
              URL/shareable-state candidate: search
            </label>
            <input
              id="course-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search server state"
            />
          </div>
          <button
            type="button"
            className="button-ghost"
            onClick={clearSelection}
          >
            Clear selection
          </button>
        </div>
        {coursesQuery.isPending ? (
          <div className="state-panel">Loading courses…</div>
        ) : null}
        {coursesQuery.isError ? (
          <div className="state-panel">{coursesQuery.error.message}</div>
        ) : null}
        {coursesQuery.data ? (
          <CourseListPanel
            courses={coursesQuery.data}
            selectedIds={selectedIds}
            onToggleSelect={toggleCourse}
            onQuickCreate={quickCreate}
            onPublish={publish}
            publishingId={
              publishMutation.isPending
                ? String(publishMutation.variables)
                : undefined
            }
          />
        ) : null}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NotificationProvider>
        <Dashboard />
      </NotificationProvider>
    </QueryClientProvider>
  );
}
