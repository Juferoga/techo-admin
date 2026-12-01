import { DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, finalize } from 'rxjs';
import { Problem, toProblem } from '../api/problem';

export class Submission {
  readonly pending = signal(false);
  readonly problem = signal<Problem | null>(null);
  readonly notice = signal('');

  constructor(private readonly destroyRef: DestroyRef) {}

  run<T>(source: Observable<T>, onSuccess: (value: T) => string): void {
    if (this.pending()) {
      return;
    }
    this.clear();
    this.pending.set(true);
    source
      .pipe(
        finalize(() => this.pending.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (value) => this.notice.set(onSuccess(value)),
        error: (error: unknown) => this.problem.set(toProblem(error)),
      });
  }

  fail(problem: Problem): void {
    this.clear();
    this.problem.set(problem);
  }

  clear(): void {
    this.problem.set(null);
    this.notice.set('');
  }
}

export function submission(): Submission {
  return new Submission(inject(DestroyRef));
}
