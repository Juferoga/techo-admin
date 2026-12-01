import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { IpcRate, LateFeeRate } from '../../core/api/models';
import { API_ROOT } from '../../core/api/query';

@Injectable({ providedIn: 'root' })
export class RatesApi {
  private readonly http = inject(HttpClient);

  ipcRates(): Observable<IpcRate[]> {
    return this.http.get<IpcRate[]>(`${API_ROOT}/ipc-rates`);
  }

  saveIpcRate(year: number, percentage: number): Observable<IpcRate> {
    return this.http.put<IpcRate>(`${API_ROOT}/ipc-rates/${year}`, { percentage });
  }

  lateFeeRates(): Observable<LateFeeRate[]> {
    return this.http.get<LateFeeRate[]>(`${API_ROOT}/late-fee-rates`);
  }

  saveLateFeeRate(validFrom: string, monthlyRate: number): Observable<LateFeeRate> {
    return this.http.put<LateFeeRate>(`${API_ROOT}/late-fee-rates/${validFrom}`, { monthlyRate });
  }
}
