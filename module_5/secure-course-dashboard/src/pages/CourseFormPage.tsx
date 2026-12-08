import { useQuery } from '@tanstack/react-query';
import {
  Form,
  useActionData,
  useLoaderData,
  useNavigation,
} from 'react-router';
import { courseDetailOptions } from '../api/courseApi';

interface ActionData {
  errors?: Record<string, string>;
}

export function CourseFormPage() {
  const { courseId } = useLoaderData() as { courseId: string | null };
  const { data: course } = useQuery({
    ...courseDetailOptions(courseId ?? ''),
    enabled: Boolean(courseId),
  });
  const actionData = useActionData() as ActionData | undefined;
  const navigation = useNavigation();
  const submitting = navigation.state === 'submitting';
  const errors = actionData?.errors ?? {};

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>{course ? 'Edit course' : 'New course'}</h1>
          <p>Server validation errors are mapped back to fields.</p>
        </div>
      </div>
      <section className="card">
        <Form method="post" className="form-grid">
          <div className="field">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              defaultValue={course?.title ?? ''}
              aria-invalid={Boolean(errors.title)}
            />
            {errors.title ? (
              <span className="error-text">{errors.title}</span>
            ) : null}
          </div>
          <div className="field">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              defaultValue={course?.description ?? ''}
              aria-invalid={Boolean(errors.description)}
            />
            {errors.description ? (
              <span className="error-text">{errors.description}</span>
            ) : null}
          </div>
          <div className="grid grid-3">
            <div className="field">
              <label htmlFor="price">Price</label>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                step="1"
                defaultValue={course?.price ?? 0}
                aria-invalid={Boolean(errors.price)}
              />
              {errors.price ? (
                <span className="error-text">{errors.price}</span>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="startDate">Start date</label>
              <input
                id="startDate"
                name="startDate"
                type="date"
                defaultValue={course?.startDate ?? ''}
                aria-invalid={Boolean(errors.startDate)}
              />
              {errors.startDate ? (
                <span className="error-text">{errors.startDate}</span>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="endDate">End date</label>
              <input
                id="endDate"
                name="endDate"
                type="date"
                defaultValue={course?.endDate ?? ''}
                aria-invalid={Boolean(errors.endDate)}
              />
              {errors.endDate ? (
                <span className="error-text">{errors.endDate}</span>
              ) : null}
            </div>
          </div>
          <div className="form-actions">
            <button
              type="submit"
              className="button-primary"
              disabled={submitting}
            >
              {submitting ? 'Saving...' : 'Save course'}
            </button>
          </div>
        </Form>
      </section>
    </main>
  );
}
