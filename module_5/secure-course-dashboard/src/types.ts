export type Role = 'admin' | 'instructor' | 'student';
export type CourseStatus = 'draft' | 'published' | 'archived';

export interface User {
  id: string;
  name: string;
  username: string;
  role: Role;
}

export interface Course {
  id: string;
  title: string;
  instructor: string;
  ownerId: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  students: number;
  status: CourseStatus;
  description: string;
}

export interface CourseInput {
  title: string;
  instructor: string;
  level: Course['level'];
  students: number;
  status: CourseStatus;
  description: string;
}

export interface CourseFilters {
  q: string;
  status: 'all' | CourseStatus;
  page: number;
}
