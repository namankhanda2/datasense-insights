import { describe, expect, it } from 'vitest';

import { formatMonthLabel, parseApiError, slicePeriod } from '@/lib/api';

describe('api helpers', () => {
  it('labels ISO months for charts', () => {
    expect(formatMonthLabel('2025-01')).toBe('Jan');
    expect(formatMonthLabel('2025-12')).toBe('Dec');
    expect(formatMonthLabel('Jan')).toBe('Jan');
  });

  it('slices reporting periods', () => {
    const months = Array.from({ length: 12 }, (_, i) => i);
    expect(slicePeriod(months, 'h1')).toEqual([0, 1, 2, 3, 4, 5]);
    expect(slicePeriod(months, 'h2')).toEqual([6, 7, 8, 9, 10, 11]);
    expect(slicePeriod(months, 'year')).toHaveLength(12);
  });

  it('reads FastAPI error details', () => {
    expect(parseApiError({ detail: 'GROQ_API_KEY is not configured on the backend.' }, 503)).toContain('GROQ_API_KEY');
    expect(parseApiError({ detail: [{ msg: 'Field required' }] }, 422)).toBe('Field required');
    expect(parseApiError({}, 500)).toBe('Request failed (500).');
  });
});
