import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Building, BuildingDraft, Page } from '../../core/api/models';
import { API_ROOT, toParams } from '../../core/api/query';

export interface BuildingQuery {
  campus?: string;
  ownerUserId?: string;
  page: number;
  size: number;
}

@Injectable({ providedIn: 'root' })
export class BuildingsApi {
  private readonly http = inject(HttpClient);
  private readonly root = `${API_ROOT}/buildings`;

  list(query: BuildingQuery): Observable<Page<Building>> {
    return this.http.get<Page<Building>>(this.root, { params: toParams({ ...query }) });
  }

  get(id: string): Observable<Building> {
    return this.http.get<Building>(`${this.root}/${id}`);
  }

  create(draft: BuildingDraft): Observable<Building> {
    return this.http.post<Building>(this.root, draft);
  }

  update(id: string, draft: BuildingDraft): Observable<Building> {
    return this.http.put<Building>(`${this.root}/${id}`, draft);
  }
}
