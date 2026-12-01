import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, switchMap, throwError } from 'rxjs';
import { UploadTicket } from '../api/models';
import { ProblemError } from '../api/problem';

export interface UploadSteps<T> {
  file: File;
  contentType: string;
  requestTicket: Observable<UploadTicket>;
  register: (objectKey: string) => Observable<T>;
}

@Injectable({ providedIn: 'root' })
export class PresignedUpload {
  private readonly http = inject(HttpClient);

  upload<T>({ file, contentType, requestTicket, register }: UploadSteps<T>): Observable<T> {
    return requestTicket.pipe(
      switchMap((ticket) => this.put(ticket.uploadUrl, file, contentType).pipe(map(() => ticket))),
      switchMap((ticket) => register(ticket.objectKey)),
    );
  }

  private put(uploadUrl: string, file: File, contentType: string): Observable<unknown> {
    const headers = new HttpHeaders({ 'Content-Type': contentType });
    return this.http.put(uploadUrl, file, { headers, responseType: 'text' }).pipe(
      catchError(() =>
        throwError(
          () =>
            new ProblemError({
              status: 0,
              title: 'No pudimos subir el archivo',
              detail: 'El almacenamiento no recibió el archivo. Inténtalo de nuevo.',
              errors: [],
            }),
        ),
      ),
    );
  }
}
