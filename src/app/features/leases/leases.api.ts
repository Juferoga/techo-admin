import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  DocumentKind,
  DownloadLink,
  Lease,
  LeaseDetail,
  LeaseDocument,
  LeaseDraft,
  Page,
  RentChange,
  UploadTicket,
} from '../../core/api/models';
import { API_ROOT, toParams } from '../../core/api/query';
import { PresignedUpload } from '../../core/files/presigned-upload';

export interface LeaseQuery {
  tenantUserId?: string;
  ownerUserId?: string;
  unitId?: string;
  status?: string;
  page: number;
  size: number;
}

export const DOCUMENT_CONTENT_TYPE = 'application/pdf';

@Injectable({ providedIn: 'root' })
export class LeasesApi {
  private readonly http = inject(HttpClient);
  private readonly uploads = inject(PresignedUpload);
  private readonly root = `${API_ROOT}/leases`;

  list(query: LeaseQuery): Observable<Page<Lease>> {
    return this.http.get<Page<Lease>>(this.root, { params: toParams({ ...query }) });
  }

  get(id: string): Observable<LeaseDetail> {
    return this.http.get<LeaseDetail>(`${this.root}/${id}`);
  }

  create(draft: LeaseDraft): Observable<LeaseDetail> {
    return this.http.post<LeaseDetail>(this.root, draft);
  }

  activate(id: string): Observable<LeaseDetail> {
    return this.http.post<LeaseDetail>(`${this.root}/${id}/activation`, null);
  }

  terminate(id: string, reason: string): Observable<LeaseDetail> {
    return this.http.post<LeaseDetail>(`${this.root}/${id}/termination`, { reason });
  }

  increaseRent(id: string, ipcYear: number, effectiveDate: string): Observable<RentChange> {
    return this.http.post<RentChange>(`${this.root}/${id}/rent-increases`, { ipcYear, effectiveDate });
  }

  addDocument(id: string, kind: DocumentKind, file: File): Observable<LeaseDocument> {
    const fileName = file.name;
    return this.uploads.upload({
      file,
      contentType: DOCUMENT_CONTENT_TYPE,
      requestTicket: this.http.post<UploadTicket>(`${this.root}/${id}/documents/upload-url`, {
        fileName,
        contentType: DOCUMENT_CONTENT_TYPE,
      }),
      register: (objectKey) =>
        this.http.post<LeaseDocument>(`${this.root}/${id}/documents`, { kind, objectKey, fileName }),
    });
  }

  downloadLink(id: string, documentId: string): Observable<DownloadLink> {
    return this.http.get<DownloadLink>(`${this.root}/${id}/documents/${documentId}/download-url`);
  }
}
