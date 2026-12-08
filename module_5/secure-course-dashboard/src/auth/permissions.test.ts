import { describe, expect, it } from 'vitest';
import type { Course, User } from '../types';
import { can } from './permissions';

const admin: User = {
  id: 'u1',
  email: 'admin@demo.com',
  name: 'Admin',
  role: 'admin',
  permissions: [],
};

const instructor: User = {
  id: 'u2',
  email: 'teacher1@demo.com',
  name: 'Teacher',
  role: 'instructor',
  permissions: [],
};

const otherInstructor: User = { ...instructor, id: 'u3' };
const student: User = {
  id: 'u4',
  email: 'student@demo.com',
  name: 'Student',
  role: 'student',
  permissions: [],
};

function course(overrides: Partial<Course> = {}): Course {
  return {
    id: 'c1',
    title: 'Course',
    description: '',
    instructorId: 'u2',
    instructorName: 'Teacher',
    status: 'draft',
    price: 10,
    startDate: '2026-01-01',
    endDate: '2026-02-01',
    createdAt: '',
    updatedAt: '',
    permissions: { canEdit: true, canDelete: true, canPublish: true },
    ...overrides,
  };
}

describe('can', () => {
  it('denies everything for anonymous users and students', () => {
    expect(can(null, 'course:create')).toBe(false);
    expect(can(student, 'course:create')).toBe(false);
    expect(can(student, 'course:update', course())).toBe(false);
    expect(can(student, 'user:manage')).toBe(false);
  });

  it('lets instructors update and publish only their own courses', () => {
    expect(can(instructor, 'course:update', course())).toBe(true);
    expect(can(instructor, 'course:publish', course())).toBe(true);
    expect(can(otherInstructor, 'course:update', course())).toBe(false);
    expect(can(otherInstructor, 'course:publish', course())).toBe(false);
  });

  it('forbids deleting published courses for every role', () => {
    const published = course({ status: 'published' });
    expect(can(admin, 'course:delete', published)).toBe(false);
    expect(can(instructor, 'course:delete', published)).toBe(false);
    expect(can(instructor, 'course:delete', course())).toBe(true);
    expect(can(admin, 'course:delete', course())).toBe(true);
  });

  it('grants user:manage only to admins', () => {
    expect(can(admin, 'user:manage')).toBe(true);
    expect(can(instructor, 'user:manage')).toBe(false);
  });
});
