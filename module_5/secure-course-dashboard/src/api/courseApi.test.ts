import { describe, expect, it } from 'vitest';
import type { CourseInput, User } from '../types';
import { createCourse, updateCourse } from './courseApi';

const instructor: User = {
  id: 'u2',
  name: 'Ivy',
  username: 'instructor',
  role: 'instructor',
};
const student: User = {
  id: 'u3',
  name: 'Sam',
  username: 'student',
  role: 'student',
};
const input: CourseInput = {
  title: 'Permission test course',
  instructor: 'Ivy',
  level: 'Beginner',
  students: 0,
  status: 'draft',
  description: 'A long enough description',
};

describe('mock API authorization enforcement', () => {
  it('rejects create attempts from students independently of the UI', async () => {
    await expect(createCourse(student, input)).rejects.toMatchObject({
      status: 403,
    });
  });

  it('rejects instructor updates for courses owned by someone else', async () => {
    await expect(updateCourse(instructor, 'c2', input)).rejects.toMatchObject({
      status: 403,
    });
  });
});
