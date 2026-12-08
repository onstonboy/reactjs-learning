export type Role = 'admin' | 'instructor' | 'student';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  permissions: string[];
}

export type CourseStatus = 'draft' | 'published' | 'archived';

export interface CoursePermissions {
  canEdit: boolean;
  canDelete: boolean;
  canPublish: boolean;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  instructorId: string;
  instructorName: string;
  status: CourseStatus;
  price: number;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  permissions: CoursePermissions;
}

export interface CourseListResponse {
  items: Course[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CourseInput {
  title: string;
  description: string;
  price: number;
  startDate: string;
  endDate: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}
