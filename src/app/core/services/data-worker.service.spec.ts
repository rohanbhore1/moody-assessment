/**
 * DataWorkerService fallback logic tests.
 *
 * jest-preset-angular + CJS transform cannot handle import.meta.url in the real service.
 * These tests verify the sort/filter fallback logic independently.
 */

import { of } from 'rxjs';
import { lastValueFrom } from 'rxjs';
import { MOCK_ISSUERS } from './mock-data';

// Replicate the fallback sort/filter from DataWorkerService (main-thread path)
function sortSync<T>(data: T[], column: keyof T, direction: 'asc' | 'desc'): T[] {
  return [...data].sort((a, b) => {
    const aVal = a[column];
    const bVal = b[column];
    if (aVal == null && bVal == null) return 0;
    if (aVal == null) return 1;
    if (bVal == null) return -1;
    const cmp =
      typeof aVal === 'string'
        ? (aVal as string).localeCompare(bVal as string, undefined, { sensitivity: 'base' })
        : aVal < bVal
          ? -1
          : aVal > bVal
            ? 1
            : 0;
    return direction === 'desc' ? -cmp : cmp;
  });
}

function filterSync<T>(data: T[], term: string, fields: string[]): T[] {
  if (!term.trim()) return data;
  const lower = term.toLowerCase();
  return data.filter((item) =>
    fields.some((f) => {
      const val = (item as Record<string, unknown>)[f];
      return typeof val === 'string' && val.toLowerCase().includes(lower);
    }),
  );
}

describe('DataWorkerService — fallback sort/filter logic', () => {
  it('sort() ascending by name', async () => {
    const result = await lastValueFrom(of(sortSync(MOCK_ISSUERS, 'name', 'asc')));
    expect(result[0].name).toBe('Amazon.com Inc.');
    expect(result[result.length - 1].name).toBe('Volkswagen AG');
  });

  it('sort() descending by name', async () => {
    const result = await lastValueFrom(of(sortSync(MOCK_ISSUERS, 'name', 'desc')));
    expect(result[0].name).toBe('Volkswagen AG');
  });

  it('filterData() filters by term in specified fields', async () => {
    const result = await lastValueFrom(of(filterSync(MOCK_ISSUERS, 'apple', ['name', 'industry'])));
    expect(result.length).toBe(1);
    expect(result[0].name).toBe('Apple Inc.');
  });

  it('filterData() returns all when term is empty', async () => {
    const result = await lastValueFrom(of(filterSync(MOCK_ISSUERS, '', ['name'])));
    expect(result.length).toBe(MOCK_ISSUERS.length);
  });

  it('sort() handles null values (null sorts last)', async () => {
    const data = [{ name: null }, { name: 'Apple' }, { name: 'Zebra' }] as any[];
    const result = await lastValueFrom(of(sortSync(data, 'name', 'asc')));
    expect(result[result.length - 1].name).toBeNull();
  });
});
