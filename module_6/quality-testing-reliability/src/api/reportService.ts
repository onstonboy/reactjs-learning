export interface CourseReport {
  totalCourses: number;
  publishedCourses: number;
}

export async function fetchCourseReport(): Promise<CourseReport> {
  const response = await fetch('/api/course-report');
  if (!response.ok)
    throw new Error(`Report request failed with ${response.status}`);
  return response.json() as Promise<CourseReport>;
}
