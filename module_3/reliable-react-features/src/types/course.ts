import { z } from 'zod';

export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type CourseStatus = 'draft' | 'published' | 'archived';

export interface Course {
  id: string;
  title: string;
  instructor: string;
  level: CourseLevel;
  students: number;
  status: CourseStatus;
  description: string;
}

export type CourseInput = Omit<Course, 'id'>;

export type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string };

export const courseSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  instructor: z.string().min(1),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  students: z.number().int().min(0),
  status: z.enum(['draft', 'published', 'archived']),
  description: z.string(),
});

export const courseListSchema = z.array(courseSchema);
