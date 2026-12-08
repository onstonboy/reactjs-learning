import { createBrowserRouter, redirect } from 'react-router';
import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import { z } from 'zod';
import {
  courseDetailOptions,
  courseListOptions,
  createCourse,
  deleteCourse,
  publishCourse,
  unpublishCourse,
  updateCourse,
} from './api/courseApi';
import { ApiError } from './api/client';
import { queryClient } from './api/queryClient';
import { parseFilters } from './filters';
import { paths } from './paths';
import { AppLayout } from './pages/AppLayout';
import { AuthLayout } from './pages/AuthLayout';
import { CoursesPage } from './pages/CoursesPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RouteErrorBoundary } from './pages/RouteErrorBoundary';
import { RequireAuth } from './auth/RequireAuth';
import { RequirePermission } from './auth/RequirePermission';

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === 'AbortError') ||
    (error instanceof Error && error.message.includes('aborted'))
  );
}

export async function coursesLoader({ request }: LoaderFunctionArgs) {
  const filters = parseFilters(new URL(request.url).searchParams);
  try {
    await queryClient.ensureQueryData(
      courseListOptions(filters, request.signal),
    );
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 401)) throw error;
  }
  return null;
}

export async function courseDetailLoader({
  request,
  params,
}: LoaderFunctionArgs) {
  const courseId = params.courseId ?? '';
  if (!courseId) throw new Response('Course not found.', { status: 404 });
  try {
    await queryClient.ensureQueryData(
      courseDetailOptions(courseId, request.signal),
    );
  } catch (error) {
    if (isAbortError(error)) return { courseId };
    if (error instanceof ApiError) {
      if (error.status === 404)
        throw new Response('Course not found.', { status: 404 });
      if (error.status !== 401) throw error;
    } else {
      throw error;
    }
  }
  return { courseId };
}

export async function editCourseLoader(args: LoaderFunctionArgs) {
  return courseDetailLoader(args);
}

export async function newCourseLoader() {
  return { courseId: null };
}

async function invalidateCourses() {
  await queryClient.invalidateQueries({ queryKey: ['courses'] });
}

export async function coursesAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = String(formData.get('intent') ?? '');
  const courseId = String(formData.get('courseId') ?? '');
  try {
    if (intent === 'delete') {
      await deleteCourse(courseId);
    } else if (intent === 'publish') {
      await publishCourse(courseId);
    } else if (intent === 'unpublish') {
      await unpublishCourse(courseId);
    } else {
      return { error: 'Unknown action.', status: 400 };
    }
    await invalidateCourses();
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) {
      return { error: error.message, status: error.status };
    }
    throw error;
  }
}

const courseInputSchema = z
  .object({
    title: z
      .string()
      .min(3, 'Title must be at least 3 characters')
      .max(120, 'Title must be at most 120 characters'),
    description: z
      .string()
      .max(500, 'Description must be at most 500 characters'),
    price: z.coerce.number().min(0, 'Price cannot be negative'),
    startDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date is required'),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'End date is required'),
  })
  .refine((value) => value.endDate > value.startDate, {
    path: ['endDate'],
    message: 'End date must be after start date',
  });

export async function saveCourseAction({
  request,
  params,
}: ActionFunctionArgs) {
  const formData = await request.formData();
  const parsed = courseInputSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description') ?? '',
    price: formData.get('price'),
    startDate: formData.get('startDate'),
    endDate: formData.get('endDate'),
  });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!errors[key]) errors[key] = issue.message;
    }
    return { errors };
  }
  try {
    const saved = params.courseId
      ? await updateCourse(params.courseId, parsed.data)
      : await createCourse(parsed.data);
    await invalidateCourses();
    return redirect(paths.course(saved.id));
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 422 && error.fieldErrors) {
        return { errors: error.fieldErrors };
      }
      return { errors: { form: error.message } };
    }
    throw error;
  }
}

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [{ path: paths.login(), element: <LoginPage /> }],
  },
  {
    path: paths.home(),
    element: <AppLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <HomePage /> },
      {
        element: <RequireAuth />,
        children: [
          {
            path: 'courses',
            errorElement: <RouteErrorBoundary />,
            children: [
              {
                index: true,
                element: <CoursesPage />,
                loader: coursesLoader,
                action: coursesAction,
              },
              {
                element: <RequirePermission permission="course:create" />,
                children: [
                  {
                    path: 'new',
                    loader: newCourseLoader,
                    action: saveCourseAction,
                    lazy: async () => ({
                      Component: (await import('./pages/CourseFormPage'))
                        .CourseFormPage,
                    }),
                  },
                ],
              },
              {
                path: ':courseId',
                loader: courseDetailLoader,
                lazy: async () => ({
                  Component: (await import('./pages/CourseDetailPage'))
                    .CourseDetailPage,
                }),
              },
              {
                element: <RequirePermission permission="course:update" />,
                children: [
                  {
                    path: ':courseId/edit',
                    loader: editCourseLoader,
                    action: saveCourseAction,
                    lazy: async () => ({
                      Component: (await import('./pages/CourseFormPage'))
                        .CourseFormPage,
                    }),
                  },
                ],
              },
            ],
          },
          {
            element: <RequirePermission permission="user:manage" />,
            children: [
              {
                path: 'admin',
                lazy: async () => ({
                  Component: (await import('./pages/AdminPage')).AdminPage,
                }),
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
