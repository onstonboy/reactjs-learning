import { Form, Link, useLoaderData } from 'react-router';
import { can } from '../auth/permissions';
import type { Course, User } from '../types';

export function CourseDetailPage() {
  const { course, user } = useLoaderData() as { course: Course; user: User };

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>{course.title}</h1>
          <p>
            {course.instructor} · {course.level} · {course.students} students
          </p>
        </div>
        <span className={`badge badge-${course.status}`}>{course.status}</span>
      </div>
      <section className="card">
        <p>{course.description}</p>
        <div className="actions">
          {can(user, 'course:update', course) ? (
            <Link
              className="button button-primary"
              to={`/courses/${course.id}/edit`}
            >
              Edit
            </Link>
          ) : null}
          {can(user, 'course:delete', course) &&
          course.status !== 'published' ? (
            <Form
              method="post"
              onSubmit={(event) => {
                if (!window.confirm('Delete this course?'))
                  event.preventDefault();
              }}
            >
              <button type="submit" className="button-danger">
                Delete
              </button>
            </Form>
          ) : null}
          <Link className="button button-ghost" to="/courses">
            Back to courses
          </Link>
        </div>
      </section>
    </main>
  );
}
