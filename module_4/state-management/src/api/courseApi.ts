import type { Course, CourseInput } from '../types/course';

let courses: Course[] = [
  {
    id: 'c1',
    title: 'State Management Foundations',
    instructor: 'Linh Tran',
    level: 'Intermediate',
    students: 34,
    status: 'published',
    description: 'Classify state before choosing tools.',
  },
  {
    id: 'c2',
    title: 'TanStack Query in Practice',
    instructor: 'Minh Nguyen',
    level: 'Intermediate',
    students: 25,
    status: 'published',
    description: 'Server state, cache and mutations.',
  },
  {
    id: 'c3',
    title: 'Advanced Client State',
    instructor: 'An Pham',
    level: 'Advanced',
    students: 18,
    status: 'draft',
    description: 'Reducers, stores and optimistic UX.',
  },
];

function delay(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => resolve(), ms);
    signal?.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer);
        reject(new DOMException('The request was aborted.', 'AbortError'));
      },
      { once: true },
    );
  });
}

export async function listCourses(
  query = '',
  signal?: AbortSignal,
): Promise<Course[]> {
  await delay(350, signal);
  const normalized = query.trim().toLowerCase();
  return courses
    .filter(
      (course) =>
        !normalized ||
        `${course.title} ${course.instructor}`
          .toLowerCase()
          .includes(normalized),
    )
    .map((course) => ({ ...course }));
}

export async function createCourse(input: CourseInput): Promise<Course> {
  await delay(400);
  if (input.title.toLowerCase().includes('fail'))
    throw new Error('Server rejected this demo course.');
  const course = { ...input, id: crypto.randomUUID() };
  courses = [course, ...courses];
  return { ...course };
}

export async function publishCourse(id: string): Promise<Course> {
  await delay(250);
  const existing = courses.find((course) => course.id === id);
  if (!existing) throw new Error('Course not found');
  const updated = { ...existing, status: 'published' as const };
  courses = courses.map((course) => (course.id === id ? updated : course));
  return { ...updated };
}
