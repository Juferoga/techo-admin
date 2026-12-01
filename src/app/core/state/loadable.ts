import { DestroyRef, Signal, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Subject, catchError, map, of, startWith, switchMap } from 'rxjs';
import { Problem, toProblem } from '../api/problem';

export type LoadState<T> =
  | { status: 'loading' }
  | { status: 'ready'; value: T }
  | { status: 'error'; problem: Problem };

interface LoadRequest<T> {
  source: Observable<T>;
  quiet: boolean;
}

export class Loadable<T> {
  private readonly requests = new Subject<LoadRequest<T>>();
  private readonly current = signal<LoadState<T>>({ status: 'loading' });
  private source?: Observable<T>;
  private readonly freshLoads = signal(0);

  readonly generations = computed(() => [{ revision: this.freshLoads() }]);
  readonly state: Signal<LoadState<T>> = this.current.asReadonly();
  readonly value = computed(() => {
    const state = this.current();
    return state.status === 'ready' ? state.value : undefined;
  });

  constructor(destroyRef: DestroyRef) {
    this.requests
      .pipe(
        switchMap(({ source, quiet }) => {
          const result: Observable<LoadState<T>> = source.pipe(
            map((value): LoadState<T> => ({ status: 'ready', value })),
            catchError((error: unknown) =>
              of<LoadState<T>>({ status: 'error', problem: toProblem(error) }),
            ),
          );
          return quiet ? result : result.pipe(startWith<LoadState<T>>({ status: 'loading' }));
        }),
        takeUntilDestroyed(destroyRef),
      )
      .subscribe((state) => this.current.set(state));
  }

  load(source: Observable<T>): void {
    this.source = source;
    this.restart(source);
  }

  reload(): void {
    if (this.source) {
      this.restart(this.source);
    }
  }

  refresh(): void {
    if (this.source) {
      this.requests.next({ source: this.source, quiet: true });
    }
  }

  replace(value: T): void {
    this.current.set({ status: 'ready', value });
  }

  private restart(source: Observable<T>): void {
    this.freshLoads.update((count) => count + 1);
    this.requests.next({ source, quiet: false });
  }
}

export function loadable<T>(): Loadable<T> {
  return new Loadable<T>(inject(DestroyRef));
}
