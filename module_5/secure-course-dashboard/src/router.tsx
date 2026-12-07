import { createBrowserRouter, redirect } from 'react-router';
import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import { getCurrentUser, login, logout } from './api/authApi';
import {
  createCourse,
  deleteCourse,
  getCourse,
  listCourses,
  updateCourse,
} from './api/courseApi';
import { can, getSafeRedirect } from './auth/permissions';
import { AppLayout } from './pages/AppLayout';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { CoursesPage } from './pages/CoursesPage';
import { NotFoundPage, RouteErrorBoundary } from './pages/ErrorPages';
import { LoginPage } from './pages/LoginPage';
import {
  parseCourseFilters,
  requirePermission,
  requireUser,
} from './routerSupport';
import type { CourseInput } from './types';

async function rootLoader() {
  return { user: await getCurrentUser() };
}

async function loginAction({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const username = String(formData.get('username') ?? '');
  const password = String(formData.get('password') ?? '');
  try {
    await login(username, password);
    return redirect(getSafeRedirect(formData.get('next')));
  } catch (error: unknown) {
    return { error: error instanceof Error ? error.message : 'Login failed.' };
  }
}

async function logoutAction() {
  await logout();
  return redirect('/login');
}

async function coursesLoader({ request }: LoaderFunctionArgs) {
  const user = await requireUser(request);
  const filters = parseCourseFilters(request);
  return { user, filters, courses: await listCourses(user, filters) };
}

async function courseDetailLoader({ request, params }: LoaderFunctionArgs) {
  const user = await requireUser(request);
  const course = await getCourse(user, params.courseId ?? '');
  return { user, course };
}

async function newCourseLoader({ request }: LoaderFunctionArgs) {
  await requirePermission(request, 'course:create');
  return { course: null };
}

async function editCourseLoader({ request, params }: LoaderFunctionArgs) {
  const user = await requireUser(request);
  const course = await getCourse(user, params.courseId ?? '');
  if (!can(user, 'course:update', course)) {
    throw new Response('You do not have permission to edit this course.', {
      status: 403,
    });
  }
  return { user, course };
}

function readCourseInput(formData: FormData): CourseInput {
  const level = String(formData.get('level') ?? 'Beginner');
  const status = String(formData.get('status') ?? 'draft');
  return {
    title: String(formData.get('title') ?? ''),
    instructor: String(formData.get('instructor') ?? ''),
    level:
      level === 'Intermediate' || level === 'Advanced' ? level : 'Beginner',
    students: Number(formData.get('students') ?? 0),
    status: status === 'published' || status === 'archived' ? status : 'draft',
    description: String(formData.get('description') ?? ''),
  };
}

async function saveCourseAction({ request, params }: ActionFunctionArgs) {
  const user = await requireUser(request);
  const input = readCourseInput(await request.formData());
  try {
    const saved = params.courseId
      ? await updateCourse(user, params.courseId, input)
      : await createCourse(user, input);
    return redirect(`/courses/${saved.id}`);
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'errors' in error) {
      return { errors: (error as { errors: Record<string, string> }).errors };
    }
    throw error;
  }
}

async function deleteCourseAction({ request, params }: ActionFunctionArgs) {
  const user = await requireUser(request);
  await deleteCourse(user, params.courseId ?? '');
  return redirect('/courses');
}

async function adminLoader({ request }: LoaderFunctionArgs) {
  await requirePermission(request, 'admin:access');
  return null;
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
    action: loginAction,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: '/logout',
    action: logoutAction,
  },
  {
    path: '/',
    element: <AppLayout />,
    loader: rootLoader,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, loader: () => redirect('/courses') },
      {
        path: 'courses',
        element: <CoursesPage />,
        loader: coursesLoader,
        errorElement: <RouteErrorBoundary />,
      },
      {
        path: 'courses/new',
        loader: newCourseLoader,
        action: saveCourseAction,
        errorElement: <RouteErrorBoundary />,
        lazy: async () => ({
          Component: (await import('./pages/CourseFormPage')).CourseFormPage,
        }),
      },
      {
        path: 'courses/:courseId',
        element: <CourseDetailPage />,
        loader: courseDetailLoader,
        action: deleteCourseAction,
        errorElement: <RouteErrorBoundary />,
      },
      {
        path: 'courses/:courseId/edit',
        loader: editCourseLoader,
        action: saveCourseAction,
        errorElement: <RouteErrorBoundary />,
        lazy: async () => ({
          Component: (await import('./pages/CourseFormPage')).CourseFormPage,
        }),
      },
      {
        path: 'admin',
        loader: adminLoader,
        errorElement: <RouteErrorBoundary />,
        lazy: async () => ({
          Component: (await import('./pages/AdminPage')).AdminPage,
        }),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
