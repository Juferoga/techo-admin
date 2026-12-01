import {
  Building,
  Dashboard,
  InvoiceDetail,
  IpcRate,
  LateFeeRate,
  LeaseDetail,
  MaintenanceRequestDetail,
  Session,
  UnitDetail,
  User,
} from '../../src/app/core/api/models';

const demoUser = (userId: string, name: string, group: string): User => ({
  userId,
  name,
  email: `${userId}@techo.test`,
  groups: [group],
});

export function users(): User[] {
  return [
    demoUser('admin.demo', 'Admin de Prueba', 'admins'),
    demoUser('propietario.demo', 'Propietaria de Prueba', 'propietarios'),
    demoUser('inquilino.demo', 'Inquilino de Prueba', 'inquilinos'),
    demoUser('tecnico.demo', 'Técnica de Prueba', 'tecnicos'),
    demoUser('tecnico.suplente', 'Técnico Suplente', 'tecnicos'),
  ];
}

export function session(): Session {
  return users()[0];
}

export function dashboard(): Dashboard {
  return {
    units: { total: 12, available: 5, leased: 6, underRepair: 1 },
    overdue: { count: 2, amount: 1850000 },
    maintenance: { open: 3, assigned: 2, inProgress: 1 },
  };
}

export function buildings(): Building[] {
  return [
    {
      id: 'building-1',
      ownerUserId: 'propietario.demo',
      name: 'Edificio Demo Norte',
      address: 'Calle Ficticia 1 # 2-3',
      city: 'Bogotá',
      campus: 'INGENIERIA',
    },
  ];
}

function unit(id: string, code: string, status: UnitDetail['status'], baseRent: number): UnitDetail {
  return {
    id,
    buildingId: 'building-1',
    buildingName: 'Edificio Demo Norte',
    campus: 'INGENIERIA',
    ownerUserId: 'propietario.demo',
    code,
    type: 'STUDIO',
    status,
    areaM2: 28.5,
    bedrooms: 1,
    baseRent,
    version: 3,
    photos: [],
  };
}

export function units(): UnitDetail[] {
  return [
    {
      ...unit('unit-101', '101', 'AVAILABLE', 900000),
      photos: [{ id: 'photo-1', url: 'https://files.example.test/photo-1', contentType: 'image/png' }],
    },
    unit('unit-102', '102', 'LEASED', 1100000),
    unit('unit-103', '103', 'UNDER_REPAIR', 750000),
  ];
}

function lease(id: string, status: LeaseDetail['status'], unitId: string, unitCode: string): LeaseDetail {
  return {
    id,
    unitId,
    unitCode,
    buildingName: 'Edificio Demo Norte',
    tenantUserId: 'inquilino.demo',
    ownerUserId: 'propietario.demo',
    rentAmount: 1000000,
    paymentDay: 5,
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    status,
    version: 1,
    guarantors: [
      {
        fullName: 'Fiadora de Prueba',
        documentNumber: '0000000001',
        phone: '0000000000',
        email: 'fiadora@techo.test',
      },
    ],
    documents: [],
    rentChanges: [],
  };
}

export function leases(): LeaseDetail[] {
  return [
    {
      ...lease('lease-active', 'ACTIVE', 'unit-102', '102'),
      documents: [
        { id: 'document-1', kind: 'CONTRACT', fileName: 'contrato.pdf', createdAt: '2026-01-02T15:00:00Z' },
      ],
    },
    lease('lease-draft', 'DRAFT', 'unit-101', '101'),
  ];
}

export function ipcRates(): IpcRate[] {
  return [{ year: 2025, percentage: 5.2 }];
}

export function lateFeeRates(): LateFeeRate[] {
  return [{ validFrom: '2026-01-01', monthlyRate: 0.02 }];
}

export function invoices(): InvoiceDetail[] {
  return [
    {
      id: 'invoice-1',
      leaseId: 'lease-active',
      unitId: 'unit-102',
      tenantUserId: 'inquilino.demo',
      ownerUserId: 'propietario.demo',
      period: '2026-11',
      issueDate: '2026-11-01',
      dueDate: '2026-11-05',
      totalAmount: 1020000,
      paidAmount: 400000,
      pendingAmount: 620000,
      status: 'OVERDUE',
      items: [
        { concept: 'RENT', description: 'Canon de noviembre', amount: 1000000 },
        { concept: 'LATE_INTEREST', description: 'Interés por atraso', amount: 20000 },
      ],
      payments: [
        {
          id: 'payment-1',
          invoiceId: 'invoice-1',
          amount: 400000,
          method: 'SIMULATED_TRANSFER',
          paidAt: '2026-11-04T14:30:00Z',
        },
      ],
    },
  ];
}

export function maintenanceRequests(): MaintenanceRequestDetail[] {
  return [
    {
      id: 'request-open',
      unitId: 'unit-102',
      leaseId: 'lease-active',
      tenantUserId: 'inquilino.demo',
      ownerUserId: 'propietario.demo',
      category: 'PLUMBING',
      priority: 'HIGH',
      description: 'Fuga en el lavaplatos',
      status: 'OPEN',
      channel: 'bot',
      createdAt: '2026-11-20T13:00:00Z',
      attachments: [
        { id: 'attachment-1', kind: 'REPORT', contentType: 'image/jpeg', url: 'https://files.example.test/report-1' },
      ],
      history: [{ toStatus: 'OPEN', changedBy: 'inquilino.demo', changedAt: '2026-11-20T13:00:00Z' }],
    },
    {
      id: 'request-closed',
      unitId: 'unit-102',
      leaseId: 'lease-active',
      tenantUserId: 'inquilino.demo',
      ownerUserId: 'propietario.demo',
      technicianUserId: 'tecnico.demo',
      category: 'ELECTRICAL',
      priority: 'LOW',
      description: 'Interruptor suelto',
      status: 'CLOSED',
      channel: 'web',
      createdAt: '2026-10-01T13:00:00Z',
      closedAt: '2026-10-03T18:00:00Z',
      closingNotes: 'Se cambió el interruptor.',
      attachments: [],
      history: [
        {
          fromStatus: 'IN_PROGRESS',
          toStatus: 'CLOSED',
          changedBy: 'tecnico.demo',
          note: 'Trabajo terminado',
          changedAt: '2026-10-03T18:00:00Z',
        },
      ],
    },
  ];
}
