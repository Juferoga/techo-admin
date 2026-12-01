import {
  HttpBackend,
  HttpErrorResponse,
  HttpEvent,
  HttpHeaders,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Observable, Subject, defer, of, throwError } from 'rxjs';
import { Page } from '../../src/app/core/api/models';
import { FieldProblem } from '../../src/app/core/api/problem';
import { Shape, shapeViolations } from './contract';
import * as fixtures from './fixtures';

export const STORAGE_ORIGIN = 'https://files.example.test';

export interface RecordedRequest {
  method: string;
  path: string;
  query: Record<string, string>;
  body: unknown;
  headers: Record<string, string>;
}

export interface ProblemOptions {
  detail?: string;
  title?: string;
  code?: string;
  errors?: FieldProblem[];
}

class Rejection extends Error {
  constructor(
    readonly status: number,
    readonly options: ProblemOptions = {},
  ) {
    super(options.detail);
  }
}

interface Context {
  ids: string[];
  body: any;
  query: Record<string, string>;
}

type Handler = (context: Context) => { status?: number; body?: unknown };

interface Failure {
  method: string;
  path: string;
  status: number;
  options: ProblemOptions;
}

const LEASE_SHAPE: Shape = {
  unitId: 'string',
  tenantUserId: 'string',
  rentAmount: 'integer',
  paymentDay: 'integer',
  startDate: 'string',
  endDate: 'string',
  guarantors: 'array',
};

const BUILDING_SHAPE: Shape = {
  ownerUserId: 'string',
  name: 'string',
  address: 'string',
  city: 'string',
  campus: 'string',
};

const UNIT_SHAPE: Shape = {
  code: 'string',
  type: 'string',
  areaM2: 'number',
  bedrooms: 'integer',
  baseRent: 'integer',
};

export class AdminApiDouble implements HttpBackend {
  readonly requests: RecordedRequest[] = [];
  readonly state = {
    session: fixtures.session(),
    dashboard: fixtures.dashboard(),
    users: fixtures.users(),
    buildings: fixtures.buildings(),
    units: fixtures.units(),
    leases: fixtures.leases(),
    ipcRates: fixtures.ipcRates(),
    lateFeeRates: fixtures.lateFeeRates(),
    invoices: fixtures.invoices(),
    maintenance: fixtures.maintenanceRequests(),
  };

  private readonly uploaded = new Set<string>();
  private readonly failures: Failure[] = [];
  private held: { method: string; path: string; release: Subject<void> }[] = [];
  private storageAvailable = true;
  private sequence = 0;

  get isHolding(): boolean {
    return this.held.length > 0;
  }

  fail(method: string, path: string, status: number, options: ProblemOptions = {}): void {
    this.failures.push({ method, path, status, options });
  }

  hold(method: string, path: string): () => void {
    const entry = { method, path, release: new Subject<void>() };
    this.held.push(entry);
    return () => {
      this.held = this.held.filter((candidate) => candidate !== entry);
      entry.release.next();
      entry.release.complete();
    };
  }

  breakStorage(): void {
    this.storageAvailable = false;
  }

  sent(method: string, path: string): RecordedRequest[] {
    return this.requests.filter((request) => request.method === method && request.path === path);
  }

  last(method: string, path: string): RecordedRequest {
    const found = this.sent(method, path).at(-1);
    if (!found) {
      throw new Error(`No se pidió ${method} ${path}`);
    }
    return found;
  }

  handle(request: HttpRequest<unknown>): Observable<HttpEvent<unknown>> {
    const url = new URL(request.urlWithParams, 'https://admin.example.test');
    const isStorage = url.origin === STORAGE_ORIGIN;
    const path = isStorage ? url.href.split('?')[0] : url.pathname;
    const recorded: RecordedRequest = {
      method: request.method,
      path,
      query: Object.fromEntries(url.searchParams),
      body: request.body,
      headers: Object.fromEntries(
        request.headers.keys().map((name) => [name.toLowerCase(), request.headers.get(name) ?? '']),
      ),
    };
    this.requests.push(recorded);
    const respond = defer(() => (isStorage ? this.store(recorded) : this.answer(recorded)));
    const held = this.held.find((entry) => entry.method === request.method && entry.path === path);
    if (!held) {
      return respond;
    }
    return new Observable((subscriber) =>
      held.release.subscribe(() => respond.subscribe(subscriber)),
    );
  }

  private store(request: RecordedRequest): Observable<HttpEvent<unknown>> {
    if (!this.storageAvailable) {
      return throwError(() => new HttpErrorResponse({ status: 403, error: '<Error/>' }));
    }
    this.uploaded.add(request.path.replace(`${STORAGE_ORIGIN}/`, ''));
    return of(new HttpResponse({ status: 200, body: '' }));
  }

  private answer(request: RecordedRequest): Observable<HttpEvent<unknown>> {
    const index = this.failures.findIndex(
      (failure) => failure.method === request.method && failure.path === request.path,
    );
    try {
      if (index >= 0) {
        const [failure] = this.failures.splice(index, 1);
        throw new Rejection(failure.status, failure.options);
      }
      const { status = 200, body } = this.route(request);
      const copy = body === undefined ? null : JSON.parse(JSON.stringify(body));
      return of(new HttpResponse({ status, body: copy }));
    } catch (error) {
      if (!(error instanceof Rejection)) {
        throw error;
      }
      return throwError(() => this.problem(request, error));
    }
  }

  private problem(request: RecordedRequest, rejection: Rejection): HttpErrorResponse {
    return new HttpErrorResponse({
      status: rejection.status,
      url: request.path,
      headers: new HttpHeaders({ 'Content-Type': 'application/problem+json' }),
      error: {
        type: 'about:blank',
        title: rejection.options.title ?? 'Error de prueba',
        status: rejection.status,
        detail: rejection.options.detail ?? 'La operación no se pudo completar.',
        instance: request.path,
        code: rejection.options.code ?? 'CONFLICT',
        requestId: 'request-id-de-prueba',
        errors: rejection.options.errors ?? [],
      },
    });
  }

  private route(request: RecordedRequest): { status?: number; body?: unknown } {
    for (const [signature, handler] of this.routes()) {
      const [method, pattern] = signature.split(' ');
      const expression = new RegExp(`^/api${pattern.replace(/:id/g, '([^/]+)')}$`);
      const match = request.method === method ? expression.exec(request.path) : null;
      if (match) {
        return handler({ ids: match.slice(1), body: request.body, query: request.query });
      }
    }
    throw new Rejection(404, { detail: `Ruta fuera del contrato: ${request.method} ${request.path}` });
  }

  private routes(): [string, Handler][] {
    const { state } = this;
    return [
      ['GET /session', () => ({ body: state.session })],
      ['GET /dashboard', () => ({ body: state.dashboard })],
      [
        'GET /users',
        ({ query }) => ({
          body: this.page(
            state.users.filter((user) => !query['group'] || user.groups.includes(query['group'])),
            query,
          ),
        }),
      ],
      ['GET /buildings', ({ query }) => ({ body: this.page(this.where(state.buildings, query), query) })],
      [
        'POST /buildings',
        ({ body }) => {
          this.require(body, BUILDING_SHAPE);
          const building = { id: this.nextId('building'), ...body };
          state.buildings.push(building);
          return { status: 201, body: building };
        },
      ],
      ['GET /buildings/:id', ({ ids }) => ({ body: this.find(state.buildings, ids[0]) })],
      [
        'PUT /buildings/:id',
        ({ ids, body }) => {
          this.require(body, BUILDING_SHAPE);
          return { body: Object.assign(this.find(state.buildings, ids[0]), body) };
        },
      ],
      [
        'GET /units',
        ({ query }) => ({
          body: this.page(
            this.where(state.units, query).map(({ photos, ...unit }) => unit),
            query,
          ),
        }),
      ],
      [
        'POST /units',
        ({ body }) => {
          this.require(body, { buildingId: 'string', ...UNIT_SHAPE });
          const building = this.find(state.buildings, body.buildingId);
          const unit = {
            id: this.nextId('unit'),
            ...body,
            buildingName: building.name,
            campus: building.campus,
            ownerUserId: building.ownerUserId,
            status: 'AVAILABLE' as const,
            version: 0,
            photos: [],
          };
          state.units.push(unit);
          return { status: 201, body: unit };
        },
      ],
      ['GET /units/:id', ({ ids }) => ({ body: this.find(state.units, ids[0]) })],
      [
        'PUT /units/:id',
        ({ ids, body }) => {
          this.require(body, { ...UNIT_SHAPE, version: 'integer' });
          const unit = this.versioned(this.find(state.units, ids[0]), body.version);
          Object.assign(unit, body, { version: unit.version + 1 });
          const { photos, ...view } = unit;
          return { body: view };
        },
      ],
      [
        'PUT /units/:id/status',
        ({ ids, body }) => {
          this.require(body, { status: 'string', version: 'integer' });
          const unit = this.versioned(this.find(state.units, ids[0]), body.version);
          const manual = ['AVAILABLE', 'UNDER_REPAIR'];
          if (!manual.includes(unit.status) || !manual.includes(body.status)) {
            throw new Rejection(409);
          }
          Object.assign(unit, { status: body.status, version: unit.version + 1 });
          const { photos, ...view } = unit;
          return { body: view };
        },
      ],
      [
        'POST /units/:id/photos/upload-url',
        ({ body }) => {
          this.require(body, { fileName: 'file-name', contentType: 'string' });
          return { body: this.ticket('photos') };
        },
      ],
      [
        'POST /units/:id/photos',
        ({ ids, body }) => {
          this.require(body, { objectKey: 'string', contentType: 'string' });
          this.requireUploaded(body.objectKey);
          const photo = {
            id: this.nextId('photo'),
            url: `${STORAGE_ORIGIN}/${body.objectKey}`,
            contentType: body.contentType,
          };
          this.find(state.units, ids[0]).photos.push(photo);
          return { status: 201, body: photo };
        },
      ],
      [
        'DELETE /units/:id/photos/:id',
        ({ ids }) => {
          const unit = this.find(state.units, ids[0]);
          unit.photos = unit.photos.filter((photo) => photo.id !== ids[1]);
          return { status: 204 };
        },
      ],
      ['GET /leases', ({ query }) => ({ body: this.page(this.where(state.leases, query), query) })],
      [
        'POST /leases',
        ({ body }) => {
          this.require(body, LEASE_SHAPE);
          body.guarantors.forEach((guarantor: unknown) =>
            this.require(guarantor, {
              fullName: 'string',
              documentNumber: 'string',
              phone: 'string',
              email: 'string',
            }),
          );
          const unit = this.find(state.units, body.unitId);
          const lease = {
            id: this.nextId('lease'),
            ...body,
            unitCode: unit.code,
            buildingName: unit.buildingName,
            ownerUserId: unit.ownerUserId,
            status: 'DRAFT' as const,
            version: 0,
            documents: [],
            rentChanges: [],
          };
          state.leases.push(lease);
          return { status: 201, body: lease };
        },
      ],
      ['GET /leases/:id', ({ ids }) => ({ body: this.find(state.leases, ids[0]) })],
      [
        'POST /leases/:id/activation',
        ({ ids, body }) => {
          if (body !== null) {
            throw new Rejection(400);
          }
          const lease = this.transition(this.find(state.leases, ids[0]), 'DRAFT', 'ACTIVE');
          return { body: lease };
        },
      ],
      [
        'POST /leases/:id/termination',
        ({ ids, body }) => {
          this.require(body, { reason: 'string' });
          const lease = this.transition(this.find(state.leases, ids[0]), 'ACTIVE', 'TERMINATED');
          return { body: lease };
        },
      ],
      [
        'POST /leases/:id/rent-increases',
        ({ ids, body }) => {
          this.require(body, { ipcYear: 'integer', effectiveDate: 'string' });
          const lease = this.find(state.leases, ids[0]);
          const rate = state.ipcRates.find((candidate) => candidate.year === body.ipcYear);
          if (!rate) {
            throw new Rejection(422);
          }
          const change = {
            ...body,
            previousAmount: lease.rentAmount,
            newAmount: Math.round(lease.rentAmount * (1 + rate.percentage / 100)),
          };
          lease.rentAmount = change.newAmount;
          lease.rentChanges.push(change);
          return { body: change };
        },
      ],
      [
        'POST /leases/:id/documents/upload-url',
        ({ body }) => {
          this.require(body, { fileName: 'file-name', contentType: 'string' });
          if (body.contentType !== 'application/pdf') {
            throw new Rejection(400);
          }
          return { body: this.ticket('documents') };
        },
      ],
      [
        'POST /leases/:id/documents',
        ({ ids, body }) => {
          this.require(body, { kind: 'string', objectKey: 'string', fileName: 'file-name' });
          this.requireUploaded(body.objectKey);
          const document = {
            id: this.nextId('document'),
            kind: body.kind,
            fileName: body.fileName,
            createdAt: '2026-12-01T15:00:00Z',
          };
          this.find(state.leases, ids[0]).documents.push(document);
          return { status: 201, body: document };
        },
      ],
      [
        'GET /leases/:id/documents/:id/download-url',
        ({ ids }) => ({
          body: { url: `${STORAGE_ORIGIN}/download/${ids[1]}`, expiresAt: '2026-12-01T15:10:00Z' },
        }),
      ],
      ['GET /ipc-rates', () => ({ body: state.ipcRates })],
      [
        'PUT /ipc-rates/:id',
        ({ ids, body }) => {
          this.require(body, { percentage: 'number' });
          const rate = { year: Number(ids[0]), percentage: body.percentage };
          state.ipcRates = [...state.ipcRates.filter((item) => item.year !== rate.year), rate];
          return { body: rate };
        },
      ],
      ['GET /late-fee-rates', () => ({ body: state.lateFeeRates })],
      [
        'PUT /late-fee-rates/:id',
        ({ ids, body }) => {
          this.require(body, { monthlyRate: 'number' });
          const rate = { validFrom: ids[0], monthlyRate: body.monthlyRate };
          state.lateFeeRates = [
            ...state.lateFeeRates.filter((item) => item.validFrom !== rate.validFrom),
            rate,
          ];
          return { body: rate };
        },
      ],
      [
        'GET /invoices',
        ({ query }) => ({
          body: this.page(
            this.where(state.invoices, query).map(({ items, payments, ...invoice }) => invoice),
            query,
          ),
        }),
      ],
      ['GET /invoices/:id', ({ ids }) => ({ body: this.find(state.invoices, ids[0]) })],
      [
        'POST /invoices/generation',
        ({ body }) => {
          this.require(body, { period: 'string' });
          return { body: { created: 4, skipped: 1 } };
        },
      ],
      [
        'POST /invoices/overdue-evaluation',
        ({ body }) => {
          this.require(body, { asOf: 'string?' });
          return { body: { evaluated: 7, overdue: 2 } };
        },
      ],
      [
        'GET /maintenance-requests',
        ({ query }) => ({
          body: this.page(
            this.where(state.maintenance, query).map(
              ({ attachments, history, closingNotes, ...request }) => request,
            ),
            query,
          ),
        }),
      ],
      ['GET /maintenance-requests/:id', ({ ids }) => ({ body: this.find(state.maintenance, ids[0]) })],
      [
        'POST /maintenance-requests/:id/assignment',
        ({ ids, body }) => {
          this.require(body, { technicianUserId: 'string' });
          const request = this.find(state.maintenance, ids[0]);
          if (!['OPEN', 'ASSIGNED'].includes(request.status)) {
            throw new Rejection(409);
          }
          request.history.push({
            fromStatus: request.status,
            toStatus: 'ASSIGNED',
            changedBy: state.session.userId,
            changedAt: '2026-12-01T15:00:00Z',
          });
          Object.assign(request, { status: 'ASSIGNED', technicianUserId: body.technicianUserId });
          return { body: request };
        },
      ],
    ];
  }

  private page<T>(items: T[], query: Record<string, string>): Page<T> {
    const page = Number(query['page'] ?? 0);
    const size = Number(query['size'] ?? 20);
    if (!Number.isInteger(page) || page < 0 || !Number.isInteger(size) || size < 1 || size > 100) {
      throw new Rejection(400, { detail: 'Paginación fuera del contrato' });
    }
    return { items: items.slice(page * size, (page + 1) * size), page, size, total: items.length };
  }

  private where<T extends object>(items: T[], query: Record<string, string>): T[] {
    return items.filter((item) =>
      Object.entries(query)
        .filter(([name]) => name !== 'page' && name !== 'size')
        .every(([name, value]) => (item as Record<string, unknown>)[name] === value),
    );
  }

  private find<T extends { id: string }>(items: T[], id: string): T {
    const found = items.find((item) => item.id === id);
    if (!found) {
      throw new Rejection(404, { title: 'No encontrado', detail: 'No existe el recurso.' });
    }
    return found;
  }

  private require(body: unknown, shape: Shape): void {
    const violations = shapeViolations(body, shape);
    if (violations.length > 0) {
      throw new Rejection(400, { detail: `Cuerpo fuera del contrato: ${violations.join(', ')}` });
    }
  }

  private requireUploaded(objectKey: string): void {
    if (!this.uploaded.has(objectKey)) {
      throw new Rejection(422, { detail: 'El archivo no está en el almacenamiento.' });
    }
  }

  private versioned<T extends { version: number }>(item: T, version: number): T {
    if (item.version !== version) {
      throw new Rejection(409, { detail: 'La versión no coincide.' });
    }
    return item;
  }

  private transition<T extends { status: string }>(item: T, from: string, to: string): T {
    if (item.status !== from) {
      throw new Rejection(409);
    }
    return Object.assign(item, { status: to });
  }

  private ticket(folder: string) {
    const objectKey = `${folder}/${this.nextId('object')}`;
    return {
      objectKey,
      uploadUrl: `${STORAGE_ORIGIN}/${objectKey}?signature=prueba`,
      expiresAt: '2026-12-01T15:10:00Z',
    };
  }

  private nextId(prefix: string): string {
    this.sequence += 1;
    return `${prefix}-nuevo-${this.sequence}`;
  }
}
