import { useQuery } from '@tanstack/react-query';
import { Link, useLoaderData, useLocation } from 'react-router';
import { courseDetailOptions } from '../api/courseApi';
import { Can } from '../auth/Can';
import { paths } from '../paths';

export function CourseDetailPage() {
  const { courseId } = useLoaderData() as { courseId: string };
  const location = useLocation();
  const { data: course } = useQuery(courseDetailOptions(courseId));
  const backTo =
    (location.state as { backTo?: string } | null)?.backTo ?? paths.courses();

  if (!course) return <main className="page">Loading…</main>;

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>{course.title}</h1>
          <p>
            {course.instructorName} · ${course.price} · {course.startDate} →{' '}
            {course.endDate}
          </p>
        </div>
        <span className={`badge badge-${course.status}`}>{course.status}</span>
      </div>
      <section className="card">
        <p>{course.description}</p>
        <div className="actions">
          <Can permission="course:update" resource={course}>
            <Link
              className="button button-primary"
              to={paths.courseEdit(course.id)}
            >
              Edit
            </Link>
          </Can>
          <Link className="button button-ghost" to={backTo}>
            Back to courses
          </Link>
        </div>
      </section>
    </main>
  );
}
