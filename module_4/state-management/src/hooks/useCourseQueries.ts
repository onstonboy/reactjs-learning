import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createCourse, listCourses, publishCourse } from '../api/courseApi';
import type { CourseInput } from '../types/course';

export const courseKeys = {
  all: ['courses'] as const,
  list: (query: string) => ['courses', 'list', query] as const,
};

export function useCoursesQuery(query: string) {
  return useQuery({
    queryKey: courseKeys.list(query),
    queryFn: ({ signal }) => listCourses(query, signal),
    staleTime: 15_000,
  });
}

export function useCreateCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CourseInput) => createCourse(input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: courseKeys.all }),
  });
}

export function usePublishCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => publishCourse(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: courseKeys.all }),
  });
}
