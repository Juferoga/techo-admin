import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { GenerationResult, Invoice, InvoiceDetail, OverdueResult, Page } from '../../core/api/models';
import { API_ROOT, toParams } from '../../core/api/query';

export interface InvoiceQuery {
  tenantUserId?: string;
  leaseId?: string;
  status?: string;
  period?: string;
  page: number;
  size: number;
}

@Injectable({ providedIn: 'root' })
export class InvoicesApi {
  private readonly http = inject(HttpClient);
  private readonly root = `${API_ROOT}/invoices`;

  list(query: InvoiceQuery): Observable<Page<Invoice>> {
    return this.http.get<Page<Invoice>>(this.root, { params: toParams({ ...query }) });
  }

  get(id: string): Observable<InvoiceDetail> {
    return this.http.get<InvoiceDetail>(`${this.root}/${id}`);
  }

  generate(period: string): Observable<GenerationResult> {
    return this.http.post<GenerationResult>(`${this.root}/generation`, { period });
  }

  evaluateOverdue(asOf: string): Observable<OverdueResult> {
    return this.http.post<OverdueResult>(`${this.root}/overdue-evaluation`, asOf ? { asOf } : {});
  }
}
