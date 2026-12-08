import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import type {
  AdminUser,
  Course,
  CourseInput,
  CourseListResponse,
} from '../types';
import type { CourseFilters } from '../filters';
import { serializeFilters } from '../filters';
import { apiFetch, ApiError } from './client';

function courseQueryString(filters: CourseFilters) {
  const params = serializeFilters(filters);
  params.set('status', filters.status);
  params.set('sort', filters.sort);
  params.set('order', filters.order);
  params.set('page', String(filters.page));
  if (filters.q) params.set('q', filters.q);
  return params.toString();
}

export function courseListOptions(
  filters: CourseFilters,
  signal?: AbortSignal,
) {
  return queryOptions({
    queryKey: ['courses', 'list', filters],
    queryFn: ({ signal: querySignal }) =>
      apiFetch<CourseListResponse>(`/courses?${courseQueryString(filters)}`, {
        signal: signal ?? querySignal,
      }),
    placeholderData: keepPreviousData,
  });
}

export function courseDetailOptions(courseId: string, signal?: AbortSignal) {
  return queryOptions({
    queryKey: ['courses', 'detail', courseId],
    queryFn: ({ signal: querySignal }) =>
      apiFetch<Course>(`/courses/${courseId}`, {
        signal: signal ?? querySignal,
      }),
  });
}

export function createCourse(input: CourseInput) {
  return apiFetch<Course>('/courses', {
    method: 'POST',
    body: input,
  });
}

export function updateCourse(courseId: string, input: CourseInput) {
  return apiFetch<Course>(`/courses/${courseId}`, {
    method: 'PUT',
    body: input,
  });
}

export function deleteCourse(courseId: string) {
  return apiFetch<void>(`/courses/${courseId}`, { method: 'DELETE' });
}

export function publishCourse(courseId: string) {
  return apiFetch<Course>(`/courses/${courseId}/publish`, {
    method: 'POST',
  });
}

export function unpublishCourse(courseId: string) {
  return apiFetch<Course>(`/courses/${courseId}/unpublish`, {
    method: 'POST',
  });
}

export function adminUsersOptions() {
  return queryOptions({
    queryKey: ['admin', 'users'],
    queryFn: () => apiFetch<AdminUser[]>('/admin/users'),
  });
}

export { ApiError };
