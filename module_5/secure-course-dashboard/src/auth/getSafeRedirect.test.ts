import { describe, expect, it } from 'vitest';
import { getSafeRedirect } from './getSafeRedirect';

describe('getSafeRedirect', () => {
  it('accepts same-origin relative paths', () => {
    expect(getSafeRedirect('/courses?page=2')).toBe('/courses?page=2');
    expect(getSafeRedirect('/courses/12')).toBe('/courses/12');
  });

  it('rejects protocol-relative and absolute external URLs', () => {
    expect(getSafeRedirect('//evil.com')).toBe('/courses');
    expect(getSafeRedirect('https://evil.com')).toBe('/courses');
    expect(getSafeRedirect('http://evil.com')).toBe('/courses');
  });

  it('rejects empty, null and malformed values', () => {
    expect(getSafeRedirect(null)).toBe('/courses');
    expect(getSafeRedirect('')).toBe('/courses');
    expect(getSafeRedirect('courses')).toBe('/courses');
    expect(getSafeRedirect('/\\evil.com')).toBe('/courses');
  });
});
