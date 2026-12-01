import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Session } from '../api/models';
import { API_ROOT } from '../api/query';
import { loadable } from '../state/loadable';

@Injectable({ providedIn: 'root' })
export class SessionStore {
  private readonly http = inject(HttpClient);
  readonly session = loadable<Session>();

  constructor() {
    this.session.load(this.http.get<Session>(`${API_ROOT}/session`));
  }
}
