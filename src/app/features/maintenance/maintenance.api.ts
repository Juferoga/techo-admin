import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { MaintenanceRequest, MaintenanceRequestDetail, Page } from '../../core/api/models';
import { API_ROOT, toParams } from '../../core/api/query';

export interface RequestQuery {
  technicianUserId?: string;
  status?: string;
  page: number;
  size: number;
}

@Injectable({ providedIn: 'root' })
export class MaintenanceApi {
  private readonly http = inject(HttpClient);
  private readonly root = `${API_ROOT}/maintenance-requests`;

  list(query: RequestQuery): Observable<Page<MaintenanceRequest>> {
    return this.http.get<Page<MaintenanceRequest>>(this.root, { params: toParams({ ...query }) });
  }

  get(id: string): Observable<MaintenanceRequestDetail> {
    return this.http.get<MaintenanceRequestDetail>(`${this.root}/${id}`);
  }

  assign(id: string, technicianUserId: string): Observable<MaintenanceRequestDetail> {
    return this.http.post<MaintenanceRequestDetail>(`${this.root}/${id}/assignment`, { technicianUserId });
  }
}
