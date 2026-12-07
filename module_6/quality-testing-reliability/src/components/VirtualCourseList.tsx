import { memo } from 'react';
import { List } from 'react-window';
import type { RowComponentProps } from 'react-window';
import type { Course } from '../types/course';
import { Badge, Button } from './ui';

interface RowExtraProps {
  courses: Course[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}

type CourseRowProps = RowComponentProps<RowExtraProps>;

function CourseRow({
  ariaAttributes,
  index,
  style,
  courses,
  selectedIds,
  onToggle,
}: CourseRowProps) {
  const course = courses[index];
  if (!course) return null;
  const selected = selectedIds.includes(course.id);

  return (
    <div {...ariaAttributes} className="virtual-row" style={style}>
      <div>
        <strong>{course.title}</strong>
        <div className="course-meta">
          <span>{course.instructor}</span>
          <span>{course.level}</span>
        </div>
      </div>
      <div className="actions">
        <Badge
          tone={
            course.status === 'published'
              ? 'success'
              : course.status === 'draft'
                ? 'warning'
                : 'info'
          }
        >
          {course.status}
        </Badge>
        <Button
          size="sm"
          variant={selected ? 'primary' : 'ghost'}
          onClick={() => onToggle(course.id)}
        >
          {selected ? 'Selected' : 'Select'}
        </Button>
      </div>
    </div>
  );
}

const MemoizedCourseRow = memo(CourseRow) as typeof CourseRow;

export function VirtualCourseList({
  courses,
  selectedIds,
  onToggle,
}: RowExtraProps) {
  return (
    <List
      className="virtual-list"
      style={{ height: 430 }}
      rowCount={courses.length}
      rowHeight={64}
      rowComponent={MemoizedCourseRow}
      rowProps={{ courses, selectedIds, onToggle }}
      overscanCount={5}
    />
  );
}
