import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { Problem } from '../core/api/problem';
import { BROWSER_WINDOW } from '../core/browser/browser-window';

const FIELD_NAMES: Record<string, string> = {
  activation: 'Activación',
  address: 'Dirección',
  amount: 'Valor',
  areaM2: 'Área',
  asOf: 'Fecha de corte',
  baseRent: 'Canon base',
  bedrooms: 'Alcobas',
  buildingId: 'Edificio',
  campus: 'Sede cercana',
  city: 'Ciudad',
  code: 'Código',
  contentType: 'Tipo de archivo',
  documentNumber: 'Documento',
  effectiveDate: 'Fecha de aplicación',
  email: 'Correo',
  endDate: 'Fecha final',
  fileName: 'Nombre del archivo',
  fullName: 'Nombre completo',
  guarantors: 'Fiadores',
  ipcYear: 'Año del IPC',
  kind: 'Tipo de documento',
  monthlyRate: 'Tasa mensual',
  name: 'Nombre',
  ownerUserId: 'Propietario',
  paymentDay: 'Día de pago',
  percentage: 'Porcentaje',
  period: 'Periodo',
  phone: 'Teléfono',
  reason: 'Motivo',
  rentAmount: 'Canon',
  startDate: 'Fecha inicial',
  status: 'Estado',
  technicianUserId: 'Técnico',
  tenantUserId: 'Inquilino',
  type: 'Tipo',
  unitId: 'Unidad',
  version: 'Versión',
};

export function fieldName(path: string): string {
  const parts = path.split('.');
  const last = parts.at(-1) ?? path;
  const name = FIELD_NAMES[last] ?? last;
  const position = parts.find((part) => /^\d+$/.test(part));
  return position === undefined ? name : `${name} (fiador ${Number(position) + 1})`;
}

@Component({
  selector: 'app-problem-alert',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (problem(); as current) {
      <div class="alert" role="alert">
        <p class="alert-title">{{ current.title }}</p>
        <p>{{ current.detail }}</p>
        @if (current.errors.length > 0) {
          <ul>
            @for (error of current.errors; track $index) {
              <li>{{ describe(error.field) }}: {{ error.message }}</li>
            }
          </ul>
        }
        @if (current.requestId) {
          <p class="alert-reference">Referencia para soporte: {{ current.requestId }}</p>
        }
        @if (current.status === 401) {
          <button type="button" class="button" (click)="signIn()">Iniciar sesión de nuevo</button>
        } @else if (retryLabel()) {
          <button type="button" class="button" (click)="retry.emit()">{{ retryLabel() }}</button>
        }
      </div>
    }
  `,
})
export class ProblemAlertComponent {
  private readonly browser = inject(BROWSER_WINDOW);

  readonly problem = input<Problem | null>(null);
  readonly retryLabel = input('');
  readonly retry = output<void>();

  describe(path: string): string {
    return fieldName(path);
  }

  signIn(): void {
    this.browser.location.reload();
  }
}
