export const paths = {
  home: () => '/',
  login: () => '/login',
  courses: () => '/courses',
  coursesWithSearch: (search: string) => `/courses${search}`,
  courseNew: () => '/courses/new',
  course: (courseId: string) => `/courses/${courseId}`,
  courseEdit: (courseId: string) => `/courses/${courseId}/edit`,
  admin: () => '/admin',
};
