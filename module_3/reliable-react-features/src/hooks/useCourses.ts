import { useCallback, useEffect, useState } from 'react';
import { createCourse, listCourses } from '../api/courseApi';
import type { AsyncState, Course, CourseInput } from '../types/course';

export function useCourses() {
  const [state, setState] = useState<AsyncState<Course[]>>({ status: 'idle' });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    async function load() {
      setState((current) =>
        current.status === 'success' ? current : { status: 'loading' },
      );
      try {
        const data = await listCourses(controller.signal);
        if (!ignore) setState({ status: 'success', data });
      } catch (error: unknown) {
        if (error instanceof DOMException && error.name === 'AbortError')
          return;
        if (!ignore) {
          setState({
            status: 'error',
            error:
              error instanceof Error ? error.message : 'Cannot load courses',
          });
        }
      }
    }

    void load();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [reloadKey]);

  const retry = useCallback(() => setReloadKey((key) => key + 1), []);

  const addCourse = useCallback(async (input: CourseInput) => {
    const created = await createCourse(input);
    setState((current) =>
      current.status === 'success'
        ? { status: 'success', data: [created, ...current.data] }
        : current,
    );
    return created;
  }, []);

  return { state, retry, addCourse };
}
