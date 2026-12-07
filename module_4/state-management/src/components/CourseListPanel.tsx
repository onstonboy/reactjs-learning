import { useActionState, useOptimistic } from 'react';
import type { Course } from '../types/course';

interface CourseListPanelProps {
  courses: Course[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onQuickCreate: (title: string) => Promise<Course>;
  onPublish: (id: string) => void;
  publishingId?: string;
}

export function CourseListPanel({
  courses,
  selectedIds,
  onToggleSelect,
  onQuickCreate,
  onPublish,
  publishingId,
}: CourseListPanelProps) {
  const [optimisticCourses, addOptimisticCourse] = useOptimistic(
    courses,
    (current: Course[], optimisticCourse: Course) => [
      optimisticCourse,
      ...current,
    ],
  );
  const [formError, formAction, isPending] = useActionState(
    async (_previous: string | null, formData: FormData) => {
      const title = String(formData.get('title') ?? '').trim();
      if (title.length < 3) return 'Title must be at least 3 characters.';
      const optimisticCourse: Course = {
        id: `optimistic-${crypto.randomUUID()}`,
        title,
        instructor: 'Optimistic UI',
        level: 'Beginner',
        students: 0,
        status: 'draft',
        description:
          'Temporary item shown while the server mutation is running.',
      };
      addOptimisticCourse(optimisticCourse);
      try {
        await onQuickCreate(title);
        return null;
      } catch (error: unknown) {
        return error instanceof Error ? error.message : 'Create failed';
      }
    },
    null,
  );

  return (
    <section className="card">
      <div className="toolbar">
        <h2>Server state + optimistic create</h2>
        <form action={formAction} className="filters">
          <label className="visually-hidden" htmlFor="quick-title">
            Quick course title
          </label>
          <input
            id="quick-title"
            name="title"
            placeholder="Try: React 19 actions"
          />
          <button type="submit" className="button-primary" disabled={isPending}>
            {isPending ? 'Creating…' : 'Quick create'}
          </button>
        </form>
      </div>
      {formError ? (
        <div className="notice notice-error">{formError}</div>
      ) : null}
      <ul className="list">
        {optimisticCourses.map((course) => {
          const selected = selectedIds.includes(course.id);
          const optimistic = course.id.startsWith('optimistic-');
          return (
            <li key={course.id} className="card course-card">
              <div className="course-card__top">
                <div>
                  <h3>{course.title}</h3>
                  <div className="course-meta">
                    <span>{course.instructor}</span>
                    <span>{course.level}</span>
                    <span>{course.students} students</span>
                  </div>
                </div>
                <span className={`badge badge-${course.status}`}>
                  {optimistic ? 'syncing' : course.status}
                </span>
              </div>
              <p>{course.description}</p>
              <div className="actions">
                <button
                  type="button"
                  className={selected ? 'button-primary' : 'button-ghost'}
                  onClick={() => onToggleSelect(course.id)}
                >
                  {selected ? 'Selected' : 'Select'}
                </button>
                <button
                  type="button"
                  onClick={() => onPublish(course.id)}
                  disabled={
                    optimistic ||
                    course.status === 'published' ||
                    publishingId === course.id
                  }
                >
                  {publishingId === course.id ? 'Publishing…' : 'Publish'}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
