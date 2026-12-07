import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { SecurityDemo } from './components/SecurityDemo';
import { VirtualCourseList } from './components/VirtualCourseList';
import { Button, StatePanel } from './components/ui';
import { courses } from './data/courses';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import { filterCourses } from './utils/filterCourses';
import type { CourseLevel } from './types/course';

export default function App() {
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<CourseLevel | 'All'>('All');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const debouncedQuery = useDebouncedValue(query, 200);

  const visibleCourses = useMemo(
    () => filterCourses(courses, debouncedQuery, level),
    [debouncedQuery, level],
  );

  const toggleCourse = useCallback((id: string) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((selectedId) => selectedId !== id)
        : [...current, id],
    );
  }, []);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="brand">
            <span className="brand-mark">M6</span>Quality & Reliability
          </div>
        </div>
      </header>
      <main className="page">
        <div className="page-header">
          <div>
            <h1>Quality course directory</h1>
            <p>
              Reusable UI states, tested interactions, memoized rows,
              virtualization, lazy loading and XSS-safe rendering.
            </p>
          </div>
          <Link className="button button-primary" to="/admin">
            Open lazy admin route
          </Link>
        </div>
        <div className="summary-strip">
          <div className="summary-item">
            <span>{visibleCourses.length} visible courses</span>
          </div>
          <div className="summary-item">
            <strong>{selectedIds.length}</strong>
            <span>selected</span>
          </div>
          <div className="summary-item">
            <strong>1,000</strong>
            <span>total rows virtualized</span>
          </div>
        </div>
        <section className="card">
          <div className="toolbar">
            <div className="filters">
              <div className="field">
                <label htmlFor="course-search">Search courses</label>
                <input
                  id="course-search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Try Course 001"
                />
              </div>
              <div className="field">
                <label htmlFor="course-level">Level</label>
                <select
                  id="course-level"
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
            <Button
              variant="ghost"
              onClick={() => {
                setQuery('');
                setLevel('All');
              }}
            >
              Clear filters
            </Button>
          </div>
          {visibleCourses.length === 0 ? (
            <StatePanel title="No results">
              <p>Try clearing the filters.</p>
            </StatePanel>
          ) : (
            <VirtualCourseList
              courses={visibleCourses}
              selectedIds={selectedIds}
              onToggle={toggleCourse}
            />
          )}
        </section>
        <SecurityDemo />
      </main>
    </div>
  );
}
