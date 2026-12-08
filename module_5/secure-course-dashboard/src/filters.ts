import { z } from 'zod';

export const DEFAULT_FILTERS = {
  q: '',
  status: 'all',
  sort: 'createdAt',
  order: 'asc',
  page: 1,
} as const;

const filtersSchema = z.object({
  q: z.string().catch(DEFAULT_FILTERS.q),
  status: z.enum(['all', 'draft', 'published', 'archived']).catch('all'),
  sort: z.enum(['title', 'createdAt', 'price']).catch('createdAt'),
  order: z.enum(['asc', 'desc']).catch('asc'),
  page: z.coerce.number().int().min(1).catch(1),
});

export type CourseFilters = z.infer<typeof filtersSchema>;

export function parseFilters(searchParams: URLSearchParams): CourseFilters {
  return filtersSchema.parse({
    q: searchParams.get('q') ?? undefined,
    status: searchParams.get('status') ?? undefined,
    sort: searchParams.get('sort') ?? undefined,
    order: searchParams.get('order') ?? undefined,
    page: searchParams.get('page') ?? undefined,
  });
}

export function serializeFilters(filters: CourseFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q !== DEFAULT_FILTERS.q) params.set('q', filters.q);
  if (filters.status !== DEFAULT_FILTERS.status)
    params.set('status', filters.status);
  if (filters.sort !== DEFAULT_FILTERS.sort) params.set('sort', filters.sort);
  if (filters.order !== DEFAULT_FILTERS.order)
    params.set('order', filters.order);
  if (filters.page !== DEFAULT_FILTERS.page)
    params.set('page', String(filters.page));
  return params;
}
