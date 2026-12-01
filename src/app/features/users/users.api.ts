import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, User } from '../../core/api/models';
import { API_ROOT, toParams } from '../../core/api/query';

export interface UserQuery {
  group?: string;
  page: number;
  size: number;
}

@Injectable({ providedIn: 'root' })
export class UsersApi {
  private readonly http = inject(HttpClient);

  list(query: UserQuery): Observable<Page<User>> {
    return this.http.get<Page<User>>(`${API_ROOT}/users`, { params: toParams({ ...query }) });
  }
}
