import { describe, expect, it } from 'vitest';
import { parseCourseFilters } from './routerSupport';

describe('parseCourseFilters', () => {
  it('accepts valid shareable filter params', () => {
    const filters = parseCourseFilters(
      new Request('http://localhost/courses?q=react&status=published&page=2'),
    );
    expect(filters).toEqual({ q: 'react', status: 'published', page: 2 });
  });

  it('rejects invalid status and page values with safe defaults', () => {
    const filters = parseCourseFilters(
      new Request('http://localhost/courses?status=hacked&page=-5'),
    );
    expect(filters.status).toBe('all');
    expect(filters.page).toBe(1);
  });
});
