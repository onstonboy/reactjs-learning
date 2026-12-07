import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { fetchCourseReport } from './reportService';

const server = setupServer(
  http.get('/api/course-report', () =>
    HttpResponse.json({ totalCourses: 2, publishedCourses: 1 }),
  ),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('fetchCourseReport', () => {
  it('parses a successful API response', async () => {
    await expect(fetchCourseReport()).resolves.toEqual({
      totalCourses: 2,
      publishedCourses: 1,
    });
  });

  it('surfaces API failures as errors', async () => {
    server.use(
      http.get(
        '/api/course-report',
        () => new HttpResponse(null, { status: 500 }),
      ),
    );
    await expect(fetchCourseReport()).rejects.toThrow('500');
  });
});
