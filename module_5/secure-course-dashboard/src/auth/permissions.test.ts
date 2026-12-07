import { describe, expect, it } from 'vitest';
import type { Course, User } from '../types';
import { can, getSafeRedirect } from './permissions';

const admin: User = {
  id: 'u1',
  name: 'Admin',
  username: 'admin',
  role: 'admin',
};
const instructor: User = {
  id: 'u2',
  name: 'Ivy',
  username: 'ivy',
  role: 'instructor',
};
const student: User = {
  id: 'u3',
  name: 'Sam',
  username: 'sam',
  role: 'student',
};
const instructorCourse: Course = {
  id: 'c1',
  title: 'Course',
  instructor: 'Ivy',
  ownerId: 'u2',
  level: 'Beginner',
  students: 0,
  status: 'draft',
  description: 'Owned by instructor',
};
const otherCourse = { ...instructorCourse, ownerId: 'u9' };

describe('can', () => {
  it('allows admin operations', () => {
    expect(can(admin, 'admin:access')).toBe(true);
    expect(can(admin, 'course:delete', instructorCourse)).toBe(true);
  });

  it('allows instructors to create and update only their own courses', () => {
    expect(can(instructor, 'course:create')).toBe(true);
    expect(can(instructor, 'course:update', instructorCourse)).toBe(true);
    expect(can(instructor, 'course:update', otherCourse)).toBe(false);
    expect(can(instructor, 'admin:access')).toBe(false);
  });

  it('keeps students read-only', () => {
    expect(can(student, 'course:create')).toBe(false);
    expect(can(student, 'course:update', instructorCourse)).toBe(false);
  });
});

describe('getSafeRedirect', () => {
  it('accepts internal paths and rejects open redirects', () => {
    expect(getSafeRedirect('/courses/42')).toBe('/courses/42');
    expect(getSafeRedirect('//evil.example')).toBe('/courses');
    expect(getSafeRedirect('https://evil.example')).toBe('/courses');
  });
});
