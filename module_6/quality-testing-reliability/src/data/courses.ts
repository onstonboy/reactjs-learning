import type { Course } from '../types/course';

const levels: Course['level'][] = ['Beginner', 'Intermediate', 'Advanced'];
const statuses: Course['status'][] = ['draft', 'published', 'archived'];

export const courses: Course[] = Array.from({ length: 1000 }, (_, index) => {
  const number = String(index + 1).padStart(3, '0');
  return {
    id: `course-${index + 1}`,
    title: `Course ${number}`,
    instructor: `Instructor ${(index % 24) + 1}`,
    level: levels[index % levels.length],
    students: (index * 7) % 180,
    status: statuses[index % statuses.length],
    description: `Reliability exercise dataset row ${number}.`,
  };
});
