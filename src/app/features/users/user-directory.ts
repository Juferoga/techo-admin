import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { User, UserGroup } from '../../core/api/models';
import { MAXIMUM_PAGE_SIZE, fetchEveryPage } from '../../core/api/query';
import { UsersApi } from './users.api';

@Injectable({ providedIn: 'root' })
export class UserDirectory {
  private readonly api = inject(UsersApi);
  private readonly names = signal<ReadonlyMap<string, string>>(new Map());
  private namesRequested = false;

  members(group?: UserGroup): Observable<User[]> {
    return fetchEveryPage((page) => this.api.list({ group, page, size: MAXIMUM_PAGE_SIZE })).pipe(
      tap((users) => this.remember(users)),
    );
  }

  loadNames(): void {
    if (this.namesRequested) {
      return;
    }
    this.namesRequested = true;
    this.members().subscribe({ error: () => (this.namesRequested = false) });
  }

  nameOf(userId: string): string {
    return this.names().get(userId) ?? userId;
  }

  private remember(users: User[]): void {
    this.names.update((names) => new Map([...names, ...users.map((user) => [user.userId, user.name] as const)]));
  }
}
