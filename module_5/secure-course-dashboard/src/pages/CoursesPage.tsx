import { Form, Link, useLoaderData, useNavigation } from 'react-router';
import { can } from '../auth/permissions';
import type { Course, CourseFilters, User } from '../types';

interface CoursesLoaderData {
  courses: Course[];
  filters: CourseFilters;
  user: User;
}

export function CoursesPage() {
  const { courses, filters, user } = useLoaderData() as CoursesLoaderData;
  const navigation = useNavigation();
  const busy = navigation.state !== 'idle';
  const pageSize = 5;
  const pageCount = Math.max(1, Math.ceil(courses.length / pageSize));
  const page = Math.min(filters.page, pageCount);
  const visible = courses.slice((page - 1) * pageSize, page * pageSize);

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>Courses</h1>
          <p>
            Filters are encoded in search params so they survive refresh and can
            be shared.
          </p>
        </div>
        {can(user, 'course:create') ? (
          <Link className="button button-primary" to="/courses/new">
            New course
          </Link>
        ) : null}
      </div>
      <section className="card">
        <Form method="get" className="toolbar">
          <div className="filters">
            <div className="field">
              <label htmlFor="q">Search</label>
              <input
                id="q"
                name="q"
                defaultValue={filters.q}
                placeholder="Title or instructor"
              />
            </div>
            <div className="field">
              <label htmlFor="status">Status</label>
              <select id="status" name="status" defaultValue={filters.status}>
                <option value="all">all</option>
                <option value="draft">draft</option>
                <option value="published">published</option>
                <option value="archived">archived</option>
              </select>
            </div>
          </div>
          <button type="submit" className="button-primary" disabled={busy}>
            Apply filters
          </button>
        </Form>
        {visible.length === 0 ? (
          <div className="state-panel">No courses match these filters.</div>
        ) : null}
        <ul className="list">
          {visible.map((course) => (
            <li key={course.id} className="card course-card">
              <div className="course-card__top">
                <div>
                  <h3>
                    <Link to={`/courses/${course.id}`}>{course.title}</Link>
                  </h3>
                  <div className="course-meta">
                    <span>{course.instructor}</span>
                    <span>{course.level}</span>
                    <span>{course.students} students</span>
                  </div>
                </div>
                <span className={`badge badge-${course.status}`}>
                  {course.status}
                </span>
              </div>
              <p>{course.description}</p>
            </li>
          ))}
        </ul>
        <div className="toolbar" aria-label="Pagination">
          <span className="user-chip">
            Page {page} of {pageCount}
          </span>
          <div className="actions">
            {page > 1 ? (
              <Link
                className="button button-ghost"
                to={`?q=${encodeURIComponent(filters.q)}&status=${filters.status}&page=${page - 1}`}
              >
                Previous
              </Link>
            ) : null}
            {page < pageCount ? (
              <Link
                className="button button-ghost"
                to={`?q=${encodeURIComponent(filters.q)}&status=${filters.status}&page=${page + 1}`}
              >
                Next
              </Link>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}
