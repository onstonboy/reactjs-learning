import type { Course } from '../types/course';

export function filterCourses(
  courses: Course[],
  query: string,
  level: Course['level'] | 'All',
) {
  const normalized = query.trim().toLowerCase();
  return courses.filter((course) => {
    const matchesQuery =
      !normalized ||
      `${course.title} ${course.instructor}`.toLowerCase().includes(normalized);
    const matchesLevel = level === 'All' || course.level === level;
    return matchesQuery && matchesLevel;
  });
}
