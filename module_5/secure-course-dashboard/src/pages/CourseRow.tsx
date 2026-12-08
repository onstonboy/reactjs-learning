import { useEffect } from 'react';
import { Link, useFetcher, useLocation } from 'react-router';
import { useAuth } from '../auth/AuthProvider';
import { useCan } from '../auth/useCan';
import { useToast } from '../components/Toast';
import { paths } from '../paths';
import type { Course } from '../types';

interface RowActionData {
  ok?: boolean;
  status?: number;
  error?: string;
}

export function CourseRow({ course }: { course: Course }) {
  const fetcher = useFetcher<RowActionData>();
  const location = useLocation();
  const { toast } = useToast();
  const { refreshUser } = useAuth();
  const canUpdate = useCan('course:update', course);
  const canDelete = useCan('course:delete', course);
  const canPublish = useCan('course:publish', course);
  const busy = fetcher.state !== 'idle';

  const intent = fetcher.formData?.get('intent');
  const optimisticStatus =
    intent === 'publish'
      ? 'published'
      : intent === 'unpublish'
        ? 'draft'
        : null;
  const status = optimisticStatus ?? course.status;
  const deleting = busy && intent === 'delete';

  useEffect(() => {
    if (fetcher.data?.status === 403) {
      toast(
        fetcher.data.error ?? 'You do not have permission for this action.',
      );
      void refreshUser();
    } else if (fetcher.data?.error) {
      toast(fetcher.data.error);
    }
  }, [fetcher.data, toast, refreshUser]);

  if (deleting) {
    return (
      <tr aria-hidden>
        <td colSpan={6}>Deleting “{course.title}”…</td>
      </tr>
    );
  }

  return (
    <tr>
      <td>
        <Link
          to={paths.course(course.id)}
          state={{ backTo: `${location.pathname}${location.search}` }}
        >
          {course.title}
        </Link>
      </td>
      <td>{course.instructorName}</td>
      <td>
        <span className={`badge badge-${status}`}>{status}</span>
      </td>
      <td>${course.price}</td>
      <td>{new Date(course.createdAt).toLocaleDateString()}</td>
      <td>
        <div className="row-actions">
          {canPublish && status !== 'archived' ? (
            <fetcher.Form method="post">
              <input type="hidden" name="courseId" value={course.id} />
              <input
                type="hidden"
                name="intent"
                value={status === 'published' ? 'unpublish' : 'publish'}
              />
              <button type="submit" className="button-ghost" disabled={busy}>
                {busy && (intent === 'publish' || intent === 'unpublish')
                  ? 'Working…'
                  : status === 'published'
                    ? 'Unpublish'
                    : 'Publish'}
              </button>
            </fetcher.Form>
          ) : null}
          {canDelete ? (
            <fetcher.Form
              method="post"
              onSubmit={(event) => {
                if (!window.confirm(`Delete “${course.title}”?`))
                  event.preventDefault();
              }}
            >
              <input type="hidden" name="courseId" value={course.id} />
              <input type="hidden" name="intent" value="delete" />
              <button type="submit" className="button-danger" disabled={busy}>
                Delete
              </button>
            </fetcher.Form>
          ) : canUpdate && course.status === 'published' ? (
            <span className="disabled-action">
              <button
                type="button"
                className="button-danger"
                aria-disabled="true"
              >
                Delete
              </button>
              <span className="hint">Published courses cannot be deleted.</span>
            </span>
          ) : null}
        </div>
      </td>
    </tr>
  );
}
