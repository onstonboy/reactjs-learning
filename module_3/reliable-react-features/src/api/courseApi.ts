import { courseListSchema } from '../types/course';
import type { Course, CourseInput } from '../types/course';

let courses: Course[] = [
  {
    id: 'c1',
    title: 'React Foundations',
    instructor: 'Linh Tran',
    level: 'Beginner',
    students: 42,
    status: 'published',
    description: 'JSX, components, props and state.',
  },
  {
    id: 'c2',
    title: 'TypeScript for React',
    instructor: 'Minh Nguyen',
    level: 'Intermediate',
    students: 28,
    status: 'published',
    description: 'Type safe components and hooks.',
  },
  {
    id: 'c3',
    title: 'Advanced React Effects',
    instructor: 'An Pham',
    level: 'Advanced',
    students: 16,
    status: 'draft',
    description: 'Effects, cleanup and synchronization.',
  },
];

function wait(ms: number, signal?: AbortSignal) {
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

export async function listCourses(signal?: AbortSignal): Promise<Course[]> {
  await wait(500, signal);
  return courseListSchema.parse(courses.map((course) => ({ ...course })));
}

export async function createCourse(input: CourseInput): Promise<Course> {
  await wait(350);
  if (
    courses.some(
      (course) => course.title.toLowerCase() === input.title.toLowerCase(),
    )
  ) {
    return Promise.reject({
      fieldErrors: { title: 'A course with this title already exists.' },
    });
  }
  const course = { ...input, id: crypto.randomUUID() };
  courses = [course, ...courses];
  return { ...course };
}
