import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router';
import { courseListOptions } from '../api/courseApi';
import { Can } from '../auth/Can';
import { parseFilters, serializeFilters } from '../filters';
import type { CourseFilters } from '../filters';
import { paths } from '../paths';
import { CourseRow } from './CourseRow';

const FILTER_KEYS = ['q', 'status', 'sort', 'order', 'page'];

type SetOptions = { replace?: boolean };

export function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);
  const { data, isPlaceholderData, isPending, isError, error, refetch } =
    useQuery(courseListOptions(filters));

  const updateFilters = useCallback(
    (patch: Partial<CourseFilters>, options: SetOptions = {}) => {
      setSearchParams(
        (prev) => {
          const merged = { ...parseFilters(prev), ...patch };
          if (!('page' in patch)) merged.page = 1;
          const next = serializeFilters(merged);
          for (const key of prev.keys()) {
            if (!FILTER_KEYS.includes(key)) next.set(key, prev.get(key) ?? '');
          }
          return next;
        },
        { replace: options.replace ?? false },
      );
    },
    [setSearchParams],
  );

  const [searchInput, setSearchInput] = useState(filters.q);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  // Khi URL đổi (ví dụ bấm Back), đồng bộ lại nội dung ô search
  useEffect(() => {
    setSearchInput(filters.q);
  }, [filters.q]);

  // Debounce viết search text vào URL, dùng replace để không spam history
  function handleSearchChange(value: string) {
    setSearchInput(value);
    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      updateFilters({ q: value }, { replace: true });
    }, 400);
  }

  useEffect(() => () => clearTimeout(searchTimeout.current), []);

  useEffect(() => {
    if (data && data.totalPages > 0 && filters.page > data.totalPages) {
      updateFilters({ page: data.totalPages }, { replace: true });
    }
  }, [data, filters.page, updateFilters]);

  function sortHeader(key: CourseFilters['sort'], label: string) {
    const active = filters.sort === key;
    return (
      <th
        scope="col"
        aria-sort={
          active
            ? filters.order === 'asc'
              ? 'ascending'
              : 'descending'
            : undefined
        }
      >
        <button
          type="button"
          className={`sort-button${active ? ' active' : ''}`}
          onClick={() =>
            updateFilters(
              active
                ? { order: filters.order === 'asc' ? 'desc' : 'asc' }
                : { sort: key, order: 'asc' },
            )
          }
        >
          {label}
          {active ? (filters.order === 'asc' ? ' ↑' : ' ↓') : ''}
        </button>
      </th>
    );
  }

  function pageSearch(page: number) {
    const merged = { ...filters, page };
    const params = serializeFilters(merged);
    const search = params.toString();
    return `${paths.courses()}${search ? `?${search}` : ''}`;
  }

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>Courses</h1>
          <p>Filters live in the URL — refresh, share or deep-link them.</p>
        </div>
        <Can permission="course:create">
          <Link className="button button-primary" to={paths.courseNew()}>
            New course
          </Link>
        </Can>
      </div>
      <section className="card">
        <div className="toolbar">
          <div className="filters">
            <div className="field">
              <label htmlFor="course-search">Search</label>
              <input
                id="course-search"
                value={searchInput}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Title or instructor"
              />
            </div>
            <div className="field">
              <label htmlFor="status-filter">Status</label>
              <select
                id="status-filter"
                value={filters.status}
                onChange={(event) =>
                  updateFilters({
                    status: event.target.value as CourseFilters['status'],
                  })
                }
              >
                <option value="all">all</option>
                <option value="draft">draft</option>
                <option value="published">published</option>
                <option value="archived">archived</option>
              </select>
            </div>
          </div>
        </div>
        {isPending ? (
          <div className="state-panel">Loading courses…</div>
        ) : isError ? (
          <div className="state-panel">
            <p>
              {error instanceof Error
                ? error.message
                : 'Could not load courses.'}
            </p>
            <button
              type="button"
              className="button-primary"
              onClick={() => void refetch()}
            >
              Try again
            </button>
          </div>
        ) : data.items.length === 0 ? (
          <div className="state-panel">No courses match these filters.</div>
        ) : (
          <div
            className="table-wrap"
            style={{
              opacity: isPlaceholderData ? 0.5 : 1,
              transition: 'opacity 150ms',
            }}
          >
            <table className="course-table">
              <thead>
                <tr>
                  {sortHeader('title', 'Title')}
                  <th scope="col">Instructor</th>
                  <th scope="col">Status</th>
                  {sortHeader('price', 'Price')}
                  {sortHeader('createdAt', 'Created')}
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((course) => (
                  <CourseRow key={course.id} course={course} />
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && data.totalPages > 0 ? (
          <nav className="toolbar" aria-label="Pagination">
            <span className="user-chip">
              Page {data.page} of {data.totalPages} · {data.total} courses
            </span>
            <div className="actions">
              {Array.from({ length: data.totalPages }, (_, index) => {
                const page = index + 1;
                const current = page === data.page;
                return (
                  <Link
                    key={page}
                    className={`button ${current ? 'button-primary' : 'button-ghost'}`}
                    to={pageSearch(page)}
                    aria-current={current ? 'page' : undefined}
                  >
                    {page}
                  </Link>
                );
              })}
            </div>
          </nav>
        ) : null}
      </section>
    </main>
  );
}
