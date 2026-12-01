import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Page, Unit, UnitAttributes, UnitDetail, UnitPhoto, UnitStatus, UploadTicket } from '../../core/api/models';
import { API_ROOT, toParams } from '../../core/api/query';
import { PresignedUpload } from '../../core/files/presigned-upload';

export interface UnitQuery {
  buildingId?: string;
  ownerUserId?: string;
  status?: string;
  type?: string;
  campus?: string;
  page: number;
  size: number;
}

export const PHOTO_CONTENT_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

@Injectable({ providedIn: 'root' })
export class UnitsApi {
  private readonly http = inject(HttpClient);
  private readonly uploads = inject(PresignedUpload);
  private readonly root = `${API_ROOT}/units`;

  list(query: UnitQuery): Observable<Page<Unit>> {
    return this.http.get<Page<Unit>>(this.root, { params: toParams({ ...query }) });
  }

  get(id: string): Observable<UnitDetail> {
    return this.http.get<UnitDetail>(`${this.root}/${id}`);
  }

  create(buildingId: string, attributes: UnitAttributes): Observable<Unit> {
    return this.http.post<Unit>(this.root, { buildingId, ...attributes });
  }

  update(id: string, attributes: UnitAttributes, version: number): Observable<Unit> {
    return this.http.put<Unit>(`${this.root}/${id}`, { ...attributes, version });
  }

  setStatus(id: string, status: UnitStatus, version: number): Observable<Unit> {
    return this.http.put<Unit>(`${this.root}/${id}/status`, { status, version });
  }

  addPhoto(id: string, file: File): Observable<UnitPhoto> {
    const contentType = file.type;
    return this.uploads.upload({
      file,
      contentType,
      requestTicket: this.http.post<UploadTicket>(`${this.root}/${id}/photos/upload-url`, {
        fileName: file.name,
        contentType,
      }),
      register: (objectKey) =>
        this.http.post<UnitPhoto>(`${this.root}/${id}/photos`, { objectKey, contentType }),
    });
  }

  removePhoto(id: string, photoId: string): Observable<void> {
    return this.http.delete<void>(`${this.root}/${id}/photos/${photoId}`);
  }
}
