import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { CourseInput } from '../types/course';

const courseSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters'),
  instructor: z.string().trim().min(2, 'Instructor is required'),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  students: z.number().int().min(0, 'Students cannot be negative'),
  status: z.enum(['draft', 'published', 'archived']),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters'),
});

type CourseFormValues = z.infer<typeof courseSchema>;

interface CourseFormProps {
  onSubmit: (values: CourseInput) => Promise<void>;
  disabled?: boolean;
}

export function CourseForm({ onSubmit, disabled = false }: CourseFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: '',
      instructor: '',
      level: 'Beginner',
      students: 0,
      status: 'draft',
      description: '',
    },
  });

  async function submit(values: CourseFormValues) {
    try {
      await onSubmit(values);
      reset();
    } catch (error: unknown) {
      const fieldErrors =
        typeof error === 'object' && error !== null && 'fieldErrors' in error
          ? (error as { fieldErrors: Record<string, string> }).fieldErrors
          : null;
      if (fieldErrors) {
        for (const [field, message] of Object.entries(fieldErrors)) {
          setError(field as keyof CourseFormValues, { message });
        }
      } else {
        setError('root.server', {
          message:
            error instanceof Error ? error.message : 'Could not save course.',
        });
      }
    }
  }

  const busy = disabled || isSubmitting;

  return (
    <form className="form-grid" onSubmit={handleSubmit(submit)} noValidate>
      <div className="grid grid-2">
        <div className="field">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            aria-invalid={Boolean(errors.title)}
            className={errors.title ? 'input-error' : ''}
            {...register('title')}
          />
          {errors.title ? (
            <span className="error-text" role="alert">
              {errors.title.message}
            </span>
          ) : null}
        </div>
        <div className="field">
          <label htmlFor="instructor">Instructor</label>
          <input
            id="instructor"
            aria-invalid={Boolean(errors.instructor)}
            className={errors.instructor ? 'input-error' : ''}
            {...register('instructor')}
          />
          {errors.instructor ? (
            <span className="error-text" role="alert">
              {errors.instructor.message}
            </span>
          ) : null}
        </div>
      </div>
      <div className="grid grid-3">
        <div className="field">
          <label htmlFor="level">Level</label>
          <select id="level" {...register('level')}>
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="students">Students</label>
          <input
            id="students"
            aria-invalid={Boolean(errors.students)}
            type="number"
            min="0"
            {...register('students', { valueAsNumber: true })}
          />
          {errors.students ? (
            <span className="error-text" role="alert">
              {errors.students.message}
            </span>
          ) : null}
        </div>
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" {...register('status')}>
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
          className={errors.description ? 'input-error' : ''}
          {...register('description')}
        />
        {errors.description ? (
          <span className="error-text" role="alert">
            {errors.description.message}
          </span>
        ) : null}
      </div>
      {errors.root?.server?.message ? (
        <div className="notice notice-error" role="alert">
          {errors.root.server.message}
        </div>
      ) : null}
      <div className="form-actions">
        <button type="submit" className="button-primary" disabled={busy}>
          {busy ? 'Saving…' : 'Add course'}
        </button>
      </div>
    </form>
  );
}
