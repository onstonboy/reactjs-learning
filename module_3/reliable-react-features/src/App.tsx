import { useMemo, useState } from 'react';
import { CourseCard } from './components/CourseCard';
import { CourseForm } from './components/CourseForm';
import { DataList } from './components/DataList';
import { useCourses } from './hooks/useCourses';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import { useDocumentTitle } from './hooks/useDocumentTitle';
import type { Course, CourseInput, CourseLevel } from './types/course';

const EMPTY_COURSES: Course[] = [];

export default function App() {
  const { state, retry, addCourse } = useCourses();
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<CourseLevel | 'All'>('All');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const debouncedQuery = useDebouncedValue(query, 250);

  const courses = state.status === 'success' ? state.data : EMPTY_COURSES;
  useDocumentTitle(`Courses (${courses.length}) | Module 3`);

  const visibleCourses = useMemo(() => {
    const normalizedQuery = debouncedQuery.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesQuery =
        !normalizedQuery ||
        `${course.title} ${course.instructor}`
          .toLowerCase()
          .includes(normalizedQuery);
      const matchesLevel = level === 'All' || course.level === level;
      return matchesQuery && matchesLevel;
    });
  }, [courses, debouncedQuery, level]);

  async function handleCreate(values: CourseInput) {
    const created = await addCourse(values);
    setNotice(`Created “${created.title}”.`);
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="brand">
            <span className="brand-mark">M3</span>Reliable React Features
          </div>
        </div>
      </header>
      <main className="page">
        <div className="page-header">
          <div>
            <h1>Course library</h1>
            <p>
              Type-safe components, safe effects, async cleanup, custom hooks
              and validated forms.
            </p>
          </div>
        </div>
        {notice ? (
          <div className="notice" role="status">
            {notice}
          </div>
        ) : null}
        <div className="grid grid-2">
          <section className="card" aria-labelledby="courses-title">
            <div className="toolbar">
              <h2 id="courses-title">Courses</h2>
              <div className="filters">
                <div className="field">
                  <label htmlFor="search">Search</label>
                  <input
                    id="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Title or instructor"
                  />
                </div>
                <div className="field">
                  <label htmlFor="level-filter">Level</label>
                  <select
                    id="level-filter"
                    value={level}
                    onChange={(event) =>
                      setLevel(event.target.value as CourseLevel | 'All')
                    }
                  >
                    <option>All</option>
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                </div>
              </div>
            </div>
            {state.status === 'loading' ? (
              <div className="state-panel">Loading courses…</div>
            ) : null}
            {state.status === 'error' ? (
              <div className="state-panel">
                <p>{state.error}</p>
                <button
                  type="button"
                  className="button-primary"
                  onClick={retry}
                >
                  Retry
                </button>
              </div>
            ) : null}
            {state.status === 'success' ? (
              <DataList
                items={visibleCourses}
                getKey={(course) => course.id}
                emptyMessage="No course matches the current filters."
                renderItem={(course) => (
                  <CourseCard
                    course={course}
                    selected={selectedCourse?.id === course.id}
                    onSelect={setSelectedCourse}
                  />
                )}
              />
            ) : null}
          </section>
          <aside className="grid">
            <section className="card">
              <h2>Add a validated course</h2>
              <CourseForm onSubmit={handleCreate} />
            </section>
            <section className="card">
              <h2>Selected course</h2>
              {selectedCourse ? (
                <div>
                  <h3>{selectedCourse.title}</h3>
                  <p className="course-meta">
                    {selectedCourse.instructor} • {selectedCourse.level}
                  </p>
                  <p>{selectedCourse.description}</p>
                </div>
              ) : (
                <p className="demo-note">
                  Select a course to inspect typed props and state flow.
                </p>
              )}
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
