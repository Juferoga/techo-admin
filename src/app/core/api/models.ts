export type Campus = 'INGENIERIA' | 'MACARENA' | 'TECNOLOGICA' | 'VIVERO' | 'ASAB' | 'BOSA';
export type UnitType = 'ROOM' | 'STUDIO' | 'APARTMENT';
export type UnitStatus = 'AVAILABLE' | 'LEASED' | 'UNDER_REPAIR';
export type LeaseStatus = 'DRAFT' | 'ACTIVE' | 'TERMINATED' | 'EXPIRED';
export type DocumentKind = 'CONTRACT' | 'IDENTIFICATION' | 'OTHER';
export type InvoiceStatus = 'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE';
export type InvoiceConcept = 'RENT' | 'LATE_INTEREST' | 'OTHER';
export type PaymentMethod = 'SIMULATED_TRANSFER' | 'SIMULATED_CARD' | 'SIMULATED_CASH';
export type RequestCategory = 'PLUMBING' | 'ELECTRICAL' | 'APPLIANCE' | 'STRUCTURE' | 'OTHER';
export type RequestPriority = 'LOW' | 'MEDIUM' | 'HIGH';
export type RequestStatus = 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'CLOSED' | 'CANCELLED';
export type RequestChannel = 'web' | 'admin' | 'bot';
export type AttachmentKind = 'REPORT' | 'EVIDENCE';
export type UserGroup = 'admins' | 'propietarios' | 'inquilinos' | 'tecnicos';

export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  total: number;
}

export interface Session {
  userId: string;
  name: string;
  email: string;
  groups: string[];
}

export type User = Session;

export interface Dashboard {
  units: { total: number; available: number; leased: number; underRepair: number };
  overdue: { count: number; amount: number };
  maintenance: { open: number; assigned: number; inProgress: number };
}

export interface BuildingDraft {
  ownerUserId: string;
  name: string;
  address: string;
  city: string;
  campus: Campus;
}

export interface Building extends BuildingDraft {
  id: string;
}

export interface UnitAttributes {
  code: string;
  type: UnitType;
  areaM2: number;
  bedrooms: number;
  baseRent: number;
}

export interface Unit extends UnitAttributes {
  id: string;
  buildingId: string;
  buildingName: string;
  campus: Campus;
  ownerUserId: string;
  status: UnitStatus;
  version: number;
}

export interface UnitPhoto {
  id: string;
  url: string;
  contentType: string;
}

export interface UnitDetail extends Unit {
  photos: UnitPhoto[];
}

export interface UploadTicket {
  uploadUrl: string;
  objectKey: string;
  expiresAt: string;
}

export interface Lease {
  id: string;
  unitId: string;
  unitCode: string;
  buildingName: string;
  tenantUserId: string;
  ownerUserId: string;
  rentAmount: number;
  paymentDay: number;
  startDate: string;
  endDate: string;
  status: LeaseStatus;
  version: number;
}

export interface Guarantor {
  fullName: string;
  documentNumber: string;
  phone: string;
  email: string;
}

export interface LeaseDocument {
  id: string;
  kind: DocumentKind;
  fileName: string;
  createdAt: string;
}

export interface RentChange {
  ipcYear: number;
  effectiveDate: string;
  previousAmount: number;
  newAmount: number;
}

export interface LeaseDetail extends Lease {
  guarantors: Guarantor[];
  documents: LeaseDocument[];
  rentChanges: RentChange[];
}

export interface LeaseDraft {
  unitId: string;
  tenantUserId: string;
  rentAmount: number;
  paymentDay: number;
  startDate: string;
  endDate: string;
  guarantors: Guarantor[];
}

export interface DownloadLink {
  url: string;
  expiresAt: string;
}

export interface IpcRate {
  year: number;
  percentage: number;
}

export interface LateFeeRate {
  validFrom: string;
  monthlyRate: number;
}

export interface Invoice {
  id: string;
  leaseId: string;
  unitId: string;
  tenantUserId: string;
  ownerUserId: string;
  period: string;
  issueDate: string;
  dueDate: string;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  status: InvoiceStatus;
}

export interface InvoiceItem {
  concept: InvoiceConcept;
  description: string;
  amount: number;
}

export interface Payment {
  id: string;
  invoiceId: string;
  amount: number;
  method: PaymentMethod;
  reference?: string;
  paidAt: string;
}

export interface InvoiceDetail extends Invoice {
  items: InvoiceItem[];
  payments: Payment[];
}

export interface GenerationResult {
  created: number;
  skipped: number;
}

export interface OverdueResult {
  evaluated: number;
  overdue: number;
}

export interface MaintenanceRequest {
  id: string;
  unitId: string;
  leaseId: string;
  tenantUserId: string;
  ownerUserId: string;
  technicianUserId?: string | null;
  category: RequestCategory;
  priority: RequestPriority;
  description: string;
  status: RequestStatus;
  channel: RequestChannel;
  createdAt: string;
  closedAt?: string | null;
}

export interface Attachment {
  id: string;
  kind: AttachmentKind;
  contentType: string;
  url: string;
}

export interface StatusChange {
  fromStatus?: RequestStatus | null;
  toStatus: RequestStatus;
  changedBy: string;
  note?: string | null;
  changedAt: string;
}

export interface MaintenanceRequestDetail extends MaintenanceRequest {
  closingNotes?: string | null;
  attachments: Attachment[];
  history: StatusChange[];
}
