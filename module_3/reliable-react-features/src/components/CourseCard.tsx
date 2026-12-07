import type { Course } from '../types/course';

interface CourseCardProps {
  course: Course;
  selected?: boolean;
  onSelect: (course: Course) => void;
}

export function CourseCard({
  course,
  selected = false,
  onSelect,
}: CourseCardProps) {
  return (
    <article
      className="card course-card"
      aria-current={selected ? 'true' : undefined}
    >
      <div className="course-card__top">
        <div>
          <h3>{course.title}</h3>
          <div className="course-meta">
            <span>{course.instructor}</span>
            <span>{course.level}</span>
            <span>{course.students} students</span>
          </div>
        </div>
        <span className={`badge badge-${course.status}`}>{course.status}</span>
      </div>
      <p>{course.description}</p>
      <div className="actions">
        <button
          type="button"
          className="button-ghost"
          onClick={() => onSelect(course)}
        >
          {selected ? 'Selected' : 'View details'}
        </button>
      </div>
    </article>
  );
}
