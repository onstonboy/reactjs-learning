import {
  Form,
  useActionData,
  useLoaderData,
  useNavigation,
} from 'react-router';
import type { Course } from '../types';

interface ActionData {
  errors?: Record<string, string>;
}

export function CourseFormPage() {
  const data = useLoaderData() as { course?: Course };
  const actionData = useActionData() as ActionData | undefined;
  const navigation = useNavigation();
  const course = data.course;
  const busy = navigation.state !== 'idle';
  const errors = actionData?.errors ?? {};

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>{course ? 'Edit course' : 'New course'}</h1>
          <p>
            Validation errors returned by the mock server action are mapped back
            to fields.
          </p>
        </div>
      </div>
      <section className="card">
        <Form method="post" className="form-grid">
          <div className="grid grid-2">
            <div className="field">
              <label htmlFor="title">Title</label>
              <input
                id="title"
                name="title"
                defaultValue={course?.title ?? ''}
                aria-describedby={errors.title ? 'title-error' : undefined}
              />
              {errors.title ? (
                <span id="title-error" className="error-text">
                  {errors.title}
                </span>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="instructor">Instructor</label>
              <input
                id="instructor"
                name="instructor"
                defaultValue={course?.instructor ?? ''}
              />
              {errors.instructor ? (
                <span className="error-text">{errors.instructor}</span>
              ) : null}
            </div>
          </div>
          <div className="grid grid-3">
            <div className="field">
              <label htmlFor="level">Level</label>
              <select
                id="level"
                name="level"
                defaultValue={course?.level ?? 'Beginner'}
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="students">Students</label>
              <input
                id="students"
                name="students"
                type="number"
                min="0"
                defaultValue={course?.students ?? 0}
              />
              {errors.students ? (
                <span className="error-text">{errors.students}</span>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                defaultValue={course?.status ?? 'draft'}
              >
                <option value="draft">draft</option>
                <option value="published">published</option>
                <option value="archived">archived</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              defaultValue={course?.description ?? ''}
            />
            {errors.description ? (
              <span className="error-text">{errors.description}</span>
            ) : null}
          </div>
          <div className="form-actions">
            <button type="submit" className="button-primary" disabled={busy}>
              {busy ? 'Saving…' : 'Save course'}
            </button>
          </div>
        </Form>
      </section>
    </main>
  );
}
