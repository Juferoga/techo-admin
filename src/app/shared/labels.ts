import { Pipe, PipeTransform } from '@angular/core';

export const LABELS = {
  campus: {
    INGENIERIA: 'Ingeniería',
    MACARENA: 'Macarena',
    TECNOLOGICA: 'Tecnológica',
    VIVERO: 'Vivero',
    ASAB: 'ASAB',
    BOSA: 'Bosa',
  },
  unitType: { ROOM: 'Habitación', STUDIO: 'Apartaestudio', APARTMENT: 'Apartamento' },
  unitStatus: { AVAILABLE: 'Libre', LEASED: 'Arrendada', UNDER_REPAIR: 'En arreglo' },
  leaseStatus: { DRAFT: 'Borrador', ACTIVE: 'Activo', TERMINATED: 'Terminado', EXPIRED: 'Vencido' },
  documentKind: { CONTRACT: 'Contrato', IDENTIFICATION: 'Identificación', OTHER: 'Otro' },
  invoiceStatus: { PENDING: 'Pendiente', PARTIAL: 'Parcial', PAID: 'Pagada', OVERDUE: 'En mora' },
  invoiceConcept: { RENT: 'Canon', LATE_INTEREST: 'Interés de mora', OTHER: 'Otro' },
  paymentMethod: {
    SIMULATED_TRANSFER: 'Transferencia simulada',
    SIMULATED_CARD: 'Tarjeta simulada',
    SIMULATED_CASH: 'Efectivo simulado',
  },
  requestStatus: {
    OPEN: 'Abierta',
    ASSIGNED: 'Asignada',
    IN_PROGRESS: 'En curso',
    CLOSED: 'Cerrada',
    CANCELLED: 'Cancelada',
  },
  requestCategory: {
    PLUMBING: 'Plomería',
    ELECTRICAL: 'Electricidad',
    APPLIANCE: 'Electrodomésticos',
    STRUCTURE: 'Estructura',
    OTHER: 'Otro',
  },
  requestPriority: { LOW: 'Baja', MEDIUM: 'Media', HIGH: 'Alta' },
  requestChannel: { web: 'Portal web', admin: 'Consola', bot: 'Bot' },
  attachmentKind: { REPORT: 'Reporte', EVIDENCE: 'Evidencia' },
  userGroup: {
    admins: 'Administración',
    propietarios: 'Propietarios',
    inquilinos: 'Inquilinos',
    tecnicos: 'Técnicos',
  },
} as const;

export type LabelSet = keyof typeof LABELS;

export function labelOf(set: LabelSet, value: string): string {
  return (LABELS[set] as Record<string, string>)[value] ?? value;
}

export function optionsOf<S extends LabelSet>(set: S): (keyof (typeof LABELS)[S] & string)[] {
  return Object.keys(LABELS[set]) as (keyof (typeof LABELS)[S] & string)[];
}

@Pipe({ name: 'label' })
export class LabelPipe implements PipeTransform {
  transform(value: string, set: LabelSet): string {
    return labelOf(set, value);
  }
}
