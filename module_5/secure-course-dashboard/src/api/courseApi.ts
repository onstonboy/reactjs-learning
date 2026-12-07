import { can } from '../auth/permissions';
import type { Course, CourseFilters, CourseInput, User } from '../types';

let courses: Course[] = [
  {
    id: 'c1',
    title: 'React Router Foundations',
    instructor: 'Instructor Ivy',
    ownerId: 'u2',
    level: 'Intermediate',
    students: 34,
    status: 'published',
    description: 'Nested routes, layouts and route data.',
  },
  {
    id: 'c2',
    title: 'Secure Frontend UX',
    instructor: 'Admin Anna',
    ownerId: 'u1',
    level: 'Advanced',
    students: 19,
    status: 'published',
    description: 'Authentication, authorization and error states.',
  },
  {
    id: 'c3',
    title: 'Draft: Advanced Loaders',
    instructor: 'Instructor Ivy',
    ownerId: 'u2',
    level: 'Advanced',
    students: 0,
    status: 'draft',
    description: 'Draft course owned by the instructor demo account.',
  },
];

const delay = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms));

function jsonError(status: number, message: string): never {
  throw new Response(message, { status });
}

function visibleTo(user: User, course: Course) {
  return (
    user.role === 'admin' ||
    course.ownerId === user.id ||
    course.status === 'published'
  );
}

export async function listCourses(
  user: User,
  filters: CourseFilters,
): Promise<Course[]> {
  await delay();
  const q = filters.q.trim().toLowerCase();
  return courses
    .filter((course) => {
      if (!visibleTo(user, course)) return false;
      if (filters.status !== 'all' && course.status !== filters.status)
        return false;
      return (
        !q || `${course.title} ${course.instructor}`.toLowerCase().includes(q)
      );
    })
    .map((course) => ({ ...course }));
}

export async function getCourse(user: User, id: string): Promise<Course> {
  await delay();
  const course = courses.find((item) => item.id === id);
  if (!course || !visibleTo(user, course)) jsonError(404, 'Course not found.');
  return { ...course };
}

function validateInput(input: CourseInput) {
  const errors: Record<string, string> = {};
  if (input.title.trim().length < 3)
    errors.title = 'Title must be at least 3 characters.';
  if (input.instructor.trim().length < 2)
    errors.instructor = 'Instructor is required.';
  if (input.description.trim().length < 10)
    errors.description = 'Description must be at least 10 characters.';
  if (!Number.isFinite(input.students) || input.students < 0)
    errors.students = 'Students cannot be negative.';
  return errors;
}

export async function createCourse(
  user: User,
  input: CourseInput,
): Promise<Course> {
  await delay();
  if (!can(user, 'course:create'))
    jsonError(403, 'You do not have permission to create courses.');
  const errors = validateInput(input);
  if (Object.keys(errors).length > 0)
    return Promise.reject({ status: 422, errors });
  const course = { ...input, ownerId: user.id, id: crypto.randomUUID() };
  courses = [course, ...courses];
  return { ...course };
}

export async function updateCourse(
  user: User,
  id: string,
  input: CourseInput,
): Promise<Course> {
  await delay();
  const existing = courses.find((course) => course.id === id);
  if (!existing) jsonError(404, 'Course not found.');
  if (!can(user, 'course:update', existing))
    jsonError(403, 'You do not have permission to update this course.');
  const errors = validateInput(input);
  if (Object.keys(errors).length > 0)
    return Promise.reject({ status: 422, errors });
  const updated = { ...existing, ...input };
  courses = courses.map((course) => (course.id === id ? updated : course));
  return { ...updated };
}

export async function deleteCourse(user: User, id: string): Promise<void> {
  await delay();
  const existing = courses.find((course) => course.id === id);
  if (!existing) jsonError(404, 'Course not found.');
  if (!can(user, 'course:delete', existing))
    jsonError(403, 'You do not have permission to delete this course.');
  if (existing.status === 'published')
    jsonError(409, 'Published courses cannot be deleted.');
  courses = courses.filter((course) => course.id !== id);
}
