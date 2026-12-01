import { HttpParams } from '@angular/common/http';
import { EMPTY, Observable, expand, reduce } from 'rxjs';
import { Page } from './models';

export const API_ROOT = '/api';
export const PAGE_SIZE = 20;
export const MAXIMUM_PAGE_SIZE = 100;

export type Query = Record<string, string | number | undefined>;

export function toParams(query: Query): HttpParams {
  return Object.entries(query).reduce(
    (params, [name, value]) =>
      value === undefined || value === '' ? params : params.set(name, value),
    new HttpParams(),
  );
}

export function fetchEveryPage<T>(fetchPage: (page: number) => Observable<Page<T>>): Observable<T[]> {
  return fetchPage(0).pipe(
    expand((current) => {
      const hasMore = current.items.length > 0 && (current.page + 1) * current.size < current.total;
      return hasMore ? fetchPage(current.page + 1) : EMPTY;
    }),
    reduce<Page<T>, T[]>((items, current) => items.concat(current.items), []),
  );
}
