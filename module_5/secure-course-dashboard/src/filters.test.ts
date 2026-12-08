import { describe, expect, it } from 'vitest';
import { DEFAULT_FILTERS, parseFilters, serializeFilters } from './filters';

describe('parseFilters', () => {
  it('parses valid params', () => {
    const filters = parseFilters(
      new URLSearchParams(
        'q=react&status=published&sort=price&order=desc&page=2',
      ),
    );
    expect(filters).toEqual({
      q: 'react',
      status: 'published',
      sort: 'price',
      order: 'desc',
      page: 2,
    });
  });

  it('falls back to safe defaults for invalid or missing values', () => {
    const filters = parseFilters(
      new URLSearchParams('status=hacked&sort=evil&order=sideways&page=-3'),
    );
    expect(filters).toEqual(DEFAULT_FILTERS);
    expect(parseFilters(new URLSearchParams())).toEqual(DEFAULT_FILTERS);
  });

  it('clamps non-integer pages to the default', () => {
    expect(parseFilters(new URLSearchParams('page=2.5')).page).toBe(1);
    expect(parseFilters(new URLSearchParams('page=3')).page).toBe(3);
  });
});

describe('serializeFilters', () => {
  it('omits default values from the URL', () => {
    expect(serializeFilters(DEFAULT_FILTERS).toString()).toBe('');
  });

  it('keeps only non-default values', () => {
    const params = serializeFilters({
      q: 'react',
      status: 'draft',
      sort: 'createdAt',
      order: 'asc',
      page: 1,
    });
    expect(params.get('q')).toBe('react');
    expect(params.get('status')).toBe('draft');
    expect(params.get('sort')).toBeNull();
    expect(params.get('order')).toBeNull();
    expect(params.get('page')).toBeNull();
  });

  it('round-trips through parseFilters', () => {
    const filters = {
      q: 'x',
      status: 'archived' as const,
      sort: 'title' as const,
      order: 'desc' as const,
      page: 4,
    };
    expect(parseFilters(serializeFilters(filters))).toEqual(filters);
  });
});
