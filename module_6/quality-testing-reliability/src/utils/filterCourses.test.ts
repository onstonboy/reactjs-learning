import { describe, expect, it } from 'vitest';
import { courses } from '../data/courses';
import { filterCourses } from './filterCourses';

describe('filterCourses', () => {
  it('filters by title or instructor case-insensitively', () => {
    expect(filterCourses(courses, 'course 001', 'All')).toHaveLength(1);
    expect(
      filterCourses(courses, 'INSTRUCTOR 1', 'All').length,
    ).toBeGreaterThan(0);
  });

  it('combines query and level filters', () => {
    const result = filterCourses(courses, 'course', 'Beginner');
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((course) => course.level === 'Beginner')).toBe(true);
  });
});
